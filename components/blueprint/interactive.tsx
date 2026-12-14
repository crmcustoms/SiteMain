"use client"

import { addBotTrap } from "@/lib/bot-trap"
import { BotTrap } from "@/components/forms/bot-trap"
import { useEffect, useRef, useState } from "react"
import { submitForm } from "@/lib/actions"
import { faqCategories, faqData } from "@/lib/faq-data"
import { testimonials } from "@/lib/testimonials-data"
import { stackSvg, type UiKey } from "./iso"

const paras = (t: string) => t.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)

/* ---------- 02: three scenarios ---------- */
const TABS: { tab: string; tier: string; h: string; lead: string; li: string[]; res: string; ui: UiKey[] }[] = [
  { tab: "CRM ще немає", tier: "Базовий", h: "Якщо CRM ще немає", lead: "Ми допоможемо вам без хаосу та зайвих витрат запустити CRM, яка реально працює на бізнес.",
    li: ["Підберемо CRM під вашу нішу та процеси", "Підключимо телефонію, месенджери, сайт і форми", "Налаштуємо автоматичну обробку лідів", "Навчимо команду працювати в системі", "Запустимо перші продажі вже в перші тижні", "Автоматизуємо рутинні дії менеджерів", "Адаптуємо систему під конкретні задачі бізнесу", "Підготуємо технічну документацію та інструкції"],
    res: "Зрозуміла система продажів замість хаосу в таблицях.", ui: ["base", "data", "face"] },
  { tab: "CRM використовується", tier: "Оптимальний", h: "Якщо CRM вже використовується", lead: "Знайдемо слабкі місця в поточній системі та зробимо її ефективною.",
    li: ["Проведемо аудит та діагностику CRM", "Виявимо, де втрачаються клієнти та гроші", "Оптимізуємо поточні процеси", "Автоматизуємо нові сценарії роботи", "Налаштуємо зрозумілі звіти та аналітику", "Забезпечимо підтримку та супровід", "Перенесемо дані на нову CRM за потреби", "Допоможемо з вибором і продовженням ліцензій"],
    res: "CRM починає допомагати продавати, а не заважати.", ui: ["data", "proc", "chart"] },
  { tab: "Розробка та доопрацювання", tier: "Індивідуальний", h: "Індивідуальна розробка та доопрацювання", lead: "Коли стандартного функціоналу недостатньо — створюємо рішення під ваш бізнес.",
    li: ["Наскрізна аналітика та кастомні дашборди", "Вебдодатки та внутрішні бізнес-системи", "Сайти, лендинги та онлайн-магазини", "Чат-боти для продажів і підтримки", "Інтеграції з 1С, складом, телефонією", "Доопрацювання та масштабування існуючих систем"],
    res: "Система, яка повністю підлаштована під ваші процеси.", ui: ["integ", "bot", "chart"] },
]

export function HelpTabs() {
  const [i, setI] = useState(0)
  const [spread, setSpread] = useState(false)
  useEffect(() => {
    setSpread(false)
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setSpread(true)))
    return () => cancelAnimationFrame(id)
  }, [i])
  const t = TABS[i]
  return (
    <>
      <div className="tabs rv" role="tablist">
        {TABS.map((x, k) => (
          <button key={x.tab} role="tab" aria-selected={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)}>
            <b>0{k + 1}</b>{x.tab}
          </button>
        ))}
      </div>
      <div className="tabpanel rv">
        <div className="l">
          <h3>{t.h}</h3>
          <p className="lead">{t.lead}</p>
          <div className="cols">{t.li.map((x) => <div className="check" key={x}>{x}</div>)}</div>
          <div className="res"><span className="lbl">Результат</span><b style={{ fontSize: 14 }}>{t.res}</b></div>
        </div>
        <div className="r">
          <span className="lbl tier">{t.tier}</span>
          <svg viewBox="-190 -170 380 300" aria-hidden="true" key={i}
            ref={(el) => { if (el) Array.from(el.children).forEach((g, k) => ((g as SVGGElement).style.transform = `translateY(${spread ? -k * 62 : 0}px)`)) }}
            dangerouslySetInnerHTML={{ __html: stackSvg(t.ui) }} />
        </div>
      </div>
    </>
  )
}

