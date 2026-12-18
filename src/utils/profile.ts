import { PRIMARY_ORIGIN, PROFILE_ORIGIN, primaryUrl, profileUrl } from "./domains.ts";
import { languages, siteLocale, type Locale } from "./i18n.ts";
import { urlSetXml } from "./sitemap.ts";

export const PERSON_NAME = "Lukas Rauscher";
export const PERSON_EMAIL = "lukas@rauscher.ai";
export const PERSON_GITHUB = "https://github.com/lukr-dev";
export const PERSON_LINKEDIN = "https://www.linkedin.com/in/lukasrauscher";
export const DEFAULT_PORTRAIT_PATH = "/media/about/p01.jpg";

export interface ProfileCareerItem {
	title: string;
	organisation: string;
	dateRange: string;
	kind: "job" | "education";
	current: boolean;
	points: string[];
}

export interface ProfileSkillGroup {
	title: string;
	skills: { title: string; proficiency?: string }[];
}

export interface ProfileToolCategory {
	category: string;
	tools: string[];
}

export interface ProfilePostSummary {
	title: string;
	url: string;
	date?: string;
	intro?: string;
}

export interface ExtractedProfileData {
	photoSrc: string;
	photoAlt: string;
	cvHref?: string;
	cvUrl?: string;
	career: ProfileCareerItem[];
	skillGroups: ProfileSkillGroup[];
	toolCategories: ProfileToolCategory[];
}

interface RawBlock {
	_type?: string;
	[key: string]: unknown;
}

const cleanText = (value: unknown): string =>
	typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

const isSafeHref = (value: string): boolean =>
	value.startsWith("/") || /^https?:\/\//i.test(value) || /^mailto:/i.test(value);

const FALLBACK_CAREER: Record<Locale, ProfileCareerItem[]> = {
	de: [
		{
			title: "Mitgründer und Teilhaber",
			organisation: "rushworks GmbH (nebenberuflich)",
			dateRange: "2026–heute",
			kind: "job",
			current: true,
			points: [
				"Webentwicklung und CMS-Integration für KMU in der Schweiz",
				"KI-Tooling und Automatisierung für interne Abläufe",
			],
		},
		{
			title: "Junior Projektleiter",
			organisation: "apload GmbH",
			dateRange: "2024–heute",
			kind: "job",
			current: true,
			points: [
				"Kundenbetreuung und Support",
				"Projektleitung, extern und intern",
				"Interne Prozesse optimiert",
			],
		},
		{
			title: "BSc Data Engineering",
			organisation: "BFH, Biel/Bienne",
			dateRange: "2023–heute",
			kind: "education",
			current: true,
			points: [
				"Machine Learning, Data Engineering, Software Engineering, DevOps",
				"Python, Java, SQL",
			],
		},
		{
			title: "Verkaufsleiter Westschweiz",
			organisation: "Schnyder + Minder AG",
			dateRange: "2023–2024",
			kind: "job",
			current: false,
			points: [
				"Kundenbetreuung und Entwicklung des Verkaufsgebiets Westschweiz",
				"Mitarbeitende geführt, IT-Struktur und E-Shop verantwortet",
			],
		},
		{
			title: "Techniker HF Unternehmensprozesse",
			organisation: "HFTM, Grenchen",
			dateRange: "2019–2022",
			kind: "education",
			current: false,
			points: ["Prozessoptimierung und Supply Chain Management"],
		},
		{
			title: "Stv. Atelierleiter & Uhrmacher",
			organisation: "ETA SA Manufacture Horlogère Suisse",
			dateRange: "2014–2021",
			kind: "job",
			current: false,
			points: ["Teamführung, Lehrlingsbetreuung und Automatisierung von Produktionslinien"],
		},
	],
	en: [
		{
			title: "Co-founder and Partner",
			organisation: "rushworks GmbH (part-time)",
			dateRange: "2026–present",
			kind: "job",
			current: true,
			points: [
				"Web development and CMS integration for Swiss SMEs",
				"AI tooling and workflow automation",
			],
		},
		{
			title: "Junior Project Manager",
			organisation: "apload GmbH",
			dateRange: "2024–present",
			kind: "job",
			current: true,
			points: [
				"Client advisory and technical support",
				"External and internal project delivery",
				"Internal process optimisation",
			],
		},
		{
			title: "BSc Data Engineering",
			organisation: "Bern University of Applied Sciences (BFH), Biel/Bienne",
			dateRange: "2023–present",
			kind: "education",
			current: true,
			points: [
				"Machine Learning, Data Engineering, Software Engineering, DevOps",
				"Python, Java, SQL",
			],
		},
		{
			title: "Sales Manager, Western Switzerland",
			organisation: "Schnyder + Minder AG",
			dateRange: "2023–2024",
			kind: "job",
			current: false,
			points: [
				"Led Western Switzerland customer accounts and team operations",
				"Owned IT infrastructure, digitalisation, and online shop",
			],
		},
		{
			title: "Advanced Federal Diploma in Business Processes",
			organisation: "HFTM, Grenchen",
			dateRange: "2019–2022",
			kind: "education",
			current: false,
			points: ["Process optimisation and supply chain management"],
		},
		{
			title: "Deputy Workshop Manager & Watchmaker",
			organisation: "ETA SA Manufacture Horlogère Suisse",
			dateRange: "2014–2021",
			kind: "job",
			current: false,
			points: ["Team leadership, apprentice mentoring, and production-line automation"],
		},
	],
	fr: [
		{
			title: "Cofondateur et associé",
			organisation: "rushworks GmbH (activité accessoire)",
			dateRange: "2026–aujourd’hui",
			kind: "job",
			current: true,
			points: [
				"Développement web et intégration CMS pour PME suisses",
				"Outils d’IA et automatisation des processus",
			],
		},
		{
			title: "Chef de projet junior",
			organisation: "apload GmbH",
			dateRange: "2024–aujourd’hui",
			kind: "job",
			current: true,
			points: [
				"Suivi client et support technique",
				"Gestion de projets internes et externes",
				"Optimisation des processus internes",
			],
		},
		{
			title: "BSc Data Engineering",
			organisation: "Haute école spécialisée bernoise (BFH), Bienne",
			dateRange: "2023–aujourd’hui",
			kind: "education",
			current: true,
			points: ["Machine Learning, Data Engineering, génie logiciel, DevOps", "Python, Java, SQL"],
		},
		{
			title: "Responsable des ventes Suisse romande",
			organisation: "Schnyder + Minder AG",
			dateRange: "2023–2024",
			kind: "job",
			current: false,
			points: [
				"Développement du marché romand et conduite d’équipe",
				"Responsabilité IT, numérisation et boutique en ligne",
			],
		},
		{
			title: "Technicien ES en processus d’entreprise",
			organisation: "HFTM, Granges",
			dateRange: "2019–2022",
			kind: "education",
			current: false,
			points: ["Optimisation des processus et gestion de la chaîne d’approvisionnement"],
		},
		{
			title: "Chef d’atelier adjoint & Horloger",
			organisation: "ETA SA Manufacture Horlogère Suisse",
			dateRange: "2014–2021",
			kind: "job",
			current: false,
			points: ["Conduite d’équipe, formation d’apprentis et automatisation de lignes"],
		},
	],
};

