import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const DOCS_DIR = join(ROOT, "content", "docs");
const BLOG_DIR = join(ROOT, "content", "blog");

const ALLOWED_OS = new Set(["windows", "linux", "macos", "cloud", "multi"]);
const ALLOWED_DOC_CATEGORIES = new Set(["overview", "event-logs", "mitre-attack"]);
const ALLOWED_BLOG_CATEGORIES = new Set([
  "Forensics",
  "Event Logs",
  "Pentesting",
  "Cloud Security",
  "Cloud Architecture",
  "Cloud Investigation",
]);

const BANNED_WORDS = [
  "delve",
  "tapestry",
  "realm",
  "landscape",
  "robust",
  "seamless",
  "seamlessly",
  "leverage",
  "utilize",
  "comprehensive",
  "crucial",
  "pivotal",
  "paramount",
  "meticulous",
  "underscore",
  "showcase",
  "navigate",
  "embark",
  "unlock",
  "harness",
  "foster",
  "intricate",
  "nuanced",
  "multifaceted",
  "game-changer",
  "cutting-edge",
  "ever-evolving",
  "beacon",
  "testament",
  "plethora",
  "myriad",
  "bolster",
  "elevate",
  "streamline",
  "empower",
  "synergy",
  "holistic",
  "vibrant",
  "remarkable",
  "groundbreaking",
  "furthermore",
  "moreover",
  "additionally",
];

const BANNED_PHRASES = [
  "in today's digital age",
  "it is important to note",
  "in conclusion",
  "dive deep",
  "deep dive",
  "needless to say",
  "at the end of the day",
  "in order to",
  "plays a vital role",
  "a wide range of",
];

interface Issue {
  file: string;
  line?: number;
  message: string;
}

const issues: Issue[] = [];

function walkMdx(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...walkMdx(full));
    } else if (entry.endsWith(".mdx") || entry.endsWith(".md")) {
      out.push(full);
    }
  }
  return out;
}

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string; bodyStartLine: number } | null {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return null;
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) return null;

  const fmText = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5);
  const bodyStartLine = fmText.split("\n").length + 3;

  const data: Record<string, unknown> = {};
  const lines = fmText.split("\n");
  let currentKey: string | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const listMatch = line.match(/^\s+-\s+(.+)$/);
    if (listMatch && currentKey) {
      const existing = Array.isArray(data[currentKey]) ? (data[currentKey] as string[]) : [];
      existing.push(unquote(listMatch[1].trim()));
      data[currentKey] = existing;
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (kvMatch) {
      currentKey = kvMatch[1];
      const val = kvMatch[2].trim();
      if (val === "") {
        data[currentKey] = [];
      } else if (val.startsWith("[") && val.endsWith("]")) {
        data[currentKey] = val
          .slice(1, -1)
          .split(",")
          .map((s) => unquote(s.trim()))
          .filter(Boolean);
      } else if (val === "true") {
        data[currentKey] = true;
      } else if (val === "false") {
        data[currentKey] = false;
      } else {
        data[currentKey] = unquote(val);
      }
    }
  }

  return { data, body, bodyStartLine };
}

