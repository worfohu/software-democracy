import type { Root, Blockquote, Paragraph, Text } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';

const CALLOUT_RE = /^\[!(\w+)\](?:\s+(.*))?$/;

const TYPE_MAP: Record<string, 'note' | 'tip' | 'caution' | 'danger'> = {
	abstract: 'note',
	summary: 'note',
	tldr: 'note',
	note: 'note',
	info: 'note',
	example: 'note',
	quote: 'note',
	cite: 'note',
	question: 'note',
	help: 'note',
	faq: 'note',
	tip: 'tip',
	hint: 'tip',
	important: 'tip',
	success: 'tip',
	check: 'tip',
	done: 'tip',
	todo: 'tip',
	warning: 'caution',
	caution: 'caution',
	attention: 'caution',
	danger: 'danger',
	error: 'danger',
	failure: 'danger',
	fail: 'danger',
	missing: 'danger',
	bug: 'danger',
};

export const remarkObsidianCallouts: Plugin<[], Root> = () => {
	return (tree) => {
		visit(tree, 'blockquote', (node: Blockquote, index, parent) => {
			if (!parent || index === undefined) return;
			const first = node.children[0];
			if (!first || first.type !== 'paragraph') return;
			const para = first as Paragraph;
			const firstText = para.children[0];
			if (!firstText || firstText.type !== 'text') return;

			const match = (firstText as Text).value.match(CALLOUT_RE);
			if (!match) return;

			const rawType = match[1].toLowerCase();
			const directiveType = TYPE_MAP[rawType] ?? 'note';
			const title = match[2]?.trim();

			const restOfFirstParaChildren = para.children.slice(1);
			let firstNonEmpty = restOfFirstParaChildren;
			if (firstNonEmpty[0]?.type === 'break') firstNonEmpty = firstNonEmpty.slice(1);

			const remaining = [
				...(firstNonEmpty.length > 0
					? [{ type: 'paragraph', children: firstNonEmpty } as Paragraph]
					: []),
				...node.children.slice(1),
			];

			const directive = {
				type: 'containerDirective',
				name: directiveType,
				attributes: {},
				children: [
					...(title
						? [
								{
									type: 'paragraph',
									data: { directiveLabel: true },
									children: [{ type: 'text', value: title }],
								} as Paragraph,
							]
						: []),
					...remaining,
				],
			};

			parent.children[index] = directive as never;
		});
	};
};