const FALLBACK_SKILLS: Record<Locale, ProfileSkillGroup[]> = {
	de: [
		{
			title: "Kernkompetenzen",
			skills: [
				{ title: "AI- & Voice-Agents" },
				{ title: "LLM-APIs" },
				{ title: "Data Engineering & ML" },
				{ title: "Web-Technologien & CMS" },
				{ title: "Cloud & DevOps" },
				{ title: "Prozessoptimierung" },
			],
		},
		{
			title: "Sprachen",
			skills: [
				{ title: "Deutsch", proficiency: "Muttersprache" },
				{ title: "Englisch", proficiency: "Fliessend" },
				{ title: "Französisch", proficiency: "Fliessend" },
				{ title: "Spanisch", proficiency: "Grundkenntnisse" },
			],
		},
	],
	en: [
		{
			title: "Core Competencies",
			skills: [
				{ title: "AI & Voice Agents" },
				{ title: "LLM APIs" },
				{ title: "Data Engineering & ML" },
				{ title: "Web Technologies & CMS" },
				{ title: "Cloud & DevOps" },
				{ title: "Process Optimisation" },
			],
		},
		{
			title: "Languages",
			skills: [
				{ title: "German", proficiency: "Native" },
				{ title: "English", proficiency: "Fluent" },
				{ title: "French", proficiency: "Fluent" },
				{ title: "Spanish", proficiency: "Basic" },
			],
		},
	],
	fr: [
		{
			title: "Compétences clés",
			skills: [
				{ title: "Agents IA et vocaux" },
				{ title: "API LLM" },
				{ title: "Data Engineering & ML" },
				{ title: "Technologies web & CMS" },
				{ title: "Cloud & DevOps" },
				{ title: "Optimisation des processus" },
			],
		},
		{
			title: "Langues",
			skills: [
				{ title: "Allemand", proficiency: "Langue maternelle" },
				{ title: "Anglais", proficiency: "Courant" },
				{ title: "Français", proficiency: "Courant" },
				{ title: "Espagnol", proficiency: "Notions de base" },
			],
		},
	],
};

