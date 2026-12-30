# AGENTS.md

Project rules, architecture, writing standards, and SDLC workflows for `benz121.github.io`.

## 1. Runtime and Package Manager

- Use **Bun** exclusively (`bun install`, `bun run`, `bunx`, `bun scripts/...`).
- Do **not** use `npm`, `npx`, `pnpm`, `yarn`, or commit `package-lock.json`.
- Keep `bun.lockb` (or `bun.lock` on Bun 1.2+) committed and up to date when dependencies change.
- Scripts in `scripts/` must run cleanly under `bun <script>`.

## 2. Repository Architecture

This repository serves both **Docs** and **Blog** from Markdown/MDX using **Fumadocs** and **Next.js static export** (`output: "export"`) for GitHub Pages (`benz121.github.io`).

```text
benz121.github.io/
├── content/
│   ├── docs/
│   │   ├── index.mdx
│   │   ├── meta.json
│   │   ├── event-logs/           # Core 10 Windows Event Logs guides
│   │   └── mitre-attack/         # 14 MITRE ATT&CK Enterprise tactic folders
│   │       ├── 01-reconnaissance/
│   │       ├── 02-resource-development/
│   │       ├── 03-initial-access/
│   │       ├── 04-execution/
│   │       ├── 05-persistence/
│   │       ├── 06-privilege-escalation/
│   │       ├── 07-defense-evasion/
│   │       ├── 08-credential-access/
│   │       ├── 09-discovery/
│   │       ├── 10-lateral-movement/
│   │       ├── 11-collection/
│   │       ├── 12-command-and-control/
│   │       ├── 13-exfiltration/
│   │       └── 14-impact/
│   └── blog/                     # Forensic, pentest, and cloud posts (.mdx)
├── scripts/
│   ├── audit-content.ts          # Frontmatter, OS tag, em dash, AI-word, link audit
│   └── verify-search-isolation.ts# Checks out/search/docs.json and out/search/blog.json
├── src/
│   ├── app/
│   │   ├── (home)/page.tsx       # Landing page
│   │   ├── docs/[[...slug]]/     # Fumadocs layout + Docs pages + Docs catalog
│   │   ├── blog/                 # Filterable/sortable Blog index + [slug] posts
│   │   └── search/
│   │       ├── docs.json/route.ts# Static Orama index for Docs ONLY
│   │       └── blog.json/route.ts# Static Orama index for Blog ONLY
│   ├── components/
│   │   ├── search-dialog.tsx     # Shared Fumadocs SearchDialog UI component
│   │   ├── docs-search-provider.tsx
│   │   ├── blog-search-provider.tsx
│   │   ├── docs-catalog.tsx      # OS/category/tactic filterable Docs explorer
│   │   ├── blog-explorer.tsx     # Category/OS/tag filter + sort Blog UI
│   │   └── article-meta.tsx      # OS badges, tactic, tags, reading metadata
│   └── lib/
│       ├── source.ts             # Fumadocs loader() for docsSource & blogSource
│       └── constants.ts          # Shared OS tags, categories, MITRE tactic list
├── AGENTS.md
├── package.json
└── next.config.mjs
```

### Non-Negotiable Technical Rules

1. **Static Export**: Every route must work with `output: "export"` and `images: { unoptimized: true }`. No runtime Node.js server features.
2. **Isolated Search**:
   - Docs search MUST query `/search/docs.json` only.
   - Blog search MUST query `/search/blog.json` only.
   - Zero cross-contamination: Docs URLs never appear in `blog.json`; Blog URLs never appear in `docs.json`.
   - Both search scopes MUST share the same Fumadocs `<SearchDialog>` UI component (`src/components/search-dialog.tsx`).
3. **Every Article Has OS Tags**: Every doc page and every blog post MUST include a valid `os` array in frontmatter:
   - Allowed values: `windows`, `linux`, `macos`, `cloud`, `multi`.
4. **Blog Categories**: Allowed values:
   - `Forensics`, `Event Logs`, `Pentesting`, `Cloud Security`, `Cloud Architecture`, `Cloud Investigation`.
5. **No Secrets or Real Customer Data**: Use sanitized lab hostnames (`WS-LAB01`, `DC01.corp.local`), RFC 5737/1918 IPs, and placeholder user accounts (`alice`, `svc_backup`).
6. **Absolute Internal Links Only**: Write internal Markdown links as root-relative absolute paths (`/docs/...`, `/blog/...`), never relative slugs like `page` or `./page`. Enforced automatically by `bun run audit:content` locally and in CI.

## 3. Content Frontmatter Schemas

### Docs (`content/docs/**/*.mdx`)

```yaml
---
title: Registry Run Keys
description: Locate and analyze Run and RunOnce persistence entries on Windows hosts.
os:
  - windows
category: mitre-attack   # overview | event-logs | mitre-attack
tactic: TA0003 Persistence
techniqueIds:
  - T1547.001
tags:
  - persistence
  - registry
  - autostart
updated: "2026-12-30"
---
```

