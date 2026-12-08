import { z } from "astro/zod";

/** The frontmatter of a legal text in `src/content/legal/<language>/<document>.md`; `updated` is a quoted `"DD-MM-YYYY"`. */
export const legalSchema = z.strictObject({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  updated: z
    .string()
    .regex(/^\d{2}-\d{2}-\d{4}$/, "Write the date as DD-MM-YYYY in quotes")
    .transform((value, context) => {
      const [day = 0, month = 0, year = 0] = value.split("-").map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
        context.addIssue({ code: "custom", message: `${value} is not a real date` });
        return z.NEVER;
      }
      return date;
    }),
});

export const LEGAL_DOCUMENTS = ["privacy", "terms"] as const;

export type LegalDocument = (typeof LEGAL_DOCUMENTS)[number];