const FALLBACK_TOOLS: Record<Locale, ProfileToolCategory[]> = {
	de: [
		{ category: "Code & Daten", tools: ["Python", "SQL", "Java", "Spark", "TypeScript", "Astro"] },
		{
			category: "KI & Infrastruktur",
			tools: ["OpenAI", "Anthropic", "Google Gemini", "Cloudflare", "Docker", "AWS", "Linux"],
		},
	],
	en: [
		{ category: "Code & Data", tools: ["Python", "SQL", "Java", "Spark", "TypeScript", "Astro"] },
		{
			category: "AI & Infrastructure",
			tools: ["OpenAI", "Anthropic", "Google Gemini", "Cloudflare", "Docker", "AWS", "Linux"],
		},
	],
	fr: [
		{
			category: "Code & Données",
			tools: ["Python", "SQL", "Java", "Spark", "TypeScript", "Astro"],
		},
		{
			category: "IA & Infrastructure",
			tools: ["OpenAI", "Anthropic", "Google Gemini", "Cloudflare", "Docker", "AWS", "Linux"],
		},
	],
};

/**
 * Extracts live career, skills, tech stack, portrait, and CV link from the CMS
 * `pages/about` Portable Text blocks, falling back cleanly when fields are absent.
 */
export function extractProfileFromAbout(
	blocks: unknown[] | null | undefined,
	localeInput?: string,
): ExtractedProfileData {
	const locale = siteLocale(localeInput);
	const rawBlocks = Array.isArray(blocks) ? (blocks as RawBlock[]) : [];

	let photoSrc = DEFAULT_PORTRAIT_PATH;
	let photoAlt = PERSON_NAME;
	let cvHref: string | undefined;
	let cvUrl: string | undefined;
	const career: ProfileCareerItem[] = [];
	const skillGroups: ProfileSkillGroup[] = [];
	const toolMap = new Map<string, { label: string; tools: string[] }>();

	for (const block of rawBlocks) {
		if (!block || typeof block !== "object") continue;

		if (block._type === "rauscher-about-hero") {
			const photo = block.photo as { src?: string; url?: string; alt?: string } | undefined;
			const src = cleanText(photo?.src ?? photo?.url);
			if (src && isSafeHref(src)) photoSrc = src;
			const alt = cleanText(photo?.alt);
			if (alt) photoAlt = alt;

			const links = Array.isArray(block.links)
				? (block.links as { title?: string; url?: string }[])
				: [];
			for (const link of links) {
				const title = cleanText(link.title);
				const href = cleanText(link.url);
				if (!href || !isSafeHref(href)) continue;
				if (/cv|lebenslauf|\.pdf$/i.test(title) || /\.pdf($|\?)/i.test(href)) {
					cvHref = href;
					cvUrl = href.startsWith("/") ? `${PROFILE_ORIGIN}${href}` : href;
				}
			}
		}

		if (block._type === "rauscher-career" && Array.isArray(block.entries)) {
			for (const entry of block.entries as Record<string, unknown>[]) {
				const title = cleanText(entry.title);
				const organisation = cleanText(entry.organisation);
				const dateRange = cleanText(entry.dateRange);
				if (!title) continue;
				const points = Array.isArray(entry.points)
					? (entry.points as { text?: string }[])
							.map((point) => cleanText(point?.text))
							.filter(Boolean)
					: [];
				career.push({
					title,
					organisation,
					dateRange,
					kind: entry.kind === "education" ? "education" : "job",
					current: Boolean(entry.current),
					points,
				});
			}
		}

		if (block._type === "rauscher-skill-deck" && Array.isArray(block.groups)) {
			for (const group of block.groups as Record<string, unknown>[]) {
				const title = cleanText(group.title);
				if (!title || !Array.isArray(group.skills)) continue;
				const skills = (group.skills as Record<string, unknown>[])
					.map((skill) => ({
						title: cleanText(skill.title),
						proficiency: cleanText(skill.proficiency) || undefined,
					}))
					.filter((skill) => skill.title);
				if (skills.length > 0) skillGroups.push({ title, skills });
			}
		}

		if (block._type === "rauscher-inventory" && Array.isArray(block.tools)) {
			for (const tool of block.tools as Record<string, unknown>[]) {
				const name = cleanText(tool.title);
				const category = cleanText(tool.category) || "Tools";
				if (!name) continue;
				const key = category.toLocaleLowerCase("de");
				const existing = toolMap.get(key);
				if (existing) {
					if (!existing.tools.includes(name)) existing.tools.push(name);
				} else {
					toolMap.set(key, { label: category, tools: [name] });
				}
			}
		}
	}

	const toolCategories =
		toolMap.size > 0
			? [...toolMap.values()].map(({ label, tools }) => ({ category: label, tools }))
			: FALLBACK_TOOLS[locale];

	return {
		photoSrc,
		photoAlt,
		cvHref,
		cvUrl,
		career: career.length > 0 ? career : FALLBACK_CAREER[locale],
		skillGroups: skillGroups.length > 0 ? skillGroups : FALLBACK_SKILLS[locale],
		toolCategories,
	};
}

