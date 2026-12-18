// Single tuning surface for the autoposting system. Change values here,
// not in generate.mjs/validate.mjs/slots.mjs.

// Model: env override > this default. Keep this the ONLY place a model id
// is hardcoded, per the plan — a budget decision later is a one-line change.
// Calls go through OpenRouter (see llm.mjs), so this is an OpenRouter model
// slug ("<provider>/<model>"), not a raw Anthropic model id. Confirmed live
// on openrouter.ai/anthropic/claude-sonnet-5 — $2/$10 per 1M input/output
// tokens, same as Anthropic's direct-API price for this model.
export const DEFAULT_MODEL = "anthropic/claude-sonnet-5"

export const CONFIG = {
  model: process.env.AUTOPOST_MODEL || DEFAULT_MODEL,
  maxTokens: 8000,
  // Higher temperature for the more "voice"-driven slots, lower for
  // procedural how-to content where consistency matters more than flair.
  temperature: { angle: 0.9, myth: 0.8, question: 0.7, howto: 0.5, free: 0.6, tool: 0.5, service: 0.4, daily: 0.4, news: 0.4 },
  retries: 3,
  retryDelaysMs: [2000, 8000, 30000],
}

// 12-slot rotation cycle. Index = count of already-generated posts (mod
// length) — see slots.mjs. No two "angle" slots are adjacent; opens on
// "howto" so the very first automated post (after any seed angles queued
// ahead of it) is low-risk and procedural. "free" (the "Безкоштовно"
// rubric) replaces one of the four "howto" slots, so it lands exactly once
// per 12-post cycle: 3 howto, 4 angle, 2 myth, 2 question, 1 free. It sits
// between "question" and "angle", so neither two "free" nor two "angle"
// slots ever run back to back.
export const SLOT_CYCLE = [
  "howto",
  "angle",
  "howto",
  "myth",
  "angle",
  "question",
  "free",
  "angle",
  "myth",
  "howto",
  "angle",
  "question",
]

// Marker written to frontmatter.generator for posts produced by this
// system. Bump the suffix (v2, v3, ...) if the pipeline changes shape in a
// way that should reset how rotation/dedup reasons about history.
export const GENERATOR_ID = "autopost-v1"
export const SEED_GENERATOR_ID = "autopost-seed-v1"

// Slots that run only on demand (--slot), never in SLOT_CYCLE. "tool" is the
// «Інструменти» rubric fed by the tg-radar button «✍️ Стаття» (radar-article.yml).
// Its posts carry RADAR_GENERATOR_ID so they never shift the weekly rotation.
// "news" is a short «Новини ШІ» post: new models and new AI capabilities.
// "service" reviews a free service/repository strictly from its README (no test claims).
// "daily" is the short «Інструменти на кожен день» card: one free program, facts strictly from
// its README, its own screenshot. Published without approval, one per repository (tool-source.mjs).
export const EXTRA_SLOTS = ["tool", "service", "daily", "news"]
// Per-slot limits, merged over VALIDATION by generate.mjs. Recipes and news are
// deliberately shorter than rotation articles: length was what made them watery.
export const SLOT_LIMITS = {
  tool: { bodyWordsMin: 350, bodyWordsMax: 1100, bodyWordsTarget: 700 },
  service: { bodyWordsMin: 300, bodyWordsMax: 950, bodyWordsTarget: 600 },
  daily: { bodyWordsMin: 90, bodyWordsMax: 260, bodyWordsTarget: 160, illustrationsMin: 1, illustrationsMax: 1, cyrillicRatioMin: 0.85 },
  news: { bodyWordsMin: 130, bodyWordsMax: 420, bodyWordsTarget: 260, illustrationsMin: 1, illustrationsMax: 1 },
}
export const RADAR_GENERATOR_ID = "radar-v1"
// Slot "tool" reviews AI products whose names are Latin by nature ("Claude Code CLI").
// These words, plus the words of the brief title, do not count toward LATIN_RUN there.
export const TOOL_LATIN_EXTRA = [
  "claude", "duet", "code", "chatgpt", "openai", "anthropic", "opus", "sonnet", "haiku", "fable",
  "gpt", "gemini", "cursor", "github", "deepseek", "openrouter", "mcp", "cli", "app", "pro", "max",
  "team", "business", "enterprise", "ios", "android", "mac", "macos", "windows", "linux", "obs", "studio", "releases", "chrome", "web", "agent", "agents",
]

