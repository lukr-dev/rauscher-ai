import assert from "node:assert/strict";
import { test } from "node:test";
import { isProfileHost, profilePath, profileUrl } from "./domains.ts";
import {
	buildPrimaryPersonJsonLd,
	buildProfileJsonLd,
	buildProfileLlmsTxt,
	extractProfileFromAbout,
	profileRobotsTxt,
	profileSitemapXml,
} from "./profile.ts";

test("isProfileHost matches lukas-rauscher.ch and formats localized profile URLs", () => {
	assert.equal(isProfileHost(new URL("https://lukas-rauscher.ch/")), true);
	assert.equal(isProfileHost(new URL("https://www.lukas-rauscher.ch/")), false);
	assert.equal(isProfileHost(new URL("https://rauscher.ai/")), false);
	assert.equal(profilePath("de"), "/");
	assert.equal(profilePath("en"), "/en");
	assert.equal(profileUrl("fr"), "https://lukas-rauscher.ch/fr");
});

test("extractProfileFromAbout reads CMS blocks and falls back cleanly when empty", () => {
	const fallback = extractProfileFromAbout([], "en");
	assert.ok(fallback.career.length > 0);
	assert.ok(fallback.skillGroups.length > 0);
	assert.ok(fallback.toolCategories.length > 0);
	assert.equal(fallback.cvUrl, undefined);

	const extracted = extractProfileFromAbout(
		[
			{
				_type: "rauscher-about-hero",
				photo: { src: "/media/about/custom.jpg", alt: "Lukas Portrait" },
				links: [
					{ title: "LinkedIn", url: "https://www.linkedin.com/in/lukasrauscher" },
					{ title: "Lebenslauf", url: "/_emdash/api/media/file/cv.pdf" },
				],
			},
			{
				_type: "rauscher-career",
				entries: [
					{
						title: "Junior Project Manager",
						organisation: "apload GmbH",
						dateRange: "2024–present",
						kind: "job",
						current: true,
						points: [{ text: "Project delivery" }],
					},
					{
						title: "BSc Data Engineering",
						organisation: "BFH",
						dateRange: "2023–present",
						kind: "education",
						current: true,
						points: [{ text: "Machine Learning" }],
					},
				],
			},
			{
				_type: "rauscher-skill-deck",
				groups: [
					{
						title: "Languages",
						skills: [{ title: "German", proficiency: "Native" }],
					},
				],
			},
			{
				_type: "rauscher-inventory",
				tools: [
					{ title: "Python", category: "Code" },
					{ title: "Cloudflare", category: "Infrastructure" },
				],
			},
		],
		"en",
	);

	assert.equal(extracted.photoSrc, "/media/about/custom.jpg");
	assert.equal(extracted.photoAlt, "Lukas Portrait");
	assert.equal(extracted.cvHref, "/_emdash/api/media/file/cv.pdf");
	assert.equal(extracted.cvUrl, "https://lukas-rauscher.ch/_emdash/api/media/file/cv.pdf");
	assert.equal(extracted.career.length, 2);
	assert.equal(extracted.skillGroups[0]?.skills[0]?.proficiency, "Native");
	assert.deepEqual(extracted.toolCategories[0], { category: "Code", tools: ["Python"] });
});

test("profile and primary JSON-LD mutually verify lukas-rauscher.ch and rauscher.ai via sameAs", () => {
	const data = extractProfileFromAbout([], "de");
	const profileGraph = buildProfileJsonLd("de", data, "2026-12-18T12:00:00.000Z");
	const person = profileGraph["@graph"].find((node) => node["@type"] === "Person") as {
		name: string;
		sameAs: string[];
	};
	assert.equal(person.name, "Lukas Rauscher");
	assert.ok(person.sameAs.includes("https://rauscher.ai"));
	assert.ok(person.sameAs.includes("https://www.linkedin.com/in/lukasrauscher"));
	assert.ok(person.sameAs.includes("https://github.com/lukr-dev"));

	const primaryPerson = buildPrimaryPersonJsonLd();
	assert.equal(primaryPerson.name, "Lukas Rauscher");
	assert.ok(primaryPerson.sameAs.includes("https://lukas-rauscher.ch"));
});

test("lukas-rauscher.ch sitemap, robots.txt, and llms.txt are self-contained and reference rauscher.ai", () => {
	const sitemap = profileSitemapXml();
	assert.match(sitemap, /<loc>https:\/\/lukas-rauscher\.ch\/<\/loc>/);
	assert.match(sitemap, /<loc>https:\/\/lukas-rauscher\.ch\/en<\/loc>/);
	assert.match(sitemap, /<loc>https:\/\/lukas-rauscher\.ch\/fr<\/loc>/);
	assert.match(sitemap, /hreflang="x-default" href="https:\/\/lukas-rauscher\.ch\/"/);

	const robots = profileRobotsTxt();
	assert.match(robots, /Sitemap: https:\/\/lukas-rauscher\.ch\/sitemap\.xml/);
	assert.match(robots, /Allow: \/_emdash\/api\/media\/file\//);

	const llms = buildProfileLlmsTxt(extractProfileFromAbout([], "en"), [
		{
			title: "Meet Paxi",
			url: "https://rauscher.ai/en/posts/meet-paxi",
			date: "2026-11-03",
			intro: "AI advisory prototype for Pax.",
		},
	]);
	assert.match(llms, /^# Lukas Rauscher/m);
	assert.match(llms, /https:\/\/lukas-rauscher\.ch\//);
	assert.match(llms, /https:\/\/rauscher\.ai\/en\/posts\/meet-paxi/);
	assert.match(llms, /https:\/\/rauscher\.ai\/llms\.txt/);
});
