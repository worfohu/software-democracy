// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { remarkWikilinksFactory } from './src/plugins/remark-wikilinks.ts';
import { remarkObsidianCallouts } from './src/plugins/remark-obsidian-callouts.ts';
import { buildSlugMap } from './src/utils/slug.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const finalDir = path.resolve(__dirname, '../Final');
const slugMap = await buildSlugMap(finalDir);

export default defineConfig({
	site: 'https://software-democracy.org',
	markdown: {
		remarkPlugins: [remarkObsidianCallouts, remarkWikilinksFactory(slugMap)],
	},
	integrations: [
		starlight({
			title: 'La Démocratie Numérique',
			markdown: {
				processedDirs: ['../Final'],
			},
			description:
				"Spécification fonctionnelle d'une société dans laquelle les Citoyens exercent réellement le pouvoir politique, à l'aide d'applications open source.",
			defaultLocale: 'root',
			locales: {
				root: { label: 'Français', lang: 'fr' },
			},
			social: [
				{ icon: 'x.com', label: 'X / Twitter', href: 'https://x.com/worfohu' },
			],
			sidebar: [
				{ label: 'En 5 minutes', slug: 'la-democratie-numerique-en-5-minutes' },
				{ label: '1. Un nouveau cycle commence', autogenerate: { directory: '01-un-nouveau-cycle-commence' } },
				{ label: '2. Les principes fondamentaux', autogenerate: { directory: '02-les-principes-fondamentaux' } },
				{ label: '3. Les Citoyens', autogenerate: { directory: '03-les-citoyens' } },
				{ label: '4. Les institutions', autogenerate: { directory: '04-les-institutions' } },
				{ label: "5. L'économie", autogenerate: { directory: '05-leconomie' } },
				{ label: '6. La coopération internationale', autogenerate: { directory: '06-la-cooperation-internationale' } },
				{ label: '7. La transition', autogenerate: { directory: '07-la-transition' } },
				{ label: 'Textes fondateurs', autogenerate: { directory: 'textes-fondateurs' } },
				{ label: 'À propos', slug: 'a-propos' },
			],
		}),
	],
});