- `tactic` and `techniqueIds` are required for artifact pages inside `content/docs/mitre-attack/01-*` through `14-*`.
- Event log guides inside `content/docs/event-logs/` use `category: event-logs` and include `channel` (for example `Security` or `Microsoft-Windows-Sysmon/Operational`).

### Blog (`content/blog/*.mdx`)

```yaml
---
title: Tracing a Scheduled Task Backdoor Through Security and TaskScheduler Logs
description: Step-by-step triage workflow linking Event IDs 4698, 106, and 4688 during a lab intrusion.
date: "2026-12-30"
category: Forensics
os:
  - windows
tags:
  - event-logs
  - persistence
  - dfir
readingTime: 6 min
author: Uday
featured: false
---
```

## 4. Humanizer Writing Rules (Mandatory)

Write like a working DFIR analyst documenting real lab checks for another analyst. Do **not** sound like an LLM.

### Punctuation & Formatting
- **NO em dashes** (`—`, Unicode U+2014). Use commas, colons, parentheses, or split into two short sentences.
- **NO en dashes** (`–`, Unicode U+2013) as prose breaks. Use plain hyphens (`-`) for ranges like `4624-4625` or write `to`.
- **NO spaced double hyphens** (` -- `) as dashes in prose.
- Keep paragraphs short (2 to 4 sentences). Prefer bullet lists and tables for paths, Event IDs, and commands.

### Banned AI Words and Phrases (in prose, outside code blocks)
Do not use any of these:
- `delve`, `tapestry`, `realm`, `landscape`, `robust`, `seamless`, `seamlessly`, `leverage`, `utilize`, `comprehensive`, `crucial`, `pivotal`, `paramount`, `meticulous`, `underscore`, `showcase`, `navigate`, `embark`, `unlock`, `harness`, `foster`, `intricate`, `nuanced`, `multifaceted`, `game-changer`, `cutting-edge`, `ever-evolving`, `beacon`, `testament`, `plethora`, `myriad`, `bolster`, `elevate`, `streamline`, `empower`, `synergy`, `holistic`, `vibrant`, `remarkable`, `groundbreaking`
- `in today's digital age`, `it is important to note`, `in conclusion`, `furthermore`, `moreover`, `additionally`, `dive deep`, `deep dive`, `needless to say`, `at the end of the day`, `in order to`, `plays a vital role`, `a wide range of`

### Structure & Clarity
- **Goal first**: State what the article helps the reader accomplish in the first 2 to 3 lines.
- **Concrete artifacts**: Always list exact file paths, registry keys, Event IDs, channel names, and copy-pasteable query commands (PowerShell, `wevtutil`, `EvtxECmd`, `jq`, etc.).
- **Verification / test step**: Tell the reader how to confirm the finding or reproduce the check in a lab.
- **False positives & evasion**: Note benign noise and how attackers dodge or wipe the artifact.
- **Plain tone**: Active voice. Direct verbs (`check`, `run`, `filter`, `compare`, `export`). No filler intros or summary fluff.

## 5. SDLC Workflow (Features and Content)

### Git Policy
- **Do NOT run `git push`** unless the user explicitly asks you to push.
- Keep `main` clean and merge finished, verified work locally with `--no-ff`.
- Never force-push or rewrite published history.

### Feature Workflow (`feat/*`, `fix/*`, `chore/*`)
1. Branch from `main`: `git checkout -b feat/<short-name>`
2. Design and implement minimal, modular changes.
3. Run quality gates with Bun:
   - `bun run typecheck`
   - `bun run audit:content`
   - `bun run build`
   - `bun run verify:search`
4. Inspect `git status` and `git diff`.
5. Commit with a Conventional Commit message (`feat: ...`, `fix: ...`, `chore: ...`).
6. Merge locally into `main`: `git checkout main && git merge --no-ff feat/<short-name>`.

### Content Workflow (`content/*`)
1. Branch from `main`: `git checkout -b content/<topic>`
2. Draft MDX files following Section 3 (frontmatter) and Section 4 (humanizer rules).
3. Update `meta.json` when adding new docs pages or folders.
4. Run quality gates with Bun:
   - `bun run audit:content` (zero errors required)
   - `bun run build`
   - `bun run verify:search`
5. Review changed files for technical accuracy, OS tags, clarity, and tone.
6. Commit with `content: ...` message and merge locally into `main` with `--no-ff`.

## 6. Verification Checklist Before Merging

- [ ] `bun run typecheck` passes with zero errors
- [ ] `bun run audit:content` passes (frontmatter, OS tags, no em dashes, no banned words, no broken internal links)
- [ ] `bun run build` exports static site to `out/` cleanly
- [ ] `bun run verify:search` confirms `docs.json` and `blog.json` are valid and strictly isolated
- [ ] No accidental `package-lock.json`, secrets, or real PII committed
- [ ] No `git push` executed

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
