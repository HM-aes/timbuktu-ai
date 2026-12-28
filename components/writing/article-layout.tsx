import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import Section from "@/components/layout/section";
import { ARTICLES, ARTICLE_PATH, formatArticleDate, type Article } from "@/lib/writing";
import { WRITING_URL } from "@/lib/site";

export default function ArticleLayout({ article }: { article: Article }) {
  const idx = ARTICLES.findIndex((item) => item.slug === article.slug);
  const nextArticle = ARTICLES[(idx + 1) % ARTICLES.length];

  return (
    <Section className="tone-base border-t-0">
      <article className="gutter mx-auto max-w-[46rem] pb-[var(--space-section-y)] pt-[var(--space-hero-pt)] lg:pb-[var(--space-section-y-lg)] lg:pt-[var(--space-hero-pt-lg)]">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link
            href={WRITING_URL}
            className="nav-link inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <ArrowLeft size={15} aria-hidden />
            All notes
          </Link>
          <span className="text-muted-foreground/50">·</span>
          <Link
            href="/#second-brain"
            className="nav-link text-muted-foreground hover:text-foreground"
          >
            Command Center
          </Link>
        </div>

        <header className="mt-8 border-b border-[var(--line)] pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <span>{formatArticleDate(article.published)}</span>
            <span>·</span>
            <span>{article.readMinutes} min read</span>
            <div className="flex flex-wrap gap-1.5">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-[var(--line)] px-2 py-0.5 text-[10px] text-foreground/80"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <h1 className="title mt-4 text-balance text-foreground">{article.title}</h1>
          <p className="lede mt-4 max-w-[60ch] text-muted-foreground">{article.dek}</p>
        </header>

        <div className="mt-10 space-y-10">
          <p className="text-[1.0625rem] leading-relaxed text-foreground/95">
            {article.intro}
          </p>

          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-xl font-medium tracking-[-0.015em] text-foreground sm:text-2xl">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-[1rem] leading-[1.72] text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="space-y-3 pt-1">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-3 text-[0.97rem] leading-relaxed text-foreground/90"
                    >
                      <span
                        aria-hidden
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[var(--signal)]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.code ? (
                <figure className="overflow-hidden rounded-xl border border-border bg-card">
                  <figcaption className="border-b border-border px-4 py-2 font-mono text-[11px] text-muted-foreground">
                    {section.code.label}
                  </figcaption>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">
                    <code>{section.code.content}</code>
                  </pre>
                </figure>
              ) : null}
            </section>
          ))}

          <aside
            className="rounded-2xl border border-border bg-card/80 p-6"
            aria-label="Key takeaway"
          >
            <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--verify)]">
              <ShieldCheck className="size-4" />
              <span>Key engineering takeaway</span>
            </div>
            <p className="mt-2.5 text-[1rem] leading-relaxed text-foreground">
              {article.takeaway}
            </p>
          </aside>
        </div>

        <footer className="mt-12 border-t border-[var(--line)] pt-8">
          <Link
            href={ARTICLE_PATH(nextArticle.slug)}
            className="group flex items-center justify-between gap-4 rounded-xl border border-border bg-card/60 p-5 transition-colors hover:bg-muted/40"
          >
            <div>
              <p className="font-mono text-[11px] text-muted-foreground">Next note</p>
              <p className="mt-1 text-base font-medium text-foreground">
                {nextArticle.title}
              </p>
            </div>
            <ArrowRight
              size={18}
              className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground"
            />
          </Link>
        </footer>
      </article>
    </Section>
  );
}