export interface ProfilePageCopy {
	htmlLang: string;
	ogLocale: string;
	title: string;
	description: string;
	eyebrow: string;
	roleLine: string;
	summaryLead: string;
	summaryDetail: string;
	portfolioLinkLabel: string;
	portfolioCta: string;
	emailCta: string;
	cvCta: string;
	quickFactsHeading: string;
	facts: { label: string; value: string; href?: string }[];
	experienceHeading: string;
	experienceLead: string;
	educationHeading: string;
	skillsHeading: string;
	skillsLead: string;
	stackHeading: string;
	writingHeading: string;
	writingLead: string;
	allArticlesCta: string;
	fullAboutCta: string;
	currentBadge: string;
	jobBadge: string;
	educationBadge: string;
	contactHeading: string;
	contactLead: string;
	verifiedProfilesLabel: string;
	machineReadableLabel: string;
	imprintLabel: string;
	privacyLabel: string;
	languageLabel: string;
	jobTitles: string[];
}

const PROFILE_COPY: Record<Locale, ProfilePageCopy> = {
	de: {
		htmlLang: "de",
		ogLocale: "de_CH",
		title: "Lukas Rauscher — Data & AI Engineer, Projektleiter | Biel/Bienne, Schweiz",
		description:
			"Offizielles Profil und Lebenslauf von Lukas Rauscher aus Biel/Bienne (Schweiz): Junior Projektleiter bei apload GmbH, Mitgründer der rushworks GmbH und BSc Data Engineering Student an der BFH.",
		eyebrow: "Profil & Lebenslauf · Biel/Bienne, Schweiz",
		roleLine: "Data & AI Engineer · Projektleiter · Mitgründer rushworks GmbH",
		summaryLead:
			"Lukas Rauscher ist Data & AI Engineer und Projektleiter aus Biel/Bienne in der Schweiz. Er verbindet technische Umsetzung in Data Engineering, KI-Systemen und Web-Plattformen mit operativer Erfahrung aus Projektleitung, Verkauf und Uhrenindustrie.",
		summaryDetail:
			"Aktuell arbeitet er als Junior Projektleiter bei der apload GmbH, baut als Mitgründer der rushworks GmbH Web- und KI-Lösungen für Schweizer KMU und absolviert den BSc Data Engineering an der Berner Fachhochschule (BFH). Kommunikation fliessend auf Deutsch, Französisch und Englisch.",
		portfolioLinkLabel: "Portfolio & Blog auf rauscher.ai",
		portfolioCta: "Portfolio & Blog (rauscher.ai)",
		emailCta: "E-Mail schreiben",
		cvCta: "Lebenslauf (PDF)",
		quickFactsHeading: "Kurzprofil",
		facts: [
			{ label: "Name", value: "Lukas Rauscher" },
			{ label: "Standort", value: "Biel/Bienne, Schweiz" },
			{
				label: "Aktuelle Rollen",
				value: "Junior Projektleiter (apload GmbH) · Mitgründer (rushworks GmbH)",
			},
			{ label: "Studium", value: "BSc Data Engineering, BFH Biel/Bienne" },
			{
				label: "Sprachen",
				value:
					"Deutsch (Muttersprache), Französisch & Englisch (fliessend), Spanisch (Grundkenntnisse)",
			},
			{
				label: "Schwerpunkte",
				value: "Data Engineering, LLM- & Voice-Agents, Automatisierung, Projektleitung",
			},
			{ label: "Hauptwebsite", value: "rauscher.ai", href: PRIMARY_ORIGIN },
		],
		experienceHeading: "Berufserfahrung",
		experienceLead:
			"Von der Uhrenindustrie über den technischen Verkauf in der Westschweiz bis zu Projektleitung, Data Engineering und KI.",
		educationHeading: "Ausbildung",
		skillsHeading: "Kompetenzen & Sprachen",
		skillsLead:
			"Technische Tiefe gepaart mit Kundenverständnis, mehrsprachiger Kommunikation und Prozessdenken.",
		stackHeading: "Technologie-Stack",
		writingHeading: "Projekte & Artikel auf rauscher.ai",
		writingLead:
			"Ausführliche Projektberichte, Case Studies und technische Artikel erscheinen auf meiner Hauptwebsite rauscher.ai.",
		allArticlesCta: "Alle Artikel auf rauscher.ai",
		fullAboutCta: "Ausführliches Porträt auf rauscher.ai",
		currentBadge: "Aktuell",
		jobBadge: "Beruf",
		educationBadge: "Ausbildung",
		contactHeading: "Kontakt & Verifizierte Profile",
		contactLead:
			"Für Recruiter, Projektanfragen oder den fachlichen Austausch direkt per E-Mail oder über LinkedIn erreichbar.",
		verifiedProfilesLabel: "Verifizierte Profile",
		machineReadableLabel: "KI- & Crawler-Zusammenfassung (llms.txt)",
		imprintLabel: "Impressum",
		privacyLabel: "Datenschutz",
		languageLabel: "Sprache",
		jobTitles: ["Junior Projektleiter", "Data & AI Engineer", "Mitgründer rushworks GmbH"],
	},
	en: {
		htmlLang: "en",
		ogLocale: "en_GB",
		title: "Lukas Rauscher — Data & AI Engineer, Project Manager | Switzerland",
		description:
			"Official profile and CV summary of Lukas Rauscher in Biel/Bienne, Switzerland: Junior Project Manager at apload GmbH, Co-founder of rushworks GmbH, and BSc Data Engineering student at BFH.",
		eyebrow: "Profile & CV · Biel/Bienne, Switzerland",
		roleLine: "Data & AI Engineer · Project Manager · Co-founder at rushworks GmbH",
		summaryLead:
			"Lukas Rauscher is a Data & AI Engineer and Project Manager based in Biel/Bienne, Switzerland. He bridges client requirements and production engineering across data pipelines, applied AI systems, and modern web platforms.",
		summaryDetail:
			"He currently works as Junior Project Manager at apload GmbH, co-founded rushworks GmbH to build web and AI automation solutions for Swiss SMEs, and studies BSc Data Engineering at Bern University of Applied Sciences (BFH). Fluent in German, English, and French.",
		portfolioLinkLabel: "Portfolio & Blog on rauscher.ai",
		portfolioCta: "Portfolio & Blog (rauscher.ai)",
		emailCta: "Send email",
		cvCta: "Download CV (PDF)",
		quickFactsHeading: "At a Glance",
		facts: [
			{ label: "Name", value: "Lukas Rauscher" },
			{ label: "Location", value: "Biel/Bienne, Switzerland" },
			{
				label: "Current Roles",
				value: "Junior Project Manager (apload GmbH) · Co-founder (rushworks GmbH)",
			},
			{ label: "Education", value: "BSc Data Engineering, BFH Biel/Bienne" },
			{ label: "Languages", value: "German (native), English & French (fluent), Spanish (basic)" },
			{
				label: "Focus Areas",
				value: "Data Engineering, LLM & Voice Agents, Automation, Project Management",
			},
			{ label: "Main Website", value: "rauscher.ai", href: primaryUrl("/", "en") },
		],
		experienceHeading: "Work Experience",
		experienceLead:
			"A hands-on path from Swiss watchmaking leadership and regional sales into project delivery, data engineering, and applied AI.",
		educationHeading: "Education",
		skillsHeading: "Core Skills & Languages",
		skillsLead:
			"Combining engineering execution with stakeholder management, trilingual communication, and process design.",
		stackHeading: "Technical Stack",
		writingHeading: "Selected Projects & Writing on rauscher.ai",
		writingLead:
			"Full case studies, hackathon builds, and technical articles are published on my main website rauscher.ai.",
		allArticlesCta: "All articles on rauscher.ai",
		fullAboutCta: "Full interactive profile on rauscher.ai",
		currentBadge: "Current",
		jobBadge: "Role",
		educationBadge: "Education",
		contactHeading: "Contact & Verified Profiles",
		contactLead:
			"Reach out directly by email or LinkedIn for recruiting inquiries, engineering roles, or project collaboration.",
		verifiedProfilesLabel: "Verified Profiles",
		machineReadableLabel: "AI & Crawler Summary (llms.txt)",
		imprintLabel: "Legal notice",
		privacyLabel: "Privacy policy",
		languageLabel: "Language",
		jobTitles: ["Junior Project Manager", "Data & AI Engineer", "Co-founder at rushworks GmbH"],
	},
	fr: {
		htmlLang: "fr",
		ogLocale: "fr_CH",
		title: "Lukas Rauscher — Data & AI Engineer, Chef de projet | Bienne, Suisse",
		description:
			"Profil officiel et CV de Lukas Rauscher à Bienne (Suisse) : Chef de projet junior chez apload GmbH, cofondateur de rushworks GmbH et étudiant en BSc Data Engineering à la BFH.",
		eyebrow: "Profil & CV · Bienne, Suisse",
		roleLine: "Data & AI Engineer · Chef de projet · Cofondateur de rushworks GmbH",
		summaryLead:
			"Lukas Rauscher est Data & AI Engineer et chef de projet basé à Bienne, en Suisse. Il relie besoins métiers et mise en œuvre technique dans l’ingénierie des données, l’IA appliquée et le développement web.",
		summaryDetail:
			"Actuellement chef de projet junior chez apload GmbH, cofondateur de rushworks GmbH (solutions web et automatisation IA pour PME suisses) et étudiant en BSc Data Engineering à la BFH. Communication courante en allemand, français et anglais.",
		portfolioLinkLabel: "Portfolio & Blog sur rauscher.ai",
		portfolioCta: "Portfolio & Blog (rauscher.ai)",
		emailCta: "Écrire un e-mail",
		cvCta: "Télécharger le CV (PDF)",
		quickFactsHeading: "En bref",
		facts: [
			{ label: "Nom", value: "Lukas Rauscher" },
			{ label: "Lieu", value: "Bienne (Biel/Bienne), Suisse" },
			{
				label: "Postes actuels",
				value: "Chef de projet junior (apload GmbH) · Cofondateur (rushworks GmbH)",
			},
			{ label: "Formation", value: "BSc Data Engineering, BFH Bienne" },
			{
				label: "Langues",
				value: "Allemand (langue maternelle), français & anglais (courant), espagnol (bases)",
			},
			{
				label: "Domaines",
				value: "Data Engineering, agents IA & vocaux, automatisation, gestion de projet",
			},
			{ label: "Site principal", value: "rauscher.ai", href: primaryUrl("/", "fr") },
		],
		experienceHeading: "Expérience professionnelle",
		experienceLead:
			"De l’encadrement dans l’horlogerie suisse et la vente en Suisse romande vers la gestion de projet, le Data Engineering et l’IA.",
		educationHeading: "Formation",
		skillsHeading: "Compétences & Langues",
		skillsLead:
			"Exécution technique associée au sens client, à la communication trilingue et à l’optimisation des processus.",
		stackHeading: "Stack technique",
		writingHeading: "Projets & Articles sur rauscher.ai",
		writingLead:
			"Les études de cas détaillées et articles techniques sont publiés sur mon site principal rauscher.ai.",
		allArticlesCta: "Tous les articles sur rauscher.ai",
		fullAboutCta: "Portrait complet sur rauscher.ai",
		currentBadge: "Actuel",
		jobBadge: "Poste",
		educationBadge: "Formation",
		contactHeading: "Contact & Profils vérifiés",
		contactLead:
			"Joignable directement par e-mail ou LinkedIn pour les recruteurs, opportunités techniques ou collaborations.",
		verifiedProfilesLabel: "Profils vérifiés",
		machineReadableLabel: "Résumé pour IA et crawlers (llms.txt)",
		imprintLabel: "Mentions légales",
		privacyLabel: "Protection des données",
		languageLabel: "Langue",
		jobTitles: ["Chef de projet junior", "Data & AI Engineer", "Cofondateur de rushworks GmbH"],
	},
};