/* ---------- 07: reviews with pagination ---------- */
export function Reviews() {
  const per = 2
  const [page, setPage] = useState(0)
  const [perView, setPerView] = useState(per)
  const [open, setOpen] = useState<number | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const pages = Math.ceil(testimonials.length / perView)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => {
      const c = el.children as HTMLCollectionOf<HTMLElement>
      const pv = c.length > 1 && c[1].offsetLeft - c[0].offsetLeft > el.clientWidth * 0.75 ? 1 : per
      setPerView(pv)
      setStep(c.length > pv ? c[pv].offsetLeft - c[0].offsetLeft : 0)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => { setPage((p) => Math.min(p, pages - 1)) }, [pages])

  const go = (p: number) => setPage(Math.max(0, Math.min(pages - 1, p)))
  const sx = useRef<number | null>(null)
  const from = page * perView + 1, to = Math.min(testimonials.length, page * perView + perView)

  return (
    <>
      <div className="rvwrap rv">
        <div className="reviews" ref={track} style={{ transform: `translateX(${-page * step}px)` }}
          onPointerDown={(e) => (sx.current = e.clientX)}
          onPointerUp={(e) => { if (sx.current !== null && Math.abs(e.clientX - sx.current) > 50) go(page + (e.clientX < sx.current ? 1 : -1)); sx.current = null }}>
          {testimonials.map((r) => (
            <article className="rev" key={r.id}>
              <div className="top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.photo} alt={r.name} loading="lazy" />
                <div><b>{r.name}</b><small>{[r.position, r.company].filter(Boolean).join(" · ")}</small></div>
              </div>
              {open === r.id ? <div className="full">{paras(r.fullText)}</div> : <blockquote>{r.shortText}</blockquote>}
              <div className="stars" aria-label={`Оцінка ${r.rating} з 5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
              <div className="doc">
                <button onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? "Згорнути ‹" : "Читати далі ›"}</button>
                {r.companyUrl && <a href={r.companyUrl} target="_blank" rel="noopener noreferrer">Сайт компанії ›</a>}
                {r.caseUrl && <a href={r.caseUrl}>Кейс ›</a>}
                {r.documentLink && <a href={r.documentLink} target="_blank" rel="noopener noreferrer">Лист подяки ›</a>}
                {r.videoUrl && <a href={r.videoUrl} target="_blank" rel="noopener noreferrer">Відео на LinkedIn ›</a>}
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="pager rv">
        <button className="pbtn" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Попередні відгуки">‹</button>
        <div className="pnums">
          {Array.from({ length: pages }, (_, k) => (
            <button key={k} className={k === page ? "on" : ""} onClick={() => go(k)} aria-label={`Сторінка ${k + 1}`}>{String(k + 1).padStart(2, "0")}</button>
          ))}
        </div>
        <span className="lbl count">Відгуки {from}–{to} з {testimonials.length}</span>
        <button className="pbtn" onClick={() => go(page + 1)} disabled={page === pages - 1} aria-label="Наступні відгуки">›</button>
      </div>
    </>
  )
}

/* ---------- 08: FAQ + callback form (same submit as the old FAQ block) ---------- */
export function Faq() {
  const [cat, setCat] = useState(faqCategories[0].id)
  const [form, setForm] = useState({ name: "", phone: "" })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState("")
  const items = faqData[cat] || []

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setMsg("")
    try {
      const fd = new FormData()
      fd.append("name", form.name)
      fd.append("phone", form.phone)
      fd.append("formType", "contact")
      const res = await submitForm(addBotTrap(fd))
      setMsg(res.message)
      if (res.success) setForm({ name: "", phone: "" })
    } catch {
      setMsg("Помилка при відправці. Спробуйте ще раз.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="ftabs rv">
        {faqCategories.map((c) => (
          <button key={c.id} className={c.id === cat ? "on" : ""} onClick={() => setCat(c.id)}>{c.label} · {(faqData[c.id] || []).length}</button>
        ))}
      </div>
      <div className="faq rv">
        {items.map((f, i) => (
          <details key={f.id} open={i === 0}>
            <summary><span className="n">{f.id.toUpperCase()}</span><span>{f.q}<small>{f.short}</small></span><span className="pm">+</span></summary>
            <div className="fb">{paras(f.full)}</div>
          </details>
        ))}
      </div>
      <form className="callform rv" onSubmit={submit}><BotTrap />
        <div className="t"><b>Залишились питання?</b><small>Зателефонуємо за 5 хвилин та відповімо на всі ваші запитання</small></div>
        <input required placeholder="Ваше ім'я" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Ваше ім'я" />
        <input required type="tel" placeholder="Телефон" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} aria-label="Телефон" />
        <button className="bbtn" disabled={busy}>{busy ? "Відправлення..." : "Передзвоніть ›"}</button>
        {msg && <div className="msg" role="status">{msg}</div>}
      </form>
    </>
  )
}

/* ---------- page-wide: reveal on scroll, parallax, rails ---------- */
export function BlueprintEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".bp")
    if (!root) return
    root.classList.remove("no-js")
    const header = document.querySelector("header")
    const setHdr = () => root.style.setProperty("--hdr", `${header ? header.getBoundingClientRect().height : 0}px`)
    setHdr()

    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target) } }), { threshold: 0.12 })
    const watch = () => root.querySelectorAll(".rv:not(.in),.wipe:not(.in)").forEach((el) => io.observe(el))
    watch()
    const mo = new MutationObserver(watch)
    mo.observe(root, { childList: true, subtree: true })

    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>(".rail nav a"))
    const chap = root.querySelector<HTMLElement>("[data-chap]")
    const railIO = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting || !en.target.id) return
      const id = en.target.id
      links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + id))
      if (chap) chap.textContent = "Розділ " + id.slice(1).padStart(2, "0")
    }), { rootMargin: "-45% 0px -45% 0px" })
    root.querySelectorAll(".bp-main > section[id]").forEach((s) => railIO.observe(s))

    const prog = root.querySelector<HTMLElement>("[data-prog]")
    const par = Array.from(root.querySelectorAll<HTMLElement>(".sec .num, [data-par]"))
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    const tick = () => {
      const r = root.getBoundingClientRect()
      if (prog) prog.style.height = Math.min(100, Math.max(0, (-r.top / (r.height - innerHeight)) * 100)) + "%"
      if (!reduce) par.forEach((el) => {
        const b = el.getBoundingClientRect()
        if (b.top < innerHeight && b.bottom > 0) el.style.translate = `0 ${(b.top + b.height / 2 - innerHeight / 2) * -0.06}px`
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    addEventListener("resize", setHdr)
    return () => { io.disconnect(); mo.disconnect(); railIO.disconnect(); cancelAnimationFrame(raf); removeEventListener("resize", setHdr) }
  }, [])
  return null
}
