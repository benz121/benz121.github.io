import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Search, Shield, Terminal } from "lucide-react";
import { MITRE_TACTICS, SITE_CONFIG, BLOG_CATEGORIES } from "@/lib/constants";
import { docsSource, blogSource } from "@/lib/source";
import { OsBadge } from "@/components/article-meta";

export default function HomePage() {
  const docCount = docsSource.getPages().length;
  const blogPosts = blogSource
    .getPages()
    .map((p) => ({
      url: p.url,
      title: p.data.title,
      description: p.data.description ?? "",
      date: p.data.date,
      category: p.data.category,
      os: p.data.os,
      readingTime: p.data.readingTime,
    }))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <section className="rounded-2xl border border-fd-border bg-fd-card p-8 sm:p-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-secondary px-3 py-1 text-xs font-medium text-fd-secondary-foreground">
          <Terminal className="h-3.5 w-3.5" />
          Markdown-first DFIR Docs & Blog
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-fd-foreground sm:text-4xl">
          {SITE_CONFIG.tagline}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fd-muted-foreground">
          Field notes written for fast triage. Browse the core 10 Windows Event Logs, map forensic artifacts across all 14 MITRE ATT&CK Enterprise tactics, and read investigation write-ups. Docs and Blog keep separate static search indexes behind one familiar interface.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4 py-2.5 text-sm font-medium text-fd-primary-foreground transition hover:opacity-90"
          >
            <BookOpen className="h-4 w-4" />
            Explore Docs ({docCount})
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background px-4 py-2.5 text-sm font-medium text-fd-foreground transition hover:bg-fd-accent"
          >
            <FileText className="h-4 w-4" />
            Read Blog
          </Link>
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-fd-border bg-fd-card p-5">
          <BookOpen className="mb-3 h-5 w-5 text-fd-primary" />
          <h2 className="font-semibold text-fd-foreground">Windows Event Logs</h2>
          <p className="mt-1.5 text-sm text-fd-muted-foreground">
            Core 10 log channels with key Event IDs, query examples, retention limits, and evasion signals.
          </p>
          <Link href="/docs/event-logs" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-fd-primary hover:underline">
            Open Event Logs <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-xl border border-fd-border bg-fd-card p-5">
          <Shield className="mb-3 h-5 w-5 text-fd-primary" />
          <h2 className="font-semibold text-fd-foreground">MITRE ATT&CK Artifacts</h2>
          <p className="mt-1.5 text-sm text-fd-muted-foreground">
            Artifact pages organized across all 14 Enterprise tactics, each tagged with OS and technique IDs.
          </p>
          <Link href="/docs/mitre-attack" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-fd-primary hover:underline">
            Open Tactic Matrix <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-xl border border-fd-border bg-fd-card p-5">
          <Search className="mb-3 h-5 w-5 text-fd-primary" />
          <h2 className="font-semibold text-fd-foreground">Isolated Static Search</h2>
          <p className="mt-1.5 text-sm text-fd-muted-foreground">
            Docs queries only <code>/search/docs.json</code>. Blog queries only <code>/search/blog.json</code>. Same dialog, zero mixed results.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold text-fd-foreground">Recent Blog Posts</h2>
            <p className="text-sm text-fd-muted-foreground">
              Categories: {BLOG_CATEGORIES.join(", ")}
            </p>
          </div>
          <Link href="/blog" className="text-sm font-medium text-fd-primary hover:underline">
            View all posts
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {blogPosts.map((post) => (
            <Link
              key={post.url}
              href={post.url}
              className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-5 transition hover:border-fd-primary/50"
            >
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-fd-secondary px-2 py-0.5 text-[11px] font-medium text-fd-secondary-foreground">
                  {post.category}
                </span>
                {post.os.map((os) => (
                  <OsBadge key={os} os={os} />
                ))}
              </div>
              <h3 className="text-base font-semibold text-fd-foreground group-hover:text-fd-primary">
                {post.title}
              </h3>
              <p className="mt-2 line-clamp-3 flex-1 text-xs text-fd-muted-foreground">
                {post.description}
              </p>
              <div className="mt-3 text-[11px] text-fd-muted-foreground">
                {post.date}
                {post.readingTime ? ` | ${post.readingTime}` : ""}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold text-fd-foreground">14 MITRE ATT&CK Tactics</h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {MITRE_TACTICS.map((tactic) => (
            <Link
              key={tactic.slug}
              href={`/docs/mitre-attack/${tactic.slug}`}
              className="rounded-lg border border-fd-border bg-fd-card px-4 py-3 transition hover:border-fd-primary/50"
            >
              <div className="text-xs font-mono text-fd-muted-foreground">{tactic.id}</div>
              <div className="text-sm font-semibold text-fd-foreground">{tactic.name}</div>
              <div className="mt-1 line-clamp-2 text-xs text-fd-muted-foreground">{tactic.summary}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
