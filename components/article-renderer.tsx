import Comments from "@/components/blueprint/comments"
import Share from "@/components/blueprint/share"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeRaw from "rehype-raw"
import { unbounded, golosText } from "@/lib/fonts"
import { ArticleCodeBlock } from "@/components/article-code-block"
import "@/styles/article.css"
import "@/components/chrome/article.css"
import { mono } from "@/components/blueprint/font"
import { TocSpy } from "@/components/chrome/toc-spy"
import type { ReactNode } from "react"

const plain = (md: string) => md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`#>]/g, "").trim()
const slugify = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "")
const textOf = (n: ReactNode): string =>
  typeof n === "string" || typeof n === "number" ? String(n)
  : Array.isArray(n) ? n.map(textOf).join("")
  : n && typeof n === "object" && "props" in n ? textOf((n as { props: { children?: ReactNode } }).props.children)
  : ""

interface ArticleRendererProps {
  title: string
  date?: string
  excerpt?: string
  body: string
  tag?: string
  readTime?: string
  author?: string
  image?: string
  url?: string
  ctaTitle?: string
  ctaText?: string
  ctaLabel?: string
  ctaHref?: string
  /** "blueprint" = new technical-drawing layout (header band, TOC, numbered sections). */
  variant?: "default" | "blueprint"
  code?: string
}

export function ArticleRenderer({
  title,
  date,
  excerpt,
  body,
  tag,
  readTime,
  author = "CRMCUSTOMS",
  image,
  url,
  ctaTitle = "Є питання по вашому бізнесу?",
  ctaText = "30 хвилин — і зрозумієте, що реально зробити у вашому випадку.",
  ctaLabel = "Записатись на консультацію",
  ctaHref = "https://crmcustoms.com",
  variant = "blueprint",
  code = "BL",
}: ArticleRendererProps) {
  const meta = [author, readTime].filter(Boolean).join(" · ")

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerpt,
    datePublished: date || undefined,
    dateModified: date || undefined,
    image: image ? [image] : undefined,
    author: { "@type": "Organization", name: "CRMCUSTOMS", url: "https://crmcustoms.com" },
    publisher: { "@type": "Organization", name: "CRMCUSTOMS", url: "https://crmcustoms.com" },
    mainEntityOfPage: url ? { "@type": "WebPage", "@id": url } : undefined,
  }

  if (variant === "blueprint") {
    // The page header already shows the title: drop a leading "# title" line from the body.
    const md = body.replace(/^\s*#\s+[^\n]+\n/, "")
    const toc = Array.from(md.matchAll(/^##\s+(.+)$/gm)).map((m) => plain(m[1]))
    return (
      <section className={`article-page ab ${unbounded.variable} ${golosText.variable} ${mono.variable}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <TocSpy />
        <header className="ab-head">
          <div className="ab-head__in">
            <div className="ab-lbl ab-mono"><span>{code} · Стаття</span>{tag && <b>{tag}</b>}</div>
            <h1>{title}</h1>
            {excerpt && <p className="ab-sub">{excerpt}</p>}
            <div className="ab-spec ab-mono">
              {date && <div><small>Дата</small><b>{date}</b></div>}
              {readTime && <div><small>Читати</small><b>{readTime}</b></div>}
              <div><small>Автор</small><b>{author}</b></div>
              {toc.length > 0 && <div><small>Розділів</small><b>{String(toc.length).padStart(2, "0")}</b></div>}
            </div>
            <Share url={url} title={title} compact />
          </div>
        </header>
        <div className="ab-grid">
          <aside className="ab-side ab-mono">
            <div className="ab-side__in">
              {toc.length > 0 && (
                <nav className="ab-box" aria-label="Зміст статті">
                  <div className="ab-box__h"><span>Зміст</span><span>{toc.length}</span></div>
                  <div className="ab-toc">
                    {toc.map((t, i) => <a key={i} href={`#${slugify(t)}`}><i>{String(i + 1).padStart(2, "0")}</i>{t}</a>)}
                  </div>
                </nav>
              )}
              <div className="ab-mini">
                <small>Консультація · 30 хв</small>
                <p>{ctaText}</p>
                <a href={ctaHref}><span>{ctaLabel}</span><span>›</span></a>
              </div>
            </div>
          </aside>
          <div className="page">
            <div className="body">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  pre: ArticleCodeBlock,
                  h2: ({ children }) => <h2 id={slugify(plain(textOf(children)))}>{children}</h2>,
                }}
              >
                {md}
              </ReactMarkdown>
            </div>
            <div className="cta-block">
              <h3>{ctaTitle}</h3>
              <p>{ctaText}</p>
              <a href={ctaHref} className="cta-btn">{ctaLabel}</a>
            </div>
            <Share url={url} title={title} />
            <Comments url={url} />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className={`article-page ${unbounded.variable} ${golosText.variable}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="page">
        {tag && <span className="tag">{tag}</span>}
        <h1>{title}</h1>
        {meta && <p className="meta">{meta}</p>}
        {excerpt && <p className="subtitle">{excerpt}</p>}

        <div className="body">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={{ pre: ArticleCodeBlock }}
          >
            {body}
          </ReactMarkdown>
        </div>

        <div className="cta-block">
          <h3>{ctaTitle}</h3>
          <p>{ctaText}</p>
          <a href={ctaHref} className="cta-btn">
            {ctaLabel}
          </a>
        </div>
      </div>
    </section>
  )
}
