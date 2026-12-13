import {execFile, execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {
	appendFileSync,
	mkdtempSync,
	readFileSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import process from 'node:process';

type IconMetadata = {title: string; slug?: string; hex: string};

// The published metadata omits slugs derived from titles. Follow Simple Icons'
// titleToSlug rules here so reading a catalog never loads its JavaScript SDK.
const slugReplacements: Record<string, string> = {
	'+': 'plus', '.': 'dot', '&': 'and', đ: 'd', ħ: 'h', ı: 'i',
	ĸ: 'k', ŀ: 'l', ł: 'l', ß: 'ss', ŧ: 't', ø: 'o',
};

export function readIconHashes(packageDirectory: string) {
	const metadataFile = path.join(packageDirectory, 'data', 'simple-icons.json');
	const icons = JSON.parse(readFileSync(metadataFile, 'utf8')) as IconMetadata[];
	const hashes = new Map<string, string>();
	for (const {slug: explicitSlug, title, hex} of icons) {
		const slug = explicitSlug ?? Array.from(title.toLowerCase(), character => slugReplacements[character] ?? character)
			.join('')
			.normalize('NFD')
			.replaceAll(/[^0-9a-z]/gv, '');
		if (typeof slug !== 'string' || !/^[0-9_a-z]+$/v.test(slug) || hashes.has(slug)) {
			throw new Error(`Invalid or duplicate icon slug: ${slug}`);
		}

		if (typeof hex !== 'string' || !/^[0-9a-f]{6}$/iv.test(hex)) {
			throw new Error(`Invalid icon color for ${slug}`);
		}

		const svg = readFileSync(path.join(packageDirectory, 'icons', `${slug}.svg`));
		// The SVG already contains the path. The default color lives in the metadata.
		hashes.set(slug, createHash('sha256').update(hex).update(svg).digest('hex'));
	}

	return hashes;
}

function requiredEnv(name: string) {
	const value = process.env[name];
	if (value === undefined || value === '') {
		throw new Error(`Missing environment variable: ${name}`);
	}

	return value;
}

function lockedVersion(commit?: string) {
	const contents = commit === undefined
		? readFileSync('package-lock.json', 'utf8')
		: execFileSync('git', ['show', `${commit}:package-lock.json`], {encoding: 'utf8'});
	const lock = JSON.parse(contents) as {packages: Record<string, {version: string}>};
	return lock.packages['node_modules/simple-icons'].version;
}

function checkVersion() {
	const before = process.env.BEFORE_SHA ?? '';
	const shouldDeploy = /^0*$/v.test(before) || lockedVersion(before) !== lockedVersion();
	appendFileSync(requiredEnv('GITHUB_OUTPUT'), `deploy=${shouldDeploy}\n`);
}

type WorkflowRun = {databaseId: number; headSha: string};
type WorkflowStep = {name: string; conclusion: string; completedAt?: string; startedAt?: string};
type WorkflowJob = {steps?: WorkflowStep[]};
type DeploymentRun = {headSha: string; jobs: WorkflowJob[]};

export function deploymentCommits(runs: DeploymentRun[]) {
	const attempts = runs.flatMap(({headSha, jobs}) => jobs.flatMap(({steps = []}) => {
		const deploy = steps.find(step => step.name === 'Deploy to Fly');
		if (!deploy || !['success', 'failure', 'cancelled'].includes(deploy.conclusion)) {
			return [];
		}

		const completedAt = Date.parse(deploy.completedAt ?? '');
		if (!(completedAt > 0)) {
			if (deploy.conclusion === 'cancelled' && !(Date.parse(deploy.startedAt ?? '') > 0)) {
				return [];
			}

			throw new Error(`Missing Fly deployment completion time for ${headSha}`);
		}

		const purge = steps.find(step => step.name === 'Purge changed icons from Cloudflare');
		return [{headSha, completedAt, purged: deploy.conclusion === 'success' && purge?.conclusion === 'success'}];
	}));
	// GitHub can update old run records long after the actual deployment.
	const history = attempts.toSorted((a, b) => a.completedAt === b.completedAt
		? Number(a.purged) - Number(b.purged)
		: b.completedAt - a.completedAt);
	const baseline = history.findIndex(attempt => attempt.purged);
	if (baseline === -1) {
		throw new Error('Could not find a successful Fly deployment with a successful cache purge in recent workflow history.');
	}

	// An interrupted release may have served icons before its purge completed.
	return history.slice(0, baseline + 1).map(attempt => attempt.headSha);
}

async function runJobs(id: number): Promise<WorkflowJob[]> {
	const stdout = await new Promise<string>((resolve, reject) => {
		execFile('gh', ['run', 'view', String(id), '--json', 'jobs'], {encoding: 'utf8'}, (error, output) => {
			if (error) {
				reject(new Error(error.message, {cause: error}));
				return;
			}

			resolve(output);
		});
	});
	const {jobs} = JSON.parse(stdout) as {jobs: WorkflowJob[]};
	return jobs;
}

async function deployedVersions() {
	const runs = JSON.parse(execFileSync('gh', [
		'run',
		'list',
		'--workflow',
		'deploy.yml',
		'--status',
		'completed',
		'--limit',
		'100',
		'--json',
		'databaseId,headSha',
	], {encoding: 'utf8'})) as WorkflowRun[];
	const deployments: DeploymentRun[] = [];
	for (let index = 0; index < runs.length; index += 8) {
		// Limit concurrent GitHub requests while reading the deployment history.
		// eslint-disable-next-line no-await-in-loop
		const batch = await Promise.all(runs.slice(index, index + 8).map(async run => ({
			headSha: run.headSha,
			jobs: await runJobs(run.databaseId),
		})));
		deployments.push(...batch);
	}

	return new Set(deploymentCommits(deployments).map(commit => lockedVersion(commit)));
}

function installCatalog(root: string, version: string) {
	if (!/^\d+\.\d+\.\d+(?:-[\-.0-9a-z]+)?(?:\+[\-.0-9a-z]+)?$/iv.test(version)) {
		throw new Error(`Expected a locked simple-icons release version, got ${version}`);
	}

	const directory = path.join(root, version);
	execFileSync('npm', [
		'install', '--prefix', directory, '--ignore-scripts', '--no-audit', '--no-fund', `simple-icons@${version}`,
	], {stdio: 'inherit'});
	return readIconHashes(path.join(directory, 'node_modules', 'simple-icons'));
}

export function compareIcons(previous: Map<string, string>, current: Map<string, string>) {
	const added = current.keys().filter(slug => !previous.has(slug)).toArray();
	const removed = previous.keys().filter(slug => !current.has(slug)).toArray();
	const modified = current.keys()
		.filter(slug => previous.has(slug) && previous.get(slug) !== current.get(slug))
		.toArray();
	return {added, modified, removed};
}

async function identifyChanges() {
	const target = lockedVersion();
	const versions = await deployedVersions();
	versions.delete(target);
	const slugs = new Set<string>();
	if (versions.size > 0) {
		const root = mkdtempSync(path.join(requiredEnv('RUNNER_TEMP'), 'icon-catalogs-'));
		const current = installCatalog(root, target);
		for (const version of versions) {
			const changes = compareIcons(installCatalog(root, version), current);
			for (const [kind, icons] of Object.entries(changes)) {
				console.log(`${version} → ${target}: ${kind} (${icons.length}): ${icons.join(', ')}`);
				for (const slug of icons) {
					slugs.add(slug);
				}
			}
		}
	}

	writeFileSync(changesFile(), JSON.stringify([...slugs].toSorted()));
}

function changesFile() {
	return path.join(requiredEnv('RUNNER_TEMP'), 'changed-icons.json');
}

function purgeBatch(payload: {prefixes: string[]} | {tags: string[]}) {
	const zone = requiredEnv('CLOUDFLARE_ZONE_ID');
	const token = requiredEnv('CLOUDFLARE_CACHE_PURGE_TOKEN');
	// Let curl retry transient failures and honor Cloudflare's Retry-After header.
	const responseFile = path.join(requiredEnv('RUNNER_TEMP'), 'purge-response.json');
	execFileSync('curl', [
		'--silent',
		'--show-error',
		'--fail-with-body',
		'--retry',
		'3',
		`https://api.cloudflare.com/client/v4/zones/${zone}/purge_cache`,
		'--header',
		'@-',
		'--json',
		JSON.stringify(payload),
		'--output',
		responseFile,
	], {input: `Authorization: Bearer ${token}\n`, encoding: 'utf8'});
	const result = JSON.parse(readFileSync(responseFile, 'utf8')) as {success?: unknown; errors: unknown[]};
	if (result.success !== true) {
		throw new Error(`Cloudflare purge failed: ${JSON.stringify(result.errors)}`);
	}
}

function purgeChanges() {
	const slugs = JSON.parse(readFileSync(changesFile(), 'utf8')) as string[];
	for (let index = 0; index < slugs.length; index += 100) {
		const batch = slugs.slice(index, index + 100);
		// Prefixes cover older untagged canonical URLs. Tags cover aliases as well.
		purgeBatch({prefixes: batch.map(slug => `cdn.simpleicons.org/${slug}`)});
		purgeBatch({tags: batch.map(slug => `simple-icons-cdn-${slug}`)});
	}
}

if (import.meta.main) {
	switch (process.argv[2]) {
		case 'check-version': {
			checkVersion();
			break;
		}

		case 'identify-changes': {
			await identifyChanges();
			break;
		}

		case 'purge': {
			purgeChanges();
			break;
		}

		default: {
			throw new Error('Expected check-version, identify-changes or purge.');
		}
	}
}
