import { PRIMARY_ORIGIN, PROFILE_HOST, PROFILE_ORIGIN } from "./domains.ts";

const GITHUB_PROFILE = "https://github.com/lukr-dev";

/** Paths owned by rauscher.ai that should forward cleanly when visited on lukas-rauscher.ch. */
const PRIMARY_ONLY_PATH_RE =
	/^\/(?:(?:en|fr)\/)?(?:about(?:\/.*)?|posts(?:\/.*)?|category\/.+|tag\/.+|impressum\/?|datenschutz\/?)$|^\/sitemap-[^/]+\.xml$/;

export interface HostRedirect {
	location: string;
	status: 301 | 302;
}

function profileHostRedirect(pathname: string, search: string): HostRedirect | undefined {
	if (pathname === "/de" || pathname === "/de/" || pathname === "/home" || pathname === "/home/") {
		return { location: `${PROFILE_ORIGIN}/${search}`, status: 301 };
	}
	const localeTrailing = pathname.match(/^\/(en|fr)(?:\/home)?\/?$/);
	if (localeTrailing && pathname !== `/${localeTrailing[1]}`) {
		return { location: `${PROFILE_ORIGIN}/${localeTrailing[1]}${search}`, status: 301 };
	}
	if (pathname === "/_emdash/admin" || pathname.startsWith("/_emdash/admin/")) {
		return { location: `${PRIMARY_ORIGIN}${pathname}${search}`, status: 302 };
	}
	if (PRIMARY_ONLY_PATH_RE.test(pathname)) {
		return { location: `${PRIMARY_ORIGIN}${pathname}${search}`, status: 301 };
	}
	return undefined;
}

/** Returns the redirect target and status for alternate/alias hosts. */
export function resolveHostRedirect(requestUrl: string): HostRedirect | undefined {
	const url = new URL(requestUrl);
	switch (url.hostname) {
		case "www.rauscher.ai":
		case "lukr.dev":
			return { location: `${PRIMARY_ORIGIN}${url.pathname}${url.search}`, status: 301 };
		case "gh.lukr.dev":
			// gh.lukr.dev/<repo> lands on github.com/lukr-dev/<repo>.
			return {
				location:
					url.pathname === "/" ? GITHUB_PROFILE : `${GITHUB_PROFILE}${url.pathname}${url.search}`,
				status: 301,
			};
		case `www.${PROFILE_HOST}`:
			return (
				profileHostRedirect(url.pathname, url.search) ?? {
					location: `${PROFILE_ORIGIN}${url.pathname}${url.search}`,
					status: 301,
				}
			);
		case PROFILE_HOST:
			return profileHostRedirect(url.pathname, url.search);
	}
}

/** Returns the redirect target URL for hosts that forward elsewhere. */
export function hostRedirect(requestUrl: string): string | undefined {
	return resolveHostRedirect(requestUrl)?.location;
}
