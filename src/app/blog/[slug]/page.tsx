import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getMDXComponents } from "@/components/mdx-components";
import { blogSource } from "@/lib/source";
import { ArticleMeta } from "@/components/article-meta";

export default async function BlogPostPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const params = await props.params;
  const page = blogSource.getPage([params.slug]);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-12">
      <div className="mb-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-muted-foreground transition hover:text-fd-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>
      </div>

      <article>
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-fd-foreground sm:text-4xl">
            {page.data.title}
          </h1>
          {page.data.description && (
            <p className="mt-3 text-base leading-relaxed text-fd-muted-foreground">
              {page.data.description}
            </p>
          )}
        </header>

        <ArticleMeta
          os={page.data.os}
          tags={page.data.tags}
          category={page.data.category}
          date={page.data.date}
          readingTime={page.data.readingTime}
          author={page.data.author ?? "Uday"}
        />

        <div className="prose prose-fd max-w-none">
          <MDX components={getMDXComponents()} />
        </div>
      </article>

      <div className="mt-12 border-t border-fd-border pt-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse more investigations
        </Link>
      </div>
    </main>
  );
}

export async function generateStaticParams() {
  return blogSource.generateParams().map((p) => ({
    slug: Array.isArray(p.slug) ? p.slug[0] : p.slug,
  }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}) {
  const params = await props.params;
  const page = blogSource.getPage([params.slug]);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