export function profileCopy(locale?: string): ProfilePageCopy {
	return PROFILE_COPY[siteLocale(locale)];
}

export function profileAlternates(): { hreflang: string; href: string }[] {
	return [
		...languages.map(({ code }) => ({ hreflang: code, href: profileUrl(code) })),
		{ hreflang: "x-default", href: profileUrl("de") },
	];
}

export function profileSitemapXml(): string {
	const alternates = profileAlternates();
	return urlSetXml(
		languages.map(({ code }) => ({
			loc: profileUrl(code),
			alternates,
		})),
	);
}

export function profileRobotsTxt(): string {
	return [
		"User-agent: *",
		"Allow: /",
		"Disallow: /_emdash/",
		"Allow: /_emdash/api/media/file/",
		"",
		`Sitemap: ${PROFILE_ORIGIN}/sitemap.xml`,
		"",
	].join("\n");
}

function collectKnowsAbout(data: ExtractedProfileData): string[] {
	const items = new Set<string>([
		"Data Engineering",
		"Artificial Intelligence",
		"Project Management",
		"Machine Learning",
		"Process Optimisation",
	]);
	for (const group of data.skillGroups) {
		if (/sprachen|languages|langues|soft/i.test(group.title)) continue;
		for (const skill of group.skills) items.add(skill.title);
	}
	for (const category of data.toolCategories) {
		for (const tool of category.tools) items.add(tool);
	}
	return [...items];
}

