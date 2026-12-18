// Owner's rule (2026-12-18): a news post goes live only if a business owner can
// do something with it himself. Runs before the article is written.

import { chat, parseJson } from "./recipe-run.mjs"

const SYSTEM = `Ти редактор новин для власників малого бізнесу в Україні (5-100 людей, без програмістів у штаті).
Виріши, чи варта новина публікації. Варта, лише якщо власник або його менеджер САМ, без програміста й без API, може щось із неї зробити протягом тижня: відкрити сервіс чи застосунок, увімкнути функцію, змінити тариф, перестати платити за щось.
НЕ варта: модель доступна лише через API або для програмістів; рейтинг чи тест без нової можливості; «знайте, що це є»; «попросіть підрядника перевірити».
Суди тільки за джерелом. Якщо з нього не видно, де власник цим скористається, — не варта.
Поверни лише JSON: {"publish":true або false,"action":"що саме власник зробить сам: де і з яким результатом; порожньо, якщо не варта","reason":"одне коротке речення українською, чому варта чи ні"}`

export async function newsGate(brief) {
  const { text } = await chat(
    [
      { role: "system", content: SYSTEM },
      { role: "user", content: `Назва: ${brief.title}\nТекст джерела:\n<<<\n${String(brief.text || "").slice(0, 6000)}\n>>>` },
    ],
    { json: true, temperature: 0 },
  )
  const r = parseJson(text)
  const action = String(r.action || "").trim()
  return { publish: r.publish === true && action.length > 15, action, reason: String(r.reason || "").trim() }
}
