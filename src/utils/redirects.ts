const GITHUB_PROFILE = "https://github.com/lukr-dev";

/** Returns the permanent redirect target for hosts that only forward elsewhere. */
export function hostRedirect(requestUrl: string): string | undefined {
	const url = new URL(requestUrl);
	switch (url.hostname) {
		case "www.rauscher.ai":
		case "lukr.dev":
			return `https://rauscher.ai${url.pathname}${url.search}`;
		case "gh.lukr.dev":
			// gh.lukr.dev/<repo> lands on github.com/lukr-dev/<repo>.
			return url.pathname === "/"
				? GITHUB_PROFILE
				: `${GITHUB_PROFILE}${url.pathname}${url.search}`;
	}
}
