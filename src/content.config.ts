import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every article is one Markdown file in src/content/writing/. The file name is its address.
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    image: z.string().optional(), // picture shown when the article is shared
    imageAlt: z.string().optional(), // what that picture shows, for screen readers
  }),
});

export const collections = { writing };
