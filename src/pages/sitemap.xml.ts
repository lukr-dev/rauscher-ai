import type { APIRoute } from "astro";
import { getSiteSettings } from "emdash";
import { GET as emdashSitemapIndex } from "emdash/internal/routes/sitemap.xml";
import { isProfileHost } from "../utils/domains";
import { profileSitemapXml } from "../utils/profile";
import { publicOrigin, withChildSitemap } from "../utils/sitemap";

export const prerender = false;

/** Host-aware sitemap: dedicated profile URLs on lukas-rauscher.ch, full index on rauscher.ai. */
export const GET: APIRoute = async (context) => {
	if (isProfileHost(context.url)) {
		return new Response(profileSitemapXml(), {
			headers: {
				"Content-Type": "application/xml; charset=utf-8",
				"Cache-Control": "public, max-age=3600",
			},
		});
	}
	const response = await emdashSitemapIndex(context);
	if (!response.ok) return response;
	const origin = publicOrigin((await getSiteSettings()).url, context.url);
	return new Response(withChildSitemap(await response.text(), `${origin}/sitemap-taxonomies.xml`), {
		status: response.status,
		headers: response.headers,
	});
};
