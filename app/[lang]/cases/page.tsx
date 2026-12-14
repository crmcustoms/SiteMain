import { Metadata } from "next"
import { getDictionary } from "@/lib/dictionaries"
import { getAllContent, ogImageUrl } from "@/lib/content"
import TypedStaticCases, { CasePost } from "@/components/landing/typed-static-cases"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { i18n } from "@/lib/i18n-config"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const safeLocale = i18n.locales.includes(lang) ? lang : i18n.defaultLocale
  const dict = await getDictionary(safeLocale).catch(() => ({} as any))
  const cases = getAllContent("cases", safeLocale)
  const description = dict?.cases?.description || cases[0]?.excerpt || "Кейси автоматизації бізнесу"

  return {
    title: dict?.cases?.title || "Кейси",
    description,
    alternates: { canonical: `https://crmcustoms.com/${safeLocale}/cases` },
    openGraph: {
      title: dict?.cases?.title || "Кейси",
      description,
      type: "website",
      locale: safeLocale,
      images: cases[0]?.image ? [{ url: cases[0].image }] : undefined,
    },
  }
}

export default async function CasesPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const safeLocale = i18n.locales.includes(lang) ? lang : i18n.defaultLocale
  const posts: CasePost[] = getAllContent("cases", safeLocale)
    .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
    .map((entry) => ({
      id: entry.slug,
      title: entry.title,
      slug: entry.slug,
      excerpt: entry.excerpt,
      date: entry.date,
      image: entry.image || ogImageUrl(entry.title, entry.tag),
      tags: entry.tags || [],
      services: [] as string[],
      categories: entry.tag ? [entry.tag] : [],
      likes: 0,
      comments: 0,
    }))

  return (
    <>
      <Breadcrumbs items={[{ label: "Кейси" }]} lang={safeLocale} />
      <TypedStaticCases casesData={posts} lang={safeLocale} pageType="cases" />
    </>
  )
}