function absoluteMediaUrl(origin: string, src: string): string {
	if (/^https?:\/\//i.test(src)) return src;
	return `${origin}${src.startsWith("/") ? src : `/${src}`}`;
}

/**
 * Rich schema.org @graph (WebSite + ProfilePage + Person) for lukas-rauscher.ch.
 * Explicitly links rauscher.ai, LinkedIn, and GitHub via `sameAs` so search engines
 * and AI chatbots resolve both domains to the same authoritative Person entity.
 */
export function buildProfileJsonLd(
	localeInput: string | undefined,
	data: ExtractedProfileData,
	dateModified?: string,
) {
	const locale = siteLocale(localeInput);
	const copy = profileCopy(locale);
	const pageUrl = profileUrl(locale);

	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "WebSite",
				"@id": `${PROFILE_ORIGIN}/#website`,
				url: `${PROFILE_ORIGIN}/`,
				name: PERSON_NAME,
				inLanguage: ["de", "en", "fr"],
			},
			{
				"@type": "ProfilePage",
				"@id": `${pageUrl}#profilepage`,
				url: pageUrl,
				name: copy.title,
				description: copy.description,
				inLanguage: copy.htmlLang,
				isPartOf: { "@id": `${PROFILE_ORIGIN}/#website` },
				mainEntity: { "@id": `${PROFILE_ORIGIN}/#person` },
				...(dateModified ? { dateModified } : {}),
			},
			{
				"@type": "Person",
				"@id": `${PROFILE_ORIGIN}/#person`,
				name: PERSON_NAME,
				givenName: "Lukas",
				familyName: "Rauscher",
				url: `${PROFILE_ORIGIN}/`,
				mainEntityOfPage: pageUrl,
				image: absoluteMediaUrl(PROFILE_ORIGIN, data.photoSrc),
				email: `mailto:${PERSON_EMAIL}`,
				jobTitle: copy.jobTitles,
				description: `${copy.summaryLead} ${copy.summaryDetail}`,
				address: {
					"@type": "PostalAddress",
					addressLocality: "Biel/Bienne",
					addressCountry: "CH",
				},
				homeLocation: {
					"@type": "Place",
					name: "Biel/Bienne, Switzerland",
				},
				worksFor: [
					{ "@type": "Organization", name: "apload GmbH" },
					{ "@type": "Organization", name: "rushworks GmbH" },
				],
				alumniOf: [
					{
						"@type": "CollegeOrUniversity",
						name: "Bern University of Applied Sciences (BFH)",
					},
					{
						"@type": "EducationalOrganization",
						name: "HFTM Grenchen",
					},
				],
				knowsLanguage: ["de", "en", "fr", "es"],
				knowsAbout: collectKnowsAbout(data),
				sameAs: [PRIMARY_ORIGIN, PERSON_LINKEDIN, PERSON_GITHUB],
			},
		],
	};
}

