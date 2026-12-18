// Slot "tool" is a recipe, and a recipe needs a real result. Before the article
// is written, this module (1) asks the model to turn the radar brief into one
// business task with a prompt and made-up sample data, (2) actually runs that
// prompt on the sample, (3) has the answer checked, repairs the prompt and runs
// it again (up to MAX_FIXES times). The reader gets the repaired prompt. The
// article may quote only these runs.

import { CONFIG } from "./config.mjs"
import { OpenRouterError } from "./llm.mjs"

export async function chat(messages, { maxTokens = 8000, temperature = 0.4, json = false } = {}) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(180000),
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "http-referer": "https://crmcustoms.com",
      "x-title": "CRMCUSTOMS autopost",
    },
    body: JSON.stringify({
      model: CONFIG.model,
      max_tokens: maxTokens,
      temperature,
      messages,
      ...(json ? { response_format: { type: "json_object" } } : {}),
    }),
  })
  if (!res.ok) throw new OpenRouterError(`OpenRouter API ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const data = await res.json()
  const choice = data.choices?.[0]
  if (data.error || !choice?.message?.content) throw new OpenRouterError(`recipe run: ${JSON.stringify(data.error || "empty answer")}`)
  if (choice.finish_reason === "length") throw new OpenRouterError("recipe run: answer truncated")
  return { text: choice.message.content, model: data.model || CONFIG.model }
}

const PLAN_SYSTEM = `Ти придумуєш рецепт для власника малого бізнесу в Україні (5-100 людей, продажі, CRM, менеджери).
Рецепт — одна робоча справа, яку він зробить сам за 15-30 хвилин у звичайному чаті ШІ: скопіює запит, вставить свої дані, отримає результат.
Справа має бути щоденним болем: забуті клієнти, переписка, дзвінки, рахунки, залишки, звіти, відгуки, інструкції для нового менеджера.
Справа випливає з джерела. Якщо інструмент із джерела не працює в звичайному чаті, візьми ту саму бізнес-задачу, яку можна виконати текстовим запитом.
Поверни лише JSON:
{"task":"справа одним реченням словами власника",
"prompt":"запит грамотною українською, 60-120 слів, КОЖНЕ правило з нового рядка (\\n) і з номером: що дано; що зробити; у якій таблиці чи списку відповідь (назви колонок); що робити, коли даних бракує. Перечитай його: жодного обірваного чи незрозумілого речення. Попроси коротку відповідь без вступу й висновків",
"sample":"вигадані, але правдоподібні дані для прикладу: 8-15 рядків, з неохайністю як у житті (різні формати дат, суржик, пропуски). Імена без прізвищ, без телефонів",
"trap":"що в даних навмисно складне і де ШІ може помилитись"}`

const MAX_FIXES = 2

const REVIEW_SYSTEM = `Ти прискіпливо перевіряєш відповідь ШІ на робочий запит власника бізнесу. Звір КОЖЕН рядок даних з відповіддю.
Шукай те, що зашкодить у роботі: пропущений клієнт чи факт, вигадане, неправильна дата або статус, один клієнт кількома рядками, суперечливі рядки, зайвий текст. Стиль і дрібниці не рахуй.
Якщо суттєвих помилок немає — ok: true.
Якщо є — виправ ЗАПИТ, а не відповідь. Виправлення має бути загальним правилом, яке спрацює на чужих даних: без імен, дат і фактів із прикладу. Збережи решту правил, нумерацію, кожне правило з нового рядка, до 150 слів, грамотна українська. Якщо нове правило суперечить старому — перепиши старе.
Поверни лише JSON:
{"ok":true або false,
"flaw":"найважливіша помилка одним-двома реченнями, з прикладом із даних; порожньо, якщо ok",
"fix":"яке правило додано чи змінено, дослівно з нового запиту; порожньо, якщо ok",
"prompt":"повний виправлений запит; порожньо, якщо ok"}`

export function parseJson(raw) {
  try {
    return JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1))
  } catch (e) {
    throw new OpenRouterError(`recipe run: bad JSON (${e.message})`)
  }
}

const execute = (prompt, sample) =>
  chat([{ role: "user", content: `${prompt}\n\nДані:\n${sample}` }], { temperature: 0.2 })

async function review(run) {
  const { text } = await chat(
    [
      { role: "system", content: REVIEW_SYSTEM },
      { role: "user", content: `Справа: ${run.task}\n\nЗапит:\n<<<\n${run.prompt}\n>>>\n\nДані:\n<<<\n${run.sample}\n>>>\n\nВідповідь ШІ:\n<<<\n${run.output}\n>>>\n\nНавмисна складність у даних: ${run.trap || "не вказана"}` },
    ],
    { json: true, temperature: 0.1 },
  )
  const r = parseJson(text)
  if (r.ok === true) return { ok: true }
  if (![r.flaw, r.fix, r.prompt].every((x) => typeof x === "string" && x.trim())) throw new OpenRouterError("recipe run: bad review")
  return r
}

// recipe: { task, prompt, sample, trap }. Runs the prompt, has the answer reviewed
// and repairs the prompt until it passes or MAX_FIXES is reached.
export async function runAndRepair(recipe) {
  const first = await execute(recipe.prompt, recipe.sample)
  const run = { ...recipe, output: first.text, model: first.model, fixes: [], remaining: "" }
  for (;;) {
    const r = await review(run)
    if (r.ok) break
    if (run.fixes.length === MAX_FIXES) {
      run.remaining = r.flaw
      break
    }
    run.fixes.push({ flaw: r.flaw, fix: r.fix })
    run.prompt = r.prompt
    run.output = (await execute(run.prompt, run.sample)).text
  }
  return run
}

export async function runRecipe(brief) {
  const plan = await chat(
    [
      { role: "system", content: PLAN_SYSTEM },
      { role: "user", content: `Назва: ${brief.title}\nІдея рецепта: ${brief.angle || "запропонуй сам"}\nТекст джерела:\n<<<\n${String(brief.text || "").slice(0, 5000)}\n>>>` },
    ],
    { json: true },
  )
  const recipe = parseJson(plan.text)
  for (const k of ["task", "prompt", "sample"]) {
    if (typeof recipe[k] !== "string" || recipe[k].trim().length < 20) throw new OpenRouterError(`recipe run: bad "${k}"`)
  }
  return runAndRepair(recipe)
}

export function recipeBlock(run) {
  return [
    "",
    "СПРАВЖНІЙ ПРОГІН (виконано щойно; це єдиний досвід, на який можна посилатись):",
    `Справа: ${run.task}`,
    `Модель: ${run.model}`,
    "Остаточний запит (навести дослівно):",
    "<<<", run.prompt, ">>>",
    "Дані для прикладу (вигадані):",
    "<<<", run.sample, ">>>",
    "Відповідь ШІ на остаточний запит, як є:",
    "<<<", run.output.slice(0, 5000), ">>>",
    run.trap ? `Навмисна пастка в даних: ${run.trap}.` : "",
    ...run.fixes.map((f, i) => `Спроба ${i + 1} дала помилку: ${f.flaw}\nПравило, яке тоді змінили в запиті: ${f.fix}`),
    run.fixes.length ? `Запит перезапускали, разів: ${run.fixes.length}.` : "Перша ж відповідь пройшла перевірку, запит не змінювали.",
    run.remaining ? `Після виправлень ЗАЛИШИЛОСЬ: ${run.remaining}. Скажи про це прямо.` : "Остання відповідь пройшла перевірку.",
  ].join("\n")
}
