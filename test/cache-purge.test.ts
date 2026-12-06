import {
	mkdirSync,
	mkdtempSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test, type TestContext} from 'node:test';
import {compareIcons, readIconHashes} from '../.github/scripts/deploy.ts';
import app from '../source/app.ts';

await test('compare published SVG and metadata without loading package code', (t: TestContext) => {
	const directory = mkdtempSync(path.join(os.tmpdir(), 'icon-diff-'));
	t.after(() => {
		rmSync(directory, {recursive: true, force: true});
	});
	mkdirSync(path.join(directory, 'data'));
	mkdirSync(path.join(directory, 'icons'));
	writeFileSync(path.join(directory, 'index.js'), 'throw new Error("Package entry point was executed");');
	const metadataFile = path.join(directory, 'data', 'simple-icons.json');
	const svgFile = path.join(directory, 'icons', 'cafeplusplus.svg');
	const icon = {title: 'Café++', hex: 'FFFFFF', source: 'old'};
	const svg = '<svg><path d="M0 0"/></svg>';
	writeFileSync(metadataFile, JSON.stringify([icon]));
	writeFileSync(svgFile, svg);
	const previous = readIconHashes(directory);
	const modified = {added: [], modified: ['cafeplusplus'], removed: []};

	writeFileSync(svgFile, svg.replace('M0 0', 'M1 0'));
	t.assert.deepStrictEqual(compareIcons(previous, readIconHashes(directory)), modified);
	writeFileSync(svgFile, svg);
	writeFileSync(metadataFile, JSON.stringify([{...icon, hex: '000000'}]));
	t.assert.deepStrictEqual(compareIcons(previous, readIconHashes(directory)), modified);
	writeFileSync(metadataFile, JSON.stringify([{...icon, source: 'new'}]));
	t.assert.deepStrictEqual(compareIcons(previous, readIconHashes(directory)), {
		added: [], modified: [], removed: [],
	});
	writeFileSync(path.join(directory, 'icons', 'brand_alias.svg'), svg);
	writeFileSync(metadataFile, JSON.stringify([{...icon, slug: 'brand_alias'}]));
	t.assert.deepStrictEqual(compareIcons(previous, readIconHashes(directory)), {
		added: ['brand_alias'], modified: [], removed: ['cafeplusplus'],
	});
	writeFileSync(metadataFile, JSON.stringify([{...icon, slug: '../outside'}]));
	t.assert.throws(() => readIconHashes(directory), /Invalid or duplicate icon slug/v);
});

await test('tag icon variants and cached misses with their exact normalized slug', async (t: TestContext) => {
	const cases = [
		['/C++/abc/def?size=32', 200, 'simple-icons-cdn-cplusplus'],
		['/cPlusPlus?viewbox=auto', 200, 'simple-icons-cdn-cplusplus'],
		['/New.Brand', 404, 'simple-icons-cdn-newdotbrand'],
		['/bad,slug', 404, null],
		['/favicon.ico', 204, null],
	] as const;
	await Promise.all(cases.map(async ([url, status, tag]) => {
		const response = await app.fetch(new Request(`https://cdn.simpleicons.org${url}`));
		t.assert.strictEqual(response.status, status);
		t.assert.strictEqual(response.headers.get('Cache-Tag'), tag);
	}));
});
