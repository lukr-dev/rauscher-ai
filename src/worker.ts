import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";
import { resolveHostRedirect } from "./utils/redirects";

export { PluginBridge };

export default {
	...handler,
	fetch(request, env, context) {
		const redirect = resolveHostRedirect(request.url);
		if (redirect) return Response.redirect(redirect.location, redirect.status);
		return handler.fetch!(request, env, context);
	},
	scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
