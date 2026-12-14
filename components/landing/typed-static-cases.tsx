"use client"

import Link from "next/link"
import { ReactNode, useState, useEffect } from "react"
import { mono } from "@/components/blueprint/font"
import "@/components/chrome/list.css"

// Интерфейс для типизации поста
export interface CasePost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  date: string;
  image: string;
  tags: string[];
  services: string[];
  categories: string[];
  likes: number;
  comments: number;
}

interface StaticCasesProps {
  casesData: CasePost[];
  lang: string;
  pageType?: 'cases' | 'blog' | 'news'; // Новый параметр для определения типа страницы
}

export default function TypedStaticCases({ casesData = [], lang = 'ua', pageType = 'cases' }: StaticCasesProps): ReactNode {
  // Проверяем, что casesData является массивом
  const validCasesData = Array.isArray(casesData) ? casesData : [];
  
  // Состояния для фильтрации
  const [filteredPosts, setFilteredPosts] = useState<CasePost[]>(validCasesData);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  // Состояние для отслеживания ошибок загрузки изображений
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  
  // Безопасное извлечение тегов, сервисов и категорий
  const tags = Array.from(
    new Set(
      validCasesData.flatMap((post) => {
        if (!post || !post.tags) return [];
        return Array.isArray(post.tags) ? post.tags : [];
      })
    )
  );
  
  const services = Array.from(
    new Set(
      validCasesData.flatMap((post) => {
        if (!post || !post.services) return [];
        return Array.isArray(post.services) ? post.services : [];
      })
    )
  );

  // Извлекаем уникальные категории
  const categories = Array.from(
    new Set(
      validCasesData.flatMap((post) => {
        if (!post || !post.categories) return [];
        return Array.isArray(post.categories) ? post.categories : [];
      })
    )
  );

  // Обработчик поиска и фильтрации
  useEffect(() => {
    // Применяем фильтры
    let filtered = validCasesData;
    
    // Поиск по заголовку и описанию
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(post => 
        post.title.toLowerCase().includes(query) || 
        post.excerpt.toLowerCase().includes(query)
      );
    }
    
    // Фильтр по тегу
    if (selectedTag) {
      filtered = filtered.filter(post => 
        post.tags.includes(selectedTag)
      );
    }
    
    // Фильтр по сервису (только для кейсов)
    if (selectedService && pageType === 'cases') {
      filtered = filtered.filter(post => 
        post.services.includes(selectedService)
      );
    }

    // Фильтр по категории
    if (selectedCategory) {
      filtered = filtered.filter(post => 
        post.categories.includes(selectedCategory)
      );
    }
    
    setFilteredPosts(filtered);
  }, [validCasesData, searchQuery, selectedTag, selectedService, selectedCategory, pageType]);

  // Функция для безопасного преобразования URL изображений
  const getImageUrl = (url: string) => {
    if (!url || url === '' || url === 'null' || url === 'undefined') {
      return '/placeholder.jpg';
    }
    
    try {
      // Проверяем, является ли URL абсолютным
      const isAbsoluteUrl = url.startsWith('http://') || url.startsWith('https://');
      
      // Если URL относительный, добавляем базовый URL
      if (!isAbsoluteUrl && !url.startsWith('/')) {
        return `/${url}`;
    }
    
      // Просто возвращаем исходный URL, не пытаясь его преобразовать
      // Это позволит Next.js Image компоненту самостоятельно обработать URL
    return url;
    } catch (error) {
      console.error('Cases: Ошибка при обработке URL изображения:', error);
      return '/placeholder.jpg';
    }
  };

  // Обработчик сброса фильтров
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedTag(null);
    setSelectedService(null);
    setSelectedCategory(null);
  };

  // Определяем заголовки и тексты в зависимости от типа страницы
  const getPageTexts = () => {
    if (pageType === 'blog') {
      return {
        title: "Блог про автоматизацію бізнесу",
        description: "Корисні статті, поради та приклади автоматизації бізнес-процесів.",
        searchPlaceholder: "Пошук статей...",
        linkPrefix: "blog"
      };
    }
    if (pageType === 'news') {
      return {
        title: "Новини",
        description: "Оновлення Planfix та новини CRMCUSTOMS.",
        searchPlaceholder: "Пошук новин...",
        linkPrefix: "news"
      };
    }
    return {
      title: "Кейси автоматизації бізнесу",
      description: "Реальні приклади впровадження CRM та автоматизації бізнес-процесів.",
      searchPlaceholder: "Пошук кейсів...",
      linkPrefix: "cases"
    };
  };

  const pageTexts = getPageTexts();
  const itemNounCap = pageType === 'blog' ? 'Статті' : pageType === 'news' ? 'Новини' : 'Кейси';
  const code = pageType === 'blog' ? 'BL' : pageType === 'news' ? 'NW' : 'CS';
  const section = pageType === 'blog' ? 'Журнал статей' : pageType === 'news' ? 'Стрічка новин' : 'Журнал проєктів';
  const [allTags, setAllTags] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const TAGS_SHOWN = 14;
  const shownTags = allTags ? tags : tags.slice(0, TAGS_SHOWN);
  const total = validCasesData.length;
  const latest = validCasesData[0]?.date;
  const hasFilter = !!(selectedTag || selectedService || selectedCategory || searchQuery);

  const chipRow = (label: string, items: string[], sel: string | null, set: (v: string | null) => void, extra?: ReactNode) => (
    <div className="ls-fgroup">
      <span className="ls-lbl">{label}</span>
      <div className="ls-chips">
        {items.map((it) => (
          <button key={it} type="button" className={`ls-chip${sel === it ? " on" : ""}`} aria-pressed={sel === it} onClick={() => set(sel === it ? null : it)}>{it}</button>
        ))}
        {extra}
      </div>
    </div>
  );

  return (
    <section id={pageType} className={`ls ${mono.variable}`}>
      <div className="ls-head">
        <div className="ls-head__l">
          <span className="big" aria-hidden="true">{String(total).padStart(2, "0")}</span>
          <div className="ls-lbl">{code} · {section}</div>
          <h1>{pageTexts.title}</h1>
          <p>{pageTexts.description}</p>
          <div className="bar"><i /><i /></div>
          <div className="ls-stats">
            <div><b>{total}</b><small>{itemNounCap.toLowerCase()}</small></div>
            <div><b>{tags.length}</b><small>тегів</small></div>
            {latest && <div><b style={{ fontSize: 15, lineHeight: 1.45 }}>{latest}</b><small>останнє</small></div>}
          </div>
        </div>
        <div className="ls-head__r">
          <div className="ls-hdr2 ls-lbl"><span>Пошук і фільтри</span><span>{code}-FILTER</span></div>
          <form className="ls-search" role="search" onSubmit={(e) => e.preventDefault()}>
            <span aria-hidden="true">⌕</span>
            <input
              type="text"
              placeholder={pageTexts.searchPlaceholder}
              aria-label={pageTexts.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && <button type="button" onClick={() => setSearchQuery("")}>ОЧИСТИТИ ✕</button>}
          </form>
          <button type="button" className="ls-ftoggle" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
            <span>Фільтри{(selectedTag || selectedCategory || selectedService) ? " · активні" : ""}</span><span>{filtersOpen ? "▴" : "▾"}</span>
          </button>
          <div className={`ls-filters${filtersOpen ? " open" : ""}`}>
          {categories.length > 1 && chipRow("Категорії", categories, selectedCategory, setSelectedCategory)}
          {pageType === 'cases' && services.length > 0 && chipRow("Сервіси", services, selectedService, setSelectedService)}
          {tags.length > 0 && chipRow("Теги", shownTags, selectedTag, setSelectedTag,
            tags.length > TAGS_SHOWN && (
              <button type="button" className="ls-chip more" onClick={() => setAllTags(!allTags)}>
                {allTags ? "Згорнути ↑" : `+ ще ${tags.length - TAGS_SHOWN}`}
              </button>
            )
          )}
          </div>
          {hasFilter && <button type="button" className="ls-reset" onClick={resetFilters}>Скинути фільтри ✕</button>}
        </div>
      </div>

      <div className="ls-body">
        <div className="ls-meta ls-lbl">
          <span>{hasFilter ? `Знайдено: ${filteredPosts.length} з ${total}` : `Усі ${itemNounCap.toLowerCase()} · ${total}`}</span>
          <span>Нові зверху ↓</span>
        </div>
        {filteredPosts.length === 0 ? (
          <div className="ls-empty">
            <h3>{itemNounCap} не знайдені</h3>
            <p>Спробуйте змінити параметри пошуку або скинути фільтри.</p>
            <button type="button" onClick={resetFilters}>Скинути фільтри</button>
          </div>
        ) : (
          <div className="ls-grid">
            {filteredPosts.map((post) => {
              const n = total - validCasesData.indexOf(post);
              return (
                <Link key={post.id} href={`/${lang}/${pageTexts.linkPrefix}/${post.slug}`} className="ls-card">
                  <span className="cr a" /><span className="cr b" />
                  <div className="ls-card__h">
                    <span>{code}-{String(n).padStart(3, "0")}</span>
                    <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      {post.categories.slice(0, 1).map((c) => <span key={c} className="cat">{c}</span>)}
                      {post.date && <span>{post.date}</span>}
                    </span>
                  </div>
                  <div className="ls-card__img">
                    {imageErrors[post.id] ? (
                      <div className="ph">Зображення недоступне</div>
                    ) : (
                      /* Plain img: /api/og covers have the title baked in and must not be cropped or
                         re-cached by an optimizer (see git history of this file). */
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getImageUrl(post.image)}
                        alt={post.title}
                        loading="lazy"
                        onError={() => setImageErrors((prev) => ({ ...prev, [post.id]: true }))}
                      />
                    )}
                  </div>
                  <div className="ls-card__b">
                    {/* Title is baked into the generated cover image above; kept here for SEO/screen readers only */}
                    <h2 className="sr-only">{post.title}</h2>
                    <p>{post.excerpt}</p>
                    {post.tags.length > 0 && (
                      <div className="ls-tags">
                        {post.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}
                        {post.tags.length > 3 && <span>+{post.tags.length - 3}</span>}
                      </div>
                    )}
                  </div>
                  <div className="ls-go"><span>Читати далі</span><em>→</em></div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
