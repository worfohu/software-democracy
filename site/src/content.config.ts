import { defineCollection, z } from 'astro:content';
import { docsSchema } from '@astrojs/starlight/schema';
import { finalLoader } from './loaders/finalLoader.ts';

export const collections = {
	docs: defineCollection({
		loader: finalLoader({
			base: '../Final',
			editBaseUrl: 'https://github.com/worfohu/software-democracy/edit/main/Final/',
		}),
		schema: docsSchema({
			extend: z.object({
				'dg-publish': z.boolean().optional(),
				'dg-home': z.boolean().optional(),
			}),
		}),
	}),
};