// Closed tag vocabulary — the 17 values actually in use across
// content/blog/uk and content/cases/uk as of 2026-11 ("Безкоштовно"
// added for the free-tools rubric). A generated post
// with a tag outside this list fails validation (keeps the site's tag
// filter from silently growing one-off chips). Extend by editing this
// array, not by loosening the validator.
export const TAG_VOCABULARY = [
  "Про впровадження CRM",
  "Бізнес-процеси",
  "Аналітика",
  "Тендери",
  "Робота складу",
  "Робота з підрядниками",
  "Маркетплейси",
  "Маркетинг",
  "Лідогенерація",
  "Контроль за витратами по проекту",
  "Кейс",
  "Електронна комерція",
  "Інтернет магазин",
  "Документообіг",
  "HR",
  "AI",
  "Безкоштовно",
  "Інструменти",
  "Інструменти на кожен день",
  "Новини ШІ",
]

// Product/tool names allowed in Latin script inside otherwise-Ukrainian
// body text (see validate.mjs cyrillicRatio). Lowercase, matched
// case-insensitively.
export const LATIN_ALLOWLIST = new Set([
  "planfix", "n8n", "crm", "telegram", "google", "sheets", "slides", "drive",
  "excel", "power", "bi", "api", "ai", "saas", "kpi", "erp", "salesforce",
  "bitrix24", "amocrm", "notion", "zapier", "make", "prozorro", "meetlognet",
  "docker", "python", "sql", "crmcustoms", "http", "https", "www", "com",
  "ua", "seo", "cta", "url", "pdf", "csv", "json", "url", "ok",
])

export const VALIDATION = {
  titleMin: 25,
  titleMax: 90,
  excerptMin: 80,
  excerptMax: 200,
  bodyWordsMin: 700,
  bodyWordsMax: 1400,
  bodyWordsTarget: 1000,
  cyrillicRatioMin: 0.92,
  latinRunMax: 2, // >2 consecutive non-allowlisted Latin words fails
  russianCharPattern: /[ыъёэ]/gi,
  russianCharMaxHits: 2,
  titleJaccardMax: 0.55,
  illustrationsMin: 2,
  illustrationsMax: 3,
  coveredListSize: 40,
  wordsPerMinute: 220, // for computed readTime, not model-guessed
  allowedHtmlTags: new Set(["div", "p", "strong", "em", "br", "span", "ul", "ol", "li", "a", "h2", "h3"]),
  allowedHtmlClasses: new Set([
    "pullquote", "highlight-box", "warning", "warning-icon",
    "scale-grid", "scale-card", "scale-label",
  ]),
}

// Default CTA for auto-generated posts — points at the homepage
// (the /landing/* pages were removed until they are properly written).
export const DEFAULT_CTA = {
  ctaTitle: "Є питання по вашому випадку?",
  ctaText: "30 хвилин — і зрозумієте, що реально зробити у вашій компанії.",
  ctaLabel: "Записатись на аудит",
  ctaHref: "https://crmcustoms.com/uk",
}

export const PATHS = {
  contentBlogDir: "content/blog/uk",
  // slot "news" is written here and lives at /uk/news/<slug>
  contentNewsDir: "content/news/uk",
  contentCasesDir: "content/cases/uk",
  seedAnglesFile: "scripts/autopost/seed-angles.json",
  topicsFile: "scripts/autopost/topics.uk.json",
  brandFile: "scripts/autopost/brand.md",
  promptsDir: "scripts/autopost/prompts",
}
