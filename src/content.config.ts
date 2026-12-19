import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const productSchema = z.object({
  name: z.string().min(1).max(120),
  reference: z.string().min(1).max(80),
  image: z.string().min(1),
  alt: z.string().min(1).max(240),
  description: z.string().min(1).max(500),
  details: z.array(z.string().min(1).max(120)).default([]),
  url: z.url(),
  credit: z.string().min(1).max(160)
});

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
    products: z.array(productSchema).default([]),
    sources: z.array(z.object({
      title: z.string().min(1),
      url: z.url()
    })).default([])
  })
});

export const collections = { articles };
