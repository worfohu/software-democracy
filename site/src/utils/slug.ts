import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { glob as tinyGlob } from 'tinyglobby';

export function slugifySegment(s: string): string {
	return s
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[‘’'`]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function slugifyPath(relPath: string): string {
	const noExt = relPath.replace(/\.md$/, '');
	return noExt.split('/').map(slugifySegment).filter(Boolean).join('/');
}

/**
 * Normalize a wikilink key (filename or target) so smart-quote conversion by
 * remark plugins doesn't break lookups.
 */
export function normalizeWikilinkKey(s: string): string {
	return s
		.normalize('NFC')
		.replace(/[‘’]/g, "'")
		.replace(/[“”]/g, '"')
		.replace(/…/g, '...')
		.replace(/\s+/g, ' ')
		.trim()
		.toLowerCase();
}

/**
 * Walk a content base directory and return a Map<wikilinkKey, slug-id> for all
 * files marked dg-publish:true. Used both at config time (to feed the remark
 * plugin) and at load time (to keep the slug logic consistent).
 */
export async function buildSlugMap(baseDirAbs: string): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	const files = await tinyGlob('**/*.md', { cwd: baseDirAbs });
	for (const relPath of files) {
		const raw = await fs.readFile(path.join(baseDirAbs, relPath), 'utf-8').catch(() => '');
		if (!raw) continue;
		const { data: fm } = matter(raw);
		if (fm['dg-publish'] !== true) continue;
		const id = fm['dg-home'] === true ? 'index' : slugifyPath(relPath);
		const filename = path.basename(relPath, '.md');
		out.set(normalizeWikilinkKey(filename), id);
	}
	return out;
}
