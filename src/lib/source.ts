import { defineDocs, defineCollections } from "fumadocs-mdx/macro";
import { loader } from "fumadocs-core/source";
import { z } from "zod";

const osTagSchema = z.enum(["windows", "linux", "macos", "cloud", "multi"]);
const docCategorySchema = z.enum(["overview", "event-logs", "mitre-attack"]);
const blogCategorySchema = z.enum([
  "Forensics",
  "Event Logs",
  "Pentesting",
  "Cloud Security",
  "Cloud Architecture",
  "Cloud Investigation",
]);

const docsCollection = defineDocs({
  dir: "content/docs",
  docs: {
    async: false,
    schema: z.object({
      title: z.string(),
      description: z.string().optional(),
      icon: z.string().optional(),
      full: z.boolean().optional(),
      os: z.array(osTagSchema).min(1),
      category: docCategorySchema,
      tactic: z.string().optional(),
      techniqueIds: z.array(z.string()).optional(),
      channel: z.string().optional(),
      tags: z.array(z.string()).min(1),
      updated: z.string().optional(),
    }),
  },
});

const blogCollection = defineCollections({
  type: "doc",
  dir: "content/blog",
  async: false,
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.string(),
    category: blogCategorySchema,
    os: z.array(osTagSchema).min(1),
    tags: z.array(z.string()).min(1),
    readingTime: z.string().optional(),
    author: z.string().default("Uday"),
    featured: z.boolean().optional(),
  }),
});

export const docsSource = loader({
  baseUrl: "/docs",
  source: docsCollection.toFumadocsSource(),
});

export const blogSource = loader({
  baseUrl: "/blog",
  source: blogCollection.toFumadocsSource(),
});
