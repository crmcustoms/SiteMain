"use client"

import { useEffect, useRef, useState } from "react"
import { CallbackFormDialog } from "@/components/callback-form-dialog"
import { heroSvg, CORNERS, T, LAYER_COUNT } from "./iso"

const SERVICES = [
  { title: "Впровадження CRM", desc: "Planfix для автоматизації бізнесу", img: "/images/Group 1.png" },
  { title: "Штучний інтелект", desc: "AI в бізнес-процеси", img: "/images/aichat.png" },
  { title: "Інтеграції та розробка", desc: "Сервіси та додатки для CRM", img: "/images/Group 10.png" },
]
const STATS = [
  { to: 300, dec: 0, suf: "+", label: "Проєктів" },
  { to: 4.9, dec: 1, suf: "", label: "Рейтинг" },
  { to: 30, dec: 0, suf: "", label: "Днів" },
]
const SVG = heroSvg()
const ease = (t: number) => 1 - Math.pow(1 - t, 3)

export default function BlueprintHero() {
  const heroRef = useRef<HTMLElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const numRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  const [stats, setStats] = useState(STATS.map((s) => s.to.toFixed(s.dec) + s.suf))

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % SERVICES.length), 3200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const svg = svgRef.current, hero = heroRef.current
    if (!svg || !hero) return
    // the drawing is decorative: we own this subtree, React never renders into it
    svg.innerHTML = SVG
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const layers = Array.from(svg.querySelectorAll<SVGGElement>("[data-layer]"))
    const callouts = layers.map((l) => l.querySelector<SVGGElement>(".callout")!)
    const guides = Array.from(svg.querySelectorAll<SVGLineElement>("[data-guides] line"))
    const screws = Array.from(svg.querySelectorAll<SVGGElement>("[data-screws] > g"))
    const feet = svg.querySelector<SVGGElement>("[data-feet]")!
    let mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0
    const t0 = performance.now()
    const onMove = (e: MouseEvent) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5 }
    addEventListener("mousemove", onMove)

    const frame = (now: number) => {
      const intro = reduce ? 1 : Math.min(1, (now - t0) / 1600)
      const r = hero.getBoundingClientRect()
      const span = r.height - innerHeight
      const prog = span > 40 ? Math.min(1, Math.max(0, -r.top / span)) : 0
      const e = span > 40 ? 0.32 * ease(intro) + 0.68 * prog : 0.55 * ease(intro)
      mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08
      const base = 150, gap = T + 4 + e * 84
      layers.forEach((l, i) => {
        l.setAttribute("transform", `translate(${mx * (i - 2) * 5},${base - i * gap})`)
        callouts[i].style.opacity = String(Math.min(1, Math.max(0, (e - 0.28 - i * 0.05) * 4)))
      })
      feet.setAttribute("transform", `translate(${mx * -10},${base})`)
      const topY = base - (LAYER_COUNT - 1) * gap, lift = -40 - e * 120
      CORNERS.forEach(([x, y], j) => {
        const g = guides[j]
        g.setAttribute("x1", String(x)); g.setAttribute("x2", String(x))
        g.setAttribute("y1", String(y + topY + lift)); g.setAttribute("y2", String(y + base + T))
        g.style.opacity = String(Math.min(1, e * 2.2))
        screws[j].setAttribute("transform", `translate(0,${y + topY + lift - 6})`)
        screws[j].style.opacity = String(Math.min(1, e * 2.5))
      })
      if (numRef.current) numRef.current.style.transform = `translate(${mx * -12}px,calc(-50% + ${prog * -120 + my * -8}px))`
      if (cardRef.current) cardRef.current.style.transform = `translate(${mx * 10}px,${prog * -60 + my * 6}px)`
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // count-up of the stats once on load
    let craf = 0
    if (!reduce) {
      const c0 = performance.now() + 300
      const step = (n: number) => {
        const k = Math.min(1, Math.max(0, (n - c0) / 1400))
        setStats(STATS.map((s) => (s.to * ease(k)).toFixed(s.dec) + s.suf))
        if (k < 1) craf = requestAnimationFrame(step)
      }
      craf = requestAnimationFrame(step)
    }
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(craf); removeEventListener("mousemove", onMove) }
  }, [])

  return (
    <section className="hero" id="s1" ref={heroRef}>
      <div className="stage">
        <div className="ycol">
          <div className="lbl" style={{ marginBottom: 16 }}>01 · Впровадження CRM</div>
          <h1>CRM для вашого бізнесу</h1>
          <div><span className="price">ВІД 25 000 <span className="uah">₴</span> ЗА 2–4 ТИЖНІ</span></div>
          <div className="checks">
            <div className="check">Підберемо під ваш бізнес</div>
            <div className="check">Навчимо команду</div>
            <div className="check">Технічна підтримка включена</div>
          </div>
          <div className="cta">
            <CallbackFormDialog
              trigger={<button className="bbtn">Безкоштовна консультація ›</button>}
              title="Безкоштовна консультація"
              description="Залиште ім'я та телефон — ми передзвонимо найближчим часом."
              buttonText="Безкоштовна консультація"
            />
          </div>
          <div className="stats">
            {STATS.map((s, i) => (
              <div key={s.label}><b>{stats[i]}</b><small>{s.label}</small></div>
            ))}
          </div>
        </div>
        <div className="paper">
          <div className="hdr"><span>Технічне креслення</span><span>Exploded view · Система CRM</span><span style={{ marginLeft: "auto" }}>INTERFACE.V2 · ● ACTIVE</span></div>
          <svg ref={svgRef} className="iso" viewBox="-470 -640 940 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true" />
          <div className="ftr"><div>NTS<br />Масштаб 1:2</div><div>Гортайте — система розбирається на шари ↓</div></div>
        </div>
        <div className="bignum" ref={numRef} aria-hidden="true">01<div className="inner" /></div>
        <div className="hcard" ref={cardRef}>
          <div className="shadow" />
          <div className="body">
            <div className="head"><span className="lbl">// Послуги</span><span className="lbl">0{slide + 1}/03</span></div>
            <div className="svcslide">
              {SERVICES.map((s, k) => (
                <article key={s.title} style={{ transform: `translateX(${(k - slide) * 100}%)`, opacity: k === slide ? 1 : 0 }}>
                  <div><h4>{s.title}</h4><p>{s.desc}</p></div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt={s.title} />
                </article>
              ))}
            </div>
            <div className="dotsnav">
              {SERVICES.map((s, k) => <i key={s.title} className={k === slide ? "on" : ""} onClick={() => setSlide(k)} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
