import type { Metadata } from "next"
import { i18n } from "@/lib/i18n-config"
import { getAllContent, getContentBySlug } from "@/lib/content"
import { notFound } from "next/navigation"
import BlueprintHome from "@/components/blueprint/home"
import HeroSection from "@/components/landing/hero-section"
import LogosCarousel from "@/components/landing/logos-carousel"
import { getDictionary } from "@/lib/dictionaries"



export const metadata: Metadata = { alternates: { canonical: 'https://crmcustoms.com' } }

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  // Получаем параметр языка безопасно с await
  const resolvedParams = await params;
  const lang = resolvedParams?.lang || '';

  // Проверяем, поддерживается ли язык — иначе /<любой-текст> рендерит дубликат главной
  // страницы (см. wiki/sitemain.md SEO раздел, найдено через Google Search Console)
  if (!i18n.locales.includes(lang)) {
    notFound();
  }
  const safeLocale = lang;
  

  // Получаем последние 3 кейса для отображения в hero-section
  let recentCases: Array<{
    title: string
    slug: string
    tags: string[]
    date: string
  }> = [];
  try {
    const sortedCases = getAllContent("cases", safeLocale).sort(
      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime(),
    );
    recentCases = sortedCases.slice(0, 3).map((entry) => ({
      title: entry.title,
      slug: entry.slug,
      tags: entry.tags || [],
      date: entry.date,
    }));

    // Заміняємо другий кейс на MeetLogNet (за проханням власника)
    const meetlognet = getContentBySlug("cases", safeLocale, "meetlognet-ai-protokol-zustrichey");
    if (meetlognet && recentCases.length >= 2) {
      recentCases[1] = {
        title: meetlognet.title,
        slug: meetlognet.slug,
        tags: meetlognet.tags || [],
        date: meetlognet.date,
      };
    }

    // Третій кейс — Planfix для відеостудії (за проханням власника)
    const videostudio = getContentBySlug("cases", safeLocale, "planfix-dlya-videoprodakshn-studii");
    if (videostudio && recentCases.length >= 3) {
      recentCases[2] = {
        title: videostudio.title,
        slug: videostudio.slug,
        tags: videostudio.tags || [],
        date: videostudio.date,
      };
    }
  } catch (error) {
    console.error("Ошибка при получении кейсов для hero-section:", error);
  }

  const dict = await getDictionary(safeLocale);
  return (
    <BlueprintHome
      lang={safeLocale}
      hero={<HeroSection dict={dict.landing.hero} commonDict={dict.common} lang={safeLocale} recentCases={recentCases} />}
      logos={<LogosCarousel />}
    />
  )
}

// Включаем SSG с редким обновлением - страница будет обновляться раз в день
export const revalidate = 86400; // 24 часа

// Статическая генерация путей для всех поддерживаемых языков
export async function generateStaticParams() {
  return i18n.locales.map((lang) => ({
    lang,
  }));
}
