import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const collections = {
  dictionary: defineCollection({
    loader: glob({ pattern: "*.md", base: "../uno-design/dictionary" }),
    schema: z.object({ name: z.string(), en: z.string(), aliases: z.array(z.string()), looks: z.string(), group: z.string() }),
  }),
  trends: defineCollection({
    loader: glob({ pattern: "*.md", base: "../uno-design/trends" }),
    schema: z.object({ name: z.string(), adopted: z.coerce.date() }),
  }),
};