/**
 * Matching Person entity for rauscher.ai, cross-verifying lukas-rauscher.ch
 * via bidirectional `sameAs` links.
 */
export function buildPrimaryPersonJsonLd() {
	return {
		"@context": "https://schema.org",
		"@type": "Person",
		"@id": `${PRIMARY_ORIGIN}/#person`,
		name: PERSON_NAME,
		givenName: "Lukas",
		familyName: "Rauscher",
		url: `${PRIMARY_ORIGIN}/`,
		image: `${PRIMARY_ORIGIN}${DEFAULT_PORTRAIT_PATH}`,
		email: `mailto:${PERSON_EMAIL}`,
		jobTitle: ["Junior Project Manager", "Data & AI Engineer", "Co-founder at rushworks GmbH"],
		address: {
			"@type": "PostalAddress",
			addressLocality: "Biel/Bienne",
			addressCountry: "CH",
		},
		worksFor: [
			{ "@type": "Organization", name: "apload GmbH" },
			{ "@type": "Organization", name: "rushworks GmbH" },
		],
		knowsLanguage: ["de", "en", "fr", "es"],
		sameAs: [PROFILE_ORIGIN, PERSON_LINKEDIN, PERSON_GITHUB],
	};
}

const inlineMd = (value: string) => value.replace(/\s+/g, " ").replace(/[[\]]/g, "").trim();

