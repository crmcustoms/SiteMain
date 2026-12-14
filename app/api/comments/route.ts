import { NextRequest, NextResponse } from "next/server"
import { addPending, listPublished, notifyOwner, THREAD_RE } from "@/lib/comments-store"
import { isBotSubmission } from "@/lib/bot-trap-check"

export const dynamic = "force-dynamic"

const ORIGIN = "https://crmcustoms.com"
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now(), hour = 3600_000
  const list = (hits.get(ip) || []).filter(t => now - t < hour)
  if (list.length >= 3) return true
  list.push(now); hits.set(ip, list)
  if (hits.size > 5000) hits.clear()
  return false
}

export async function GET(req: NextRequest) {
  const thread = req.nextUrl.searchParams.get("t") || ""
  try {
    const comments = await listPublished(thread)
    return NextResponse.json({ comments }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } })
  } catch (e) {
    console.error("[comments] list failed", e)
    return NextResponse.json({ comments: [] })
  }
}

export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null)
  if (!fd) return NextResponse.json({ ok: false, message: "Помилка запиту." }, { status: 400 })
  const thank = { ok: true, message: "Дякуємо! Коментар з'явиться після перевірки." }
  if (isBotSubmission(fd).bot) { console.warn("[comments] bot dropped"); return NextResponse.json(thank) }

  const thread = String(fd.get("thread") || "")
  const name = String(fd.get("name") || "").trim().replace(/\s+/g, " ")
  const email = String(fd.get("email") || "").trim()
  const text = String(fd.get("text") || "").trim()
  if (!THREAD_RE.test(thread)) return NextResponse.json({ ok: false, message: "Невідома сторінка." }, { status: 400 })
  if (name.length < 2 || name.length > 60) return NextResponse.json({ ok: false, message: "Вкажіть ім'я (2–60 символів)." }, { status: 400 })
  if (text.length < 3 || text.length > 2000) return NextResponse.json({ ok: false, message: "Коментар має бути від 3 до 2000 символів." }, { status: 400 })
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return NextResponse.json({ ok: false, message: "Перевірте пошту або залиште поле порожнім." }, { status: 400 })

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown"
  if (limited(ip)) return NextResponse.json({ ok: false, message: "Забагато коментарів. Спробуйте за годину." }, { status: 429 })

  try {
    const c = await addPending({ thread, name, email: email || undefined, text })
    // Saved first: if Telegram fails, the comment is not lost and can be found in storage.
    await notifyOwner(c, ORIGIN).catch(e => console.error("[comments] notify failed", c.id, e))
    return NextResponse.json(thank)
  } catch (e) {
    console.error("[comments] save failed", e)
    return NextResponse.json({ ok: false, message: "Не вдалося зберегти. Спробуйте пізніше." }, { status: 500 })
  }
}
