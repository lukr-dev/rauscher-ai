import type { APIRoute } from "astro";
import { GET as emdashRobots } from "emdash/internal/routes/robots.txt";
import { isProfileHost } from "../utils/domains";
import { profileRobotsTxt } from "../utils/profile";

export const prerender = false;

/** Host-aware robots.txt pointing each domain at its own sitemap. */
export const GET: APIRoute = async (context) => {
	if (isProfileHost(context.url)) {
		return new Response(profileRobotsTxt(), {
			headers: {
				"Content-Type": "text/plain; charset=utf-8",
				"Cache-Control": "public, max-age=86400",
			},
		});
	}
	return emdashRobots(context);
};
