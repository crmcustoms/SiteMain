"use client"
import { useEffect, useState } from "react"
import { addBotTrap } from "@/lib/bot-trap"
import { BotTrap } from "@/components/forms/bot-trap"

type C = { id: string; name: string; text: string; ts: number; reply?: string }

const fmt = (ts: number) => new Date(ts).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })

/** Comments under an article. New comments are pre-moderated by the owner in Telegram. */
export default function Comments({ url }: { url?: string }) {
  const thread = url ? new URL(url).pathname.replace(/^\/+|\/+$/g, "") : ""
  const [list, setList] = useState<C[] | null>(null)
  const [form, setForm] = useState({ name: "", email: "", text: "" })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!thread) return
    fetch(`/api/comments?t=${encodeURIComponent(thread)}`).then(r => r.json()).then(d => setList(d.comments || [])).catch(() => setList([]))
  }, [thread])

  if (!thread) return null

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setMsg(null)
    try {
      const fd = new FormData()
      fd.set("thread", thread); fd.set("name", form.name); fd.set("email", form.email); fd.set("text", form.text)
      const r = await fetch("/api/comments", { method: "POST", body: addBotTrap(fd) })
      const d = await r.json()
      setMsg({ ok: !!d.ok, text: d.message })
      if (d.ok) setForm({ name: "", email: "", text: "" })
    } catch {
      setMsg({ ok: false, text: "Помилка при відправці. Спробуйте ще раз." })
    } finally { setBusy(false) }
  }

  return (
    <section className="cmts" id="comments" aria-labelledby="cmts-h">
      <div className="cmts-hd"><span className="cmts-lbl">CMT</span><h2 id="cmts-h">Коментарі{list && list.length ? ` · ${list.length}` : ""}</h2></div>
      {list === null ? <p className="cmts-empty">Завантаження…</p> : list.length === 0 ? <p className="cmts-empty">Поки що немає коментарів. Будьте першим.</p> : (
        <ol className="cmts-list">
          {list.map((c, i) => (
            <li key={c.id}>
              <div className="cmts-meta"><i>{String(i + 1).padStart(2, "0")}</i><b>{c.name}</b><time>{fmt(c.ts)}</time></div>
              <p>{c.text}</p>
              {c.reply && <div className="cmts-reply"><span>CRMCUSTOMS</span><p>{c.reply}</p></div>}
            </li>
          ))}
        </ol>
      )}
      <form className="cmts-form" onSubmit={submit}>
        <BotTrap />
        <div className="cmts-row">
          <input required minLength={2} maxLength={60} placeholder="Ваше ім'я" aria-label="Ваше ім'я" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input type="email" maxLength={120} placeholder="Пошта (необов'язково)" aria-label="Пошта" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <textarea required minLength={3} maxLength={2000} rows={4} placeholder="Ваш коментар або питання" aria-label="Коментар" value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} />
        <div className="cmts-foot">
          <small>Пошту ніхто не побачить. Коментар з'явиться після перевірки.</small>
          <button disabled={busy}>{busy ? "Відправлення…" : "Надіслати ›"}</button>
        </div>
        {msg && <div className={`cmts-msg${msg.ok ? "" : " err"}`} role="status">{msg.text}</div>}
      </form>
    </section>
  )
}
