import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = join(process.cwd(), "out");
const DOCS_INDEX = join(OUT_DIR, "search", "docs.json");
const BLOG_INDEX = join(OUT_DIR, "search", "blog.json");

function fail(message: string): never {
  console.error(`SEARCH ISOLATION FAILED: ${message}`);
  process.exit(1);
}

if (!existsSync(DOCS_INDEX)) fail(`Missing ${DOCS_INDEX}`);
if (!existsSync(BLOG_INDEX)) fail(`Missing ${BLOG_INDEX}`);

const docsRaw = readFileSync(DOCS_INDEX, "utf8");
const blogRaw = readFileSync(BLOG_INDEX, "utf8");

let docsJson: unknown;
let blogJson: unknown;

try {
  docsJson = JSON.parse(docsRaw);
} catch {
  fail("docs.json is not valid JSON");
}

try {
  blogJson = JSON.parse(blogRaw);
} catch {
  fail("blog.json is not valid JSON");
}

// Collect all string URLs appearing anywhere in the exported Orama index JSON
function collectUrls(value: unknown, out: Set<string>) {
  if (typeof value === "string") {
    if (value.startsWith("/docs") || value.startsWith("/blog")) {
      out.add(value);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectUrls(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const val of Object.values(value)) collectUrls(val, out);
  }
}

const docsUrls = new Set<string>();
const blogUrls = new Set<string>();

collectUrls(docsJson, docsUrls);
collectUrls(blogJson, blogUrls);

const blogInDocs = [...docsUrls].filter((u) => u === "/blog" || u.startsWith("/blog/"));
const docsInBlog = [...blogUrls].filter((u) => u === "/docs" || u.startsWith("/docs/"));

const onlyDocs = [...docsUrls].filter((u) => u === "/docs" || u.startsWith("/docs/"));
const onlyBlog = [...blogUrls].filter((u) => u === "/blog" || u.startsWith("/blog/"));

if (onlyDocs.length === 0) fail("docs.json contains zero /docs URLs");
if (onlyBlog.length === 0) fail("blog.json contains zero /blog URLs");

if (blogInDocs.length > 0) {
  fail(`docs.json leaked blog URL(s): ${blogInDocs.slice(0, 5).join(", ")}`);
}

if (docsInBlog.length > 0) {
  fail(`blog.json leaked docs URL(s): ${docsInBlog.slice(0, 5).join(", ")}`);
}

// Ensure filter tags are actually indexed so SearchDialog filter pills work
function countTaggedDocs(indexJson: unknown): number {
  const docs = (indexJson as { docs?: { docs?: Record<string, { tags?: string[] }> } })?.docs?.docs;
  if (!docs) return 0;
  return Object.values(docs).filter((d) => Array.isArray(d.tags) && d.tags.length > 0).length;
}

const docsTagged = countTaggedDocs(docsJson);
const blogTagged = countTaggedDocs(blogJson);
if (docsTagged === 0) fail("docs.json has zero documents with indexed tags (expected `tag` field in buildIndex)");
if (blogTagged === 0) fail("blog.json has zero documents with indexed tags (expected `tag` field in buildIndex)");

console.log(`Search isolation verified:`);
console.log(`  - out/search/docs.json: ${onlyDocs.length} docs URL(s), ${docsTagged} tagged record(s), 0 blog URLs`);
console.log(`  - out/search/blog.json: ${onlyBlog.length} blog URL(s), ${blogTagged} tagged record(s), 0 docs URLs`);
