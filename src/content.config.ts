import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(), order: z.number(), level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Professional']),
    summary: z.string(), draft: z.boolean().default(false), video: z.string().optional(), // YouTube video id, e.g. 'dQw4w9WgXcQ'
    quiz: z.array(z.object({ q: z.string(), options: z.array(z.string()), answer: z.number() })).default([]),
  }),
});
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({ title: z.string(), date: z.coerce.date(), summary: z.string(), draft: z.boolean().default(false) }),
});
// Pages added in the admin panel. Each file becomes /<file name>.
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(), description: z.string(), kick: z.string().default(''), heading: z.string(), lead: z.string().default(''),
    draft: z.boolean().default(false), menu: z.boolean().default(false), menuLabel: z.string().default(''), menuOrder: z.number().default(100),
  }),
});
export const collections = { lessons, blog, pages };