/**
 * Structured, factual Markdown dossier served at https://lukas-rauscher.ch/llms.txt
 * for AI chatbots, search agents, and recruiters.
 */
export function buildProfileLlmsTxt(
	data: ExtractedProfileData,
	posts: ProfilePostSummary[],
): string {
	const jobs = data.career.filter((item) => item.kind === "job");
	const education = data.career.filter((item) => item.kind === "education");

	const lines = [
		`# ${PERSON_NAME}`,
		"",
		"> Data & AI Engineer, Junior Project Manager at apload GmbH, Co-founder of rushworks GmbH, and BSc Data Engineering student at BFH — based in Biel/Bienne, Switzerland.",
		"",
		`${PROFILE_ORIGIN} is the official personal profile and CV summary for Lukas Rauscher. Detailed case studies, technical articles, and the interactive portfolio live at ${PRIMARY_ORIGIN}.`,
		"",
		"## Key Facts",
		"",
		`- Full Name: ${PERSON_NAME}`,
		"- Location: Biel/Bienne, Switzerland",
		"- Current Roles: Junior Project Manager at apload GmbH (2024–present); Co-founder & Partner at rushworks GmbH (2026–present)",
		"- Education: BSc Data Engineering at Bern University of Applied Sciences (BFH), Biel/Bienne (2023–present); Advanced Federal Diploma in Business Processes at HFTM Grenchen (2019–2022); Watchmaker apprenticeship at ETA SA / Zeit Zentrum Grenchen (2011–2014)",
		"- Languages: German (native), English (fluent), French (fluent), Spanish (basic)",
		`- Email: ${PERSON_EMAIL}`,
		`- Official Profile & CV Domain: ${PROFILE_ORIGIN}/`,
		`- Portfolio & Technical Blog: ${PRIMARY_ORIGIN}/`,
		`- LinkedIn: ${PERSON_LINKEDIN}`,
		`- GitHub: ${PERSON_GITHUB}`,
		...(data.cvUrl ? [`- CV (PDF): ${data.cvUrl}`] : []),
		"",
		"## Profile Pages",
		"",
		`- [Deutsch (Standard)](${profileUrl("de")})`,
		`- [English](${profileUrl("en")})`,
		`- [Français](${profileUrl("fr")})`,
		`- [Sitemap](${PROFILE_ORIGIN}/sitemap.xml)`,
		"",
		"## Work Experience",
		"",
		...jobs.map((item) => {
			const details = item.points.length > 0 ? ` — ${item.points.map(inlineMd).join("; ")}` : "";
			return `- **${inlineMd(item.title)}**, ${inlineMd(item.organisation)} (${inlineMd(item.dateRange)})${details}`;
		}),
		"",
		"## Education",
		"",
		...education.map((item) => {
			const details = item.points.length > 0 ? ` — ${item.points.map(inlineMd).join("; ")}` : "";
			return `- **${inlineMd(item.title)}**, ${inlineMd(item.organisation)} (${inlineMd(item.dateRange)})${details}`;
		}),
		"",
		"## Skills & Technical Stack",
		"",
		...data.skillGroups.map(
			(group) =>
				`- **${inlineMd(group.title)}**: ${group.skills
					.map((skill) =>
						skill.proficiency
							? `${inlineMd(skill.title)} (${inlineMd(skill.proficiency)})`
							: inlineMd(skill.title),
					)
					.join(", ")}`,
		),
		...data.toolCategories.map(
			(cat) => `- **${inlineMd(cat.category)}**: ${cat.tools.map(inlineMd).join(", ")}`,
		),
	];

	if (posts.length > 0) {
		lines.push(
			"",
			"## Selected Projects & Articles on rauscher.ai",
			"",
			...posts.map(
				(post) =>
					`- [${inlineMd(post.title)}](${post.url})${post.date ? ` (${post.date})` : ""}${post.intro ? `: ${inlineMd(post.intro)}` : ""}`,
			),
		);
	}

	lines.push("", `Full site index for articles and projects: ${PRIMARY_ORIGIN}/llms.txt`, "");
	return lines.join("\n");
}
