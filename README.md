# benz121.github.io

Cybersecurity documentation and blog built with **Fumadocs**, **Next.js static export**, **Orama**, and **Bun**.

## What Is Inside

- **Docs (`/docs`)**: Windows Event Logs (core 10 logs) and Windows Forensic Artifacts organized across the 14 MITRE ATT&CK Enterprise tactics. Every page carries OS tags, tactic metadata, and tags.
- **Blog (`/blog`)**: Investigation write-ups and technical notes covering Forensics, Event Logs, Pentesting, Cloud Security, Cloud Architecture, and Cloud Investigation. Filter by category, OS, or tag and sort client-side.
- **Isolated Search**: Docs and Blog share the same Fumadocs `<SearchDialog>` interface while querying separate static Orama indexes (`/search/docs.json` and `/search/blog.json`).

## Development (Bun)

```bash
bun install
bun run dev
```

## Build & Quality Gates

```bash
bun run typecheck
bun run audit:content
bun run build
bun run verify:search
```

## Contributing

Read [AGENTS.md](./AGENTS.md) for frontmatter schemas, humanizer writing rules, and the SDLC workflow before adding features or articles.
