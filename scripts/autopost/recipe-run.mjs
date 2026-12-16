// Slot "tool" is a recipe, and a recipe needs a real result. Before the article
// is written, this module (1) asks the model to turn the radar brief into one
// business task with a prompt and made-up sample data, (2) actually runs that
// prompt on the sample, and returns both. The article may quote only this run.

import { CONFIG } from "./config.mjs"
import { OpenRouterError } from "./llm.mjs"

async function chat(messages, { maxTokens = 3000, temperature = 0.4, json = false } = {}) {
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

export async function runRecipe(brief) {
  const plan = await chat(
    [
      { role: "system", content: PLAN_SYSTEM },
      { role: "user", content: `Назва: ${brief.title}\nІдея рецепта: ${brief.angle || "запропонуй сам"}\nТекст джерела:\n<<<\n${String(brief.text || "").slice(0, 5000)}\n>>>` },
    ],
    { json: true },
  )
  const raw = plan.text
  const recipe = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1))
  for (const k of ["task", "prompt", "sample"]) {
    if (typeof recipe[k] !== "string" || recipe[k].trim().length < 20) throw new OpenRouterError(`recipe run: bad "${k}"`)
  }
  const result = await chat([{ role: "user", content: `${recipe.prompt}\n\nДані:\n${recipe.sample}` }], { temperature: 0.2 })
  return { ...recipe, output: result.text, model: result.model }
}

export function recipeBlock(run) {
  return [
    "",
    "СПРАВЖНІЙ ПРОГІН (виконано щойно; це єдиний досвід, на який можна посилатись):",
    `Справа: ${run.task}`,
    `Модель: ${run.model}`,
    "Запит (навести дослівно):",
    "<<<", run.prompt, ">>>",
    "Дані для прикладу (вигадані):",
    "<<<", run.sample, ">>>",
    "Відповідь ШІ, як є:",
    "<<<", run.output.slice(0, 5000), ">>>",
    run.trap ? `Навмисна пастка в даних: ${run.trap}. Перевір, чи впорався ШІ, і чесно скажи про це.` : "",
  ].join("\n")
}
