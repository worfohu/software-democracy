import type { Loader } from 'astro/loaders';
import { glob } from 'astro/loaders';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugifyPath } from '../utils/slug.ts';

interface FinalLoaderOptions {
	base: string;
	editBaseUrl: string;
}

export function finalLoader(opts: FinalLoaderOptions): Loader {
	const inner = glob({
		pattern: '**/*.md',
		base: opts.base,
		generateId: ({ entry, data }) => {
			if ((data as Record<string, unknown>)['dg-home'] === true) return 'index';
			return slugifyPath(entry);
		},
	});

	return {
		name: 'final-loader',
		load: async (ctx) => {
			const siteRoot = fileURLToPath(ctx.config.root);
			const baseDirAbs = path.resolve(siteRoot, opts.base);
			const origParseData = ctx.parseData;

			ctx.parseData = async (args) => {
				const data = { ...(args.data as Record<string, unknown>) };
				const realFilePath = args.filePath ?? '';
				const filename = path.basename(realFilePath, '.md');
				if (!('title' in data) || !data.title) data.title = filename;

				if (realFilePath) {
					const absFilePath = path.isAbsolute(realFilePath)
						? realFilePath
						: path.resolve(siteRoot, realFilePath);
					const relWithinFinal = path.relative(baseDirAbs, absFilePath);
					const segments = relWithinFinal.split('/').map((s) => encodeURIComponent(s));
					data.editUrl = `${opts.editBaseUrl}${segments.join('/')}`;
				}

				const syntheticFilePath = `src/content/docs/${args.id}.md`;
				return origParseData({ ...args, data, filePath: syntheticFilePath });
			};

			try {
				await inner.load(ctx);
			} finally {
				ctx.parseData = origParseData;
			}

			for (const id of [...ctx.store.keys()]) {
				const entry = ctx.store.get(id);
				if (!entry) continue;
				const data = entry.data as Record<string, unknown>;
				if (data['dg-publish'] !== true) {
					ctx.store.delete(id);
					continue;
				}
				ctx.store.set({
					id: entry.id,
					data: entry.data,
					body: entry.body,
					rendered: entry.rendered,
					filePath: `src/content/docs/${id}.md`,
				});
			}

			ctx.logger.info(`final-loader: ${ctx.store.keys().length} published entries`);
		},
	};
}
