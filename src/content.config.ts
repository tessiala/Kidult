import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string().min(1).max(120),
    description: z.string().min(1).max(180),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    affiliate: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    sources: z.array(z.object({
      title: z.string().min(1),
      url: z.url()
    })).default([])
  })
});

export const collections = { articles };
