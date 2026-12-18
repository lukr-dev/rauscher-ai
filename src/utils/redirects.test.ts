import assert from "node:assert/strict";
import { test } from "node:test";
import { hostRedirect, resolveHostRedirect } from "./redirects.ts";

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

test("lukas-rauscher.ch serves its own profile and SEO routes without redirecting", () => {
	for (const url of [
		"https://lukas-rauscher.ch/",
		"https://lukas-rauscher.ch/en",
		"https://lukas-rauscher.ch/fr",
		"https://lukas-rauscher.ch/robots.txt",
		"https://lukas-rauscher.ch/sitemap.xml",
		"https://lukas-rauscher.ch/llms.txt",
		"https://lukas-rauscher.ch/media/about/p01.jpg",
		"https://lukas-rauscher.ch/unknown-path",
	]) {
		assert.equal(resolveHostRedirect(url), undefined, `expected no redirect for ${url}`);
	}
});

test("lukas-rauscher.ch normalizes locale/home aliases and forwards rauscher.ai routes", () => {
	assert.deepEqual(resolveHostRedirect("https://lukas-rauscher.ch/de"), {
		location: "https://lukas-rauscher.ch/",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://lukas-rauscher.ch/en/"), {
		location: "https://lukas-rauscher.ch/en",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://lukas-rauscher.ch/fr/home"), {
		location: "https://lukas-rauscher.ch/fr",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://lukas-rauscher.ch/posts/meet-paxi?utm=1"), {
		location: "https://rauscher.ai/posts/meet-paxi?utm=1",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://lukas-rauscher.ch/en/about"), {
		location: "https://rauscher.ai/en/about",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://lukas-rauscher.ch/impressum"), {
		location: "https://rauscher.ai/impressum",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://lukas-rauscher.ch/_emdash/admin"), {
		location: "https://rauscher.ai/_emdash/admin",
		status: 302,
	});
});

test("www.lukas-rauscher.ch canonicalizes to apex or forwards primary paths in one hop", () => {
	assert.deepEqual(resolveHostRedirect("https://www.lukas-rauscher.ch/"), {
		location: "https://lukas-rauscher.ch/",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://www.lukas-rauscher.ch/en"), {
		location: "https://lukas-rauscher.ch/en",
		status: 301,
	});
	assert.deepEqual(resolveHostRedirect("https://www.lukas-rauscher.ch/posts/meet-paxi"), {
		location: "https://rauscher.ai/posts/meet-paxi",
		status: 301,
	});
});

test("the site's own host is served normally", () => {
	assert.equal(hostRedirect("https://rauscher.ai/posts"), undefined);
	assert.equal(hostRedirect("https://other.lukr.dev/"), undefined);
});
