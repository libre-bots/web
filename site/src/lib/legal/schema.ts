import { z } from "astro/zod";

/** The frontmatter of a legal text in `src/content/legal/<language>/<document>.md`. */
export const legalSchema = z.strictObject({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  updated: z.union([z.date(), z.string().trim().min(1)]).pipe(z.coerce.date()),
});

export const LEGAL_DOCUMENTS = ["privacy", "terms"] as const;

export type LegalDocument = (typeof LEGAL_DOCUMENTS)[number];
