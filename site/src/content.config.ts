import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { STATUSES } from "../../scripts/check";

export const collections = {
  dictionary: defineCollection({
    loader: glob({ pattern: "*.md", base: "../dictionary" }),
    schema: z.object({ name: z.string(), en: z.string(), aliases: z.array(z.string()), looks: z.string(), group: z.string() }),
  }),
  trends: defineCollection({
    loader: glob({ pattern: "*.md", base: "../trends" }),
    schema: z.object({ name: z.string(), status: z.enum(STATUSES), checked: z.coerce.date() }),
  }),
};
