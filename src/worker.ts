import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";
import { hostRedirect } from "./utils/redirects";

export { PluginBridge };

export default {
	...handler,
	fetch(request, env, context) {
		const location = hostRedirect(request.url);
		if (location) return Response.redirect(location, 301);
		return handler.fetch!(request, env, context);
	},
	scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
