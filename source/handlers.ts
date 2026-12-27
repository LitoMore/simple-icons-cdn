import {getIconSvg, getSimpleIcon, normalizeIconSlug} from './icon.ts';
import {
	formatBytes,
	formatCount,
	lastOneMonthTraffic,
	type Traffic,
} from './traffic.ts';

export type Handler = (
	request: Request,
	parameters?: URLPatternResult,
) => Response | Promise<Response>;

export const cacheForOneYearHeader =
	'public, max-age=31536000, s-maxage=31536000, immutable';
export const cacheForSevenDaysHeader =
	'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800';
export const cacheForOneDayHeader = 'public, max-age=86400, s-maxage=86400';

export const defaultHandler = (request: Pick<Request, 'method'>) => new Response(null, {
	headers: {'Cache-Control': cacheForSevenDaysHeader},
	status: ['GET', 'HEAD'].includes(request.method) ? 404 : 405,
});

export const homepageHandler: Handler = () => new Response(
	null,
	{
		headers: {
			'Cache-Control': cacheForOneYearHeader,
			// eslint-disable-next-line @typescript-eslint/naming-convention
			Location: 'https://simpleicons.org/cdn',
		},
		status: 307,
	},
);

export const faviconHandler: Handler = () => new Response(null, {
	headers: {
		'Cache-Control': cacheForOneYearHeader,
	},
	status: 204,
});

const createTrafficResponse = (
	request: Request,
	body: Record<string, unknown>,
	cacheControl = cacheForOneDayHeader,
	status = 200,
) => new Response(request.method === 'HEAD' ? null : JSON.stringify(body), {
	status,
	headers: {
		'Access-Control-Allow-Origin': '*',
		'Cache-Control': cacheControl,
		'Content-Type': 'application/json',
	},
});

export const trafficHandler: Handler = async request => {
	try {
		return createTrafficResponse(request, await lastOneMonthTraffic());
	} catch (error) {
		console.error('Failed to load traffic:', error);
		return createTrafficResponse(request, {error: 'Traffic data unavailable'}, 'no-store', 503);
	}
};

const createTrafficBadgeHandler = (
	label: string,
	formatMessage: (traffic: Traffic) => string,
): Handler => async request => {
	try {
		const traffic = await lastOneMonthTraffic();
		return createTrafficResponse(request, {
			schemaVersion: 1,
			label,
			message: formatMessage(traffic),
			color: 'blue',
		});
	} catch (error) {
		console.error(`Failed to load ${label}:`, error);
		return createTrafficResponse(request, {
			schemaVersion: 1,
			label,
			message: 'unavailable',
			isError: true,
		}, 'no-store');
	}
};

export const requestsBadgeHandler = createTrafficBadgeHandler(
	'requests',
	traffic => `${formatCount(traffic.requests)}/month`,
);

export const uniqueVisitorsBadgeHandler = createTrafficBadgeHandler(
	'unique visitors',
	traffic => `${formatCount(traffic.uniqueVisitors)}/month`,
);

export const dataServedBadgeHandler = createTrafficBadgeHandler(
	'data served',
	traffic => `${formatBytes(traffic.dataServed)}/month`,
);

export const iconHandler: Handler = (request, parameters) => {
	const url = new URL(request.url);
	const viewbox = url.searchParams.get('viewbox') ?? undefined;
	const size = url.searchParams.get('size') ?? undefined;
	const iconSlug = parameters?.pathname.groups.iconSlug;
	const color = parameters?.pathname.groups.color;
	const darkModeColor = parameters?.pathname.groups.darkModeColor;
	const icon = getSimpleIcon(iconSlug);
	// Tag cached 404s too, so a newly added icon can replace them.
	const slug = icon?.slug ?? normalizeIconSlug(iconSlug ?? '');
	const headers = new Headers({
		'Access-Control-Allow-Origin': '*',
		'Cache-Control': cacheForSevenDaysHeader,
	});
	if (/^[0-9_a-z]{1,200}$/v.test(slug)) {
		headers.set('Cache-Tag', `simple-icons-cdn-${slug}`);
	}

	if (icon) {
		const isHeadRequestMethod = request.method === 'HEAD';
		const iconSvg = getIconSvg(icon, {
			color, darkModeColor, viewbox, size,
		});
		headers.set('Content-Type', 'image/svg+xml');
		return new Response(isHeadRequestMethod ? null : iconSvg, {headers});
	}

	return new Response(null, {headers, status: 404});
};
