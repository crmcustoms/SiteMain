import "server-only"
import { createHmac, randomUUID, timingSafeEqual } from "crypto"

/**
 * Article comments with pre-moderation.
 * Storage: Supabase Storage bucket `site-comments` (private, service key only), the same approach as lib/chat-store.ts.
 *   pending/<id>.json  — every submitted comment, with its status (pending | published | deleted)
 *   pub/<thread>.json  — the published list for one article (thread = "uk__blog__slug")
 * Moderation: n8n workflow "SiteMain: новий коментар → Telegram" sends the owner a message with
 * signed links to /api/comments/moderate. The signature is an HMAC of WEBHOOK_SECRET.
 */

export type PublicComment = { id: string; name: string; text: string; ts: number; reply?: string }
export type StoredComment = PublicComment & { thread: string; email?: string; status: "pending" | "published" | "deleted" }

const BUCKET = "site-comments"
export const THREAD_RE = /^[a-z]{2}\/(blog|cases|news)\/[a-z0-9-]{1,160}$/

function base() { return process.env.SUPABASE_URL || "http://supabasekong-uuqpzylk6tuwfgn9kav3b437.65.109.8.78.sslip.io" }
function key() { const k = process.env.SUPABASE_SERVICE_ROLE_KEY; if (!k) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set"); return k }
const headers = () => ({ apikey: key(), Authorization: `Bearer ${key()}` })
const file = (thread: string) => `pub/${thread.replace(/\//g, "__")}.json`

async function readJson<T>(path: string): Promise<T | null> {
  const res = await fetch(`${base()}/storage/v1/object/${BUCKET}/${path}`, { headers: headers(), cache: "no-store" })
  if (res.status === 400 || res.status === 404) return null
  if (!res.ok) throw new Error(`comments read ${res.status}`)
  return (await res.json()) as T
}

async function ensureBucket() {
  const res = await fetch(`${base()}/storage/v1/bucket`, {
    method: "POST", headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }),
  })
  if (!res.ok && res.status !== 409 && res.status !== 400) throw new Error(`comments bucket ${res.status}`)
}

async function writeJson(path: string, data: unknown, retry = true): Promise<void> {
  const res = await fetch(`${base()}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST", headers: { ...headers(), "Content-Type": "application/json", "x-upsert": "true" },
    body: JSON.stringify(data),
  })
  if (res.ok) return
  const body = await res.text().catch(() => "")
  if (retry && /bucket not found/i.test(body)) { await ensureBucket(); return writeJson(path, data, false) }
  throw new Error(`comments write ${res.status} ${body.slice(0, 200)}`)
}

export async function listPublished(thread: string): Promise<PublicComment[]> {
  if (!THREAD_RE.test(thread)) return []
  return (await readJson<PublicComment[]>(file(thread))) || []
}

export async function addPending(input: { thread: string; name: string; email?: string; text: string }): Promise<StoredComment> {
  const c: StoredComment = { id: randomUUID(), ts: Date.now(), status: "pending", ...input }
  await writeJson(`pending/${c.id}.json`, c)
  return c
}

export async function getComment(id: string): Promise<StoredComment | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null
  return readJson<StoredComment>(`pending/${id}.json`)
}

/** Idempotent: publishing twice or deleting twice changes nothing the second time. */
export async function moderate(id: string, action: "publish" | "delete", reply?: string): Promise<{ result: string; comment?: StoredComment }> {
  const c = await getComment(id)
  if (!c) return { result: "not_found" }
  const list = (await readJson<PublicComment[]>(file(c.thread))) || []
  if (action === "publish") {
    if (c.status === "deleted") return { result: "already_deleted", comment: c }
    const pub: PublicComment = { id: c.id, name: c.name, text: c.text, ts: c.ts, ...(reply?.trim() ? { reply: reply.trim().slice(0, 3000) } : list.find(x => x.id === id)?.reply ? { reply: list.find(x => x.id === id)!.reply } : {}) }
    const next = [...list.filter(x => x.id !== id), pub].sort((a, b) => a.ts - b.ts)
    await writeJson(file(c.thread), next)
    const was = c.status
    c.status = "published"; if (pub.reply) c.reply = pub.reply
    await writeJson(`pending/${id}.json`, c)
    return { result: was === "published" ? "updated" : "published", comment: c }
  }
  if (list.some(x => x.id === id)) await writeJson(file(c.thread), list.filter(x => x.id !== id))
  const was = c.status
  c.status = "deleted"
  await writeJson(`pending/${id}.json`, c)
  return { result: was === "deleted" ? "already_deleted" : "deleted", comment: c }
}

function secret() { const s = process.env.WEBHOOK_SECRET; if (!s) throw new Error("WEBHOOK_SECRET is not set"); return s }
export function sign(id: string, action: string) { return createHmac("sha256", secret()).update(`comment:${id}:${action}`).digest("hex").slice(0, 32) }
export function verify(id: string, action: string, sig: string) {
  if (!process.env.WEBHOOK_SECRET) return false
  const a = Buffer.from(sign(id, action)), b = Buffer.from(String(sig || ""))
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function notifyOwner(c: StoredComment, origin: string) {
  const url = process.env.COMMENTS_NOTIFY_URL || (process.env.N8N_ORDERS_URL ? new URL("/webhook/site-comment-notify", process.env.N8N_ORDERS_URL).href : "")
  if (!url) throw new Error("comments notify url is not set")
  const link = (a: string) => `${origin}/api/comments/moderate?id=${c.id}&a=${a}&s=${sign(c.id, a)}`
  const text = `💬 Новий коментар на сайті\n\n${origin}/${c.thread}\n\n👤 ${c.name}${c.email ? ` · ${c.email}` : ""}\n\n${c.text}`.slice(0, 3500)
  const res = await fetch(url, {
    method: "POST", signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": "application/json", "x-webhook-secret": secret(), WEBHOOK_SECRET: secret() },
    body: JSON.stringify({ text, publishUrl: link("publish"), deleteUrl: link("delete") }),
  })
  if (!res.ok) throw new Error(`comments notify ${res.status}`)
}
