import { NextRequest } from "next/server"
import { getComment, moderate, verify } from "@/lib/comments-store"

export const dynamic = "force-dynamic"

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!))
const page = (body: string, status = 200) => new Response(
  `<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Модерація коментаря</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#F6F4F0;color:#141414;margin:0;padding:24px}main{max-width:560px;margin:auto;background:#fff;border:1.5px solid #141414;box-shadow:6px 6px 0 #141414;padding:20px}
blockquote{margin:12px 0;padding:10px 12px;background:#F6F4F0;border-left:4px solid #FFBE1F;white-space:pre-wrap}textarea{width:100%;box-sizing:border-box;min-height:90px;font:inherit;border:1.5px solid #141414;padding:8px}
button{font:inherit;font-weight:700;padding:10px 16px;border:1.5px solid #141414;background:#FFBE1F;cursor:pointer;margin-top:10px}button.del{background:#fff}small{color:#666}</style></head><body><main>${body}</main></body></html>`,
  { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } })

function params(sp: URLSearchParams) {
  const id = sp.get("id") || "", a = sp.get("a") === "delete" ? "delete" : "publish", s = sp.get("s") || ""
  return { id, a: a as "publish" | "delete", s }
}

// GET only shows a confirmation page: link previews and scanners must not change anything.
export async function GET(req: NextRequest) {
  const { id, a, s } = params(req.nextUrl.searchParams)
  if (!verify(id, a, s)) return page("<p>Посилання недійсне.</p>", 403)
  const c = await getComment(id)
  if (!c) return page("<p>Коментар не знайдено.</p>", 404)
  const state = { pending: "очікує", published: "опубліковано", deleted: "видалено" }[c.status]
  const q = `id=${encodeURIComponent(id)}&a=${a}&s=${encodeURIComponent(s)}`
  return page(`<h2>${a === "publish" ? "Опублікувати коментар?" : "Видалити коментар?"}</h2>
<p><small>/${esc(c.thread)} · статус: <b>${state}</b></small></p>
<p><b>${esc(c.name)}</b>${c.email ? ` <small>${esc(c.email)}</small>` : ""}</p><blockquote>${esc(c.text)}</blockquote>
<form method="post" action="/api/comments/moderate?${q}">
${a === "publish" ? `<label>Відповідь від CRMCUSTOMS (необов'язково)<br><textarea name="reply" maxlength="3000">${esc(c.reply || "")}</textarea></label><br><button>✅ Опублікувати</button>` : `<button class="del">🗑 Видалити</button>`}
</form><p><a href="https://crmcustoms.com/${esc(c.thread)}#comments">Відкрити статтю</a></p>`)
}

export async function POST(req: NextRequest) {
  const { id, a, s } = params(req.nextUrl.searchParams)
  if (!verify(id, a, s)) return page("<p>Посилання недійсне.</p>", 403)
  const fd = await req.formData().catch(() => null)
  const reply = fd ? String(fd.get("reply") || "") : ""
  try {
    const { result, comment } = await moderate(id, a, reply)
    const msg: Record<string, string> = {
      published: "✅ Опубліковано. На сайті з'явиться протягом хвилини.",
      updated: "✅ Уже було опубліковано — відповідь оновлено.",
      deleted: "🗑 Видалено.",
      already_deleted: "Цей коментар уже видалено.",
      not_found: "Коментар не знайдено.",
    }
    return page(`<h2>${msg[result] || result}</h2>${comment ? `<p><a href="https://crmcustoms.com/${esc(comment.thread)}#comments">Відкрити статтю</a></p>` : ""}`)
  } catch (e) {
    console.error("[comments] moderate failed", id, e)
    return page("<p>Помилка сховища. Спробуйте ще раз за хвилину.</p>", 500)
  }
}
