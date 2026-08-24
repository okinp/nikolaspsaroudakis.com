import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    madeWith: z.string().optional(),
    technology: z.string().optional(),
    frontImageUrl: z.string().url(),
  }),
});

const experiments = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experiments' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    madeWith: z.string().optional(),
    technology: z.string().optional(),
    frontImageUrl: z.string().url(),
  }),
});

export const collections = { projects, experiments };
