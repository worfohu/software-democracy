import type { Root, Text, Link, PhrasingContent } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';
import { normalizeWikilinkKey } from '../utils/slug.ts';

const WIKILINK_RE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

export function remarkWikilinksFactory(slugMap: Map<string, string>): Plugin<[], Root> {
	return () => {
		return (tree, file) => {
			const missing = new Set<string>();

			visit(tree, 'text', (node: Text, index, parent) => {
				if (!parent || index === undefined) return;
				const value = node.value;
				if (!value.includes('[[')) return;

				WIKILINK_RE.lastIndex = 0;
				const out: PhrasingContent[] = [];
				let lastEnd = 0;
				let match: RegExpExecArray | null;
				let changed = false;

				while ((match = WIKILINK_RE.exec(value)) !== null) {
					changed = true;
					if (match.index > lastEnd) {
						out.push({ type: 'text', value: value.slice(lastEnd, match.index) });
					}
					const target = match[1].trim();
					const alias = match[2]?.trim() ?? target;
					const slug = slugMap.get(normalizeWikilinkKey(target));
					if (slug !== undefined) {
						const url = slug === 'index' ? '/' : `/${slug}/`;
						out.push({
							type: 'link',
							url,
							children: [{ type: 'text', value: alias }],
						} as Link);
					} else {
						missing.add(target);
						out.push({ type: 'text', value: alias });
					}
					lastEnd = WIKILINK_RE.lastIndex;
				}

				if (!changed) return;

				if (lastEnd < value.length) {
					out.push({ type: 'text', value: value.slice(lastEnd) });
				}

				parent.children.splice(index, 1, ...out);
				return index + out.length;
			});

			if (missing.size > 0 && file?.path) {
				const rel = file.path.split('/').slice(-3).join('/');
				console.warn(
					`[wikilinks] ${rel}: missing target(s) -> ${[...missing].join(', ')}`,
				);
			}
		};
	};
}
