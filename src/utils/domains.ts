import { siteLocale, type Locale } from "./i18n.ts";

export const PRIMARY_HOST = "rauscher.ai";
export const PRIMARY_ORIGIN = `https://${PRIMARY_HOST}`;
export const PROFILE_HOST = "lukas-rauscher.ch";
export const PROFILE_ORIGIN = `https://${PROFILE_HOST}`;

/** Returns true when the current request targets the lukas-rauscher.ch profile domain. */
export function isProfileHost(url: URL): boolean {
	return url.hostname === PROFILE_HOST;
}

export function profilePath(locale?: string): string {
	const resolved = siteLocale(locale);
	return resolved === "de" ? "/" : `/${resolved}`;
}

export function profileUrl(locale?: string): string {
	return `${PROFILE_ORIGIN}${profilePath(locale)}`;
}

export function primaryUrl(path = "/", locale?: Locale): string {
	const clean = path.startsWith("/") ? path : `/${path}`;
	if (!locale || locale === "de") return `${PRIMARY_ORIGIN}${clean}`;
	return clean === "/" ? `${PRIMARY_ORIGIN}/${locale}` : `${PRIMARY_ORIGIN}/${locale}${clean}`;
}