function unquote(s: string): string {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function stripInlineCode(line: string): string {
  return line.replace(/`[^`]*`/g, " ");
}

function toDocRouteSet(docFiles: string[]): Set<string> {
  const routes = new Set<string>(["/docs", "/blog", "/"]);
  for (const f of docFiles) {
    const rel = relative(DOCS_DIR, f).replace(/\\/g, "/");
    const withoutExt = rel.replace(/\.(mdx|md)$/, "");
    const route = withoutExt === "index"
      ? "/docs"
      : withoutExt.endsWith("/index")
        ? `/docs/${withoutExt.slice(0, -"/index".length)}`
        : `/docs/${withoutExt}`;
    routes.add(route);
  }
  return routes;
}

function toBlogRouteSet(blogFiles: string[]): Set<string> {
  const routes = new Set<string>();
  for (const f of blogFiles) {
    const rel = relative(BLOG_DIR, f).replace(/\\/g, "/");
    const slug = rel.replace(/\.(mdx|md)$/, "");
    routes.add(`/blog/${slug}`);
  }
  return routes;
}

function checkProse(fileRel: string, body: string, bodyStartLine: number, validRoutes: Set<string>) {
  const lines = body.split("\n");
  let inFence = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const lineNo = bodyStartLine + i;

    if (/^\s*(```|~~~)/.test(rawLine)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    // Check internal links: forbid relative links and validate absolute /docs and /blog paths
    const linkRe = /\]\(([^)#\s]+)(?:#[^)\s]*)?\)/g;
    let m: RegExpExecArray | null;
    while ((m = linkRe.exec(rawLine)) !== null) {
      const rawTarget = m[1].trim();
      if (
        rawTarget.startsWith("http://") ||
        rawTarget.startsWith("https://") ||
        rawTarget.startsWith("mailto:") ||
        rawTarget.startsWith("#")
      ) {
        continue;
      }
      if (!rawTarget.startsWith("/docs") && !rawTarget.startsWith("/blog") && rawTarget !== "/") {
        issues.push({
          file: fileRel,
          line: lineNo,
          message: `Relative internal link forbidden: "${rawTarget}". Use an absolute path like /docs/... or /blog/...`,
        });
        continue;
      }
      const target = rawTarget.replace(/\/$/, "") || "/";
      if (!validRoutes.has(target)) {
        issues.push({
          file: fileRel,
          line: lineNo,
          message: `Broken internal link: ${target}`,
        });
      }
    }

    const clean = stripInlineCode(rawLine);

    // Em dash check
    if (clean.includes("\u2014")) {
      issues.push({
        file: fileRel,
        line: lineNo,
        message: "Contains forbidden em dash (—). Replace with comma, colon, parentheses, or short sentence.",
      });
    }

    // En dash check
    if (clean.includes("\u2013")) {
      issues.push({
        file: fileRel,
        line: lineNo,
        message: "Contains forbidden en dash (–). Use a plain hyphen (-) or 'to'.",
      });
    }

    // Spaced double hyphen check
    if (/\s--\s/.test(clean)) {
      issues.push({
        file: fileRel,
        line: lineNo,
        message: "Contains spaced double hyphen (' -- ') used as a dash.",
      });
    }

    const lower = clean.toLowerCase();

    for (const phrase of BANNED_PHRASES) {
      if (lower.includes(phrase)) {
        issues.push({
          file: fileRel,
          line: lineNo,
          message: `Banned AI phrase: "${phrase}"`,
        });
      }
    }

    for (const word of BANNED_WORDS) {
      const wordRe = new RegExp(`\\b${word}\\b`, "i");
      if (wordRe.test(clean)) {
        issues.push({
          file: fileRel,
          line: lineNo,
          message: `Banned AI word: "${word}"`,
        });
      }
    }
  }
}

