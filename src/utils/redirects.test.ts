import assert from "node:assert/strict";
import { test } from "node:test";
import { hostRedirect } from "./redirects.ts";

test("www.rauscher.ai and lukr.dev forward to rauscher.ai, keeping path and query", () => {
	assert.equal(hostRedirect("http://www.rauscher.ai/posts?x=1"), "https://rauscher.ai/posts?x=1");
	assert.equal(hostRedirect("https://lukr.dev/"), "https://rauscher.ai/");
	assert.equal(
		hostRedirect("https://lukr.dev/en/posts/a?b=c"),
		"https://rauscher.ai/en/posts/a?b=c",
	);
});

test("gh.lukr.dev forwards to the GitHub profile and its repositories", () => {
	assert.equal(hostRedirect("https://gh.lukr.dev/"), "https://github.com/lukr-dev");
	assert.equal(hostRedirect("https://gh.lukr.dev/?utm_source=x"), "https://github.com/lukr-dev");
	assert.equal(
		hostRedirect("https://gh.lukr.dev/rauscher-ai"),
		"https://github.com/lukr-dev/rauscher-ai",
	);
});

test("the site's own host is served normally", () => {
	assert.equal(hostRedirect("https://rauscher.ai/posts"), undefined);
	assert.equal(hostRedirect("https://other.lukr.dev/"), undefined);
});