function checkFrontmatter(file: string, kind: "docs" | "blog", data: Record<string, unknown>) {
  const fileRel = relative(ROOT, file).replace(/\\/g, "/");

  if (typeof data.title !== "string" || !data.title.trim()) {
    issues.push({ file: fileRel, message: "Missing or empty frontmatter field: title" });
  }
  if (typeof data.description !== "string" || !data.description.trim()) {
    issues.push({ file: fileRel, message: "Missing or empty frontmatter field: description" });
  }

  // Also check title/description for em dashes or en dashes
  for (const field of ["title", "description"] as const) {
    const val = data[field];
    if (typeof val === "string" && (val.includes("\u2014") || val.includes("\u2013"))) {
      issues.push({ file: fileRel, message: `Frontmatter "${field}" contains forbidden em/en dash.` });
    }
  }

  if (!Array.isArray(data.os) || data.os.length === 0) {
    issues.push({ file: fileRel, message: "Missing or empty frontmatter array: os" });
  } else {
    for (const osVal of data.os) {
      if (typeof osVal !== "string" || !ALLOWED_OS.has(osVal)) {
        issues.push({ file: fileRel, message: `Invalid os tag "${String(osVal)}". Allowed: ${[...ALLOWED_OS].join(", ")}` });
      }
    }
  }

  if (!Array.isArray(data.tags) || data.tags.length === 0) {
    issues.push({ file: fileRel, message: "Missing or empty frontmatter array: tags" });
  }

  if (kind === "docs") {
    if (typeof data.category !== "string" || !ALLOWED_DOC_CATEGORIES.has(data.category)) {
      issues.push({
        file: fileRel,
        message: `Invalid or missing doc category "${String(data.category)}". Allowed: ${[...ALLOWED_DOC_CATEGORIES].join(", ")}`,
      });
    }
    const rel = relative(DOCS_DIR, file).replace(/\\/g, "/");
    if (rel.startsWith("mitre-attack/") && rel !== "mitre-attack/index.mdx" && !rel.endsWith("/index.mdx")) {
      if (typeof data.tactic !== "string" || !data.tactic.trim()) {
        issues.push({ file: fileRel, message: "MITRE artifact doc must define frontmatter field: tactic" });
      }
      if (!Array.isArray(data.techniqueIds) || data.techniqueIds.length === 0) {
        issues.push({ file: fileRel, message: "MITRE artifact doc must define non-empty frontmatter array: techniqueIds" });
      }
    }
    if (rel.startsWith("event-logs/") && rel !== "event-logs/index.mdx") {
      if (typeof data.channel !== "string" || !data.channel.trim()) {
        issues.push({ file: fileRel, message: "Event log doc must define frontmatter field: channel" });
      }
    }
  } else {
    if (typeof data.category !== "string" || !ALLOWED_BLOG_CATEGORIES.has(data.category)) {
      issues.push({
        file: fileRel,
        message: `Invalid or missing blog category "${String(data.category)}". Allowed: ${[...ALLOWED_BLOG_CATEGORIES].join(", ")}`,
      });
    }
    if (typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      issues.push({ file: fileRel, message: `Invalid or missing blog date "${String(data.date)}". Expected YYYY-MM-DD.` });
    }
  }
}

const docFiles = walkMdx(DOCS_DIR);
const blogFiles = walkMdx(BLOG_DIR);
const validRoutes = new Set([...toDocRouteSet(docFiles), ...toBlogRouteSet(blogFiles)]);

for (const file of docFiles) {
  const fileRel = relative(ROOT, file).replace(/\\/g, "/");
  const raw = readFileSync(file, "utf8");
  const parsed = parseFrontmatter(raw);
  if (!parsed) {
    issues.push({ file: fileRel, message: "Missing or malformed YAML frontmatter." });
    continue;
  }
  checkFrontmatter(file, "docs", parsed.data);
  checkProse(fileRel, parsed.body, parsed.bodyStartLine, validRoutes);
}

for (const file of blogFiles) {
  const fileRel = relative(ROOT, file).replace(/\\/g, "/");
  const raw = readFileSync(file, "utf8");
  const parsed = parseFrontmatter(raw);
  if (!parsed) {
    issues.push({ file: fileRel, message: "Missing or malformed YAML frontmatter." });
    continue;
  }
  checkFrontmatter(file, "blog", parsed.data);
  checkProse(fileRel, parsed.body, parsed.bodyStartLine, validRoutes);
}

console.log(`Audited ${docFiles.length} doc files and ${blogFiles.length} blog files.`);

if (issues.length > 0) {
  console.error(`\nFound ${issues.length} content audit issue(s):`);
  for (const issue of issues) {
    const loc = issue.line ? `${issue.file}:${issue.line}` : issue.file;
    console.error(`  - ${loc}: ${issue.message}`);
  }
  process.exit(1);
}

console.log("Content audit passed with zero issues.");
