"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import { NAV } from "./nav"

export function NavLinks({ lang }: { lang: string }) {
  const path = usePathname() || ""
  return (
    <nav className="sc-nav" aria-label="Головне меню">
      {NAV.map((n, i) => {
        const href = `/${lang}${n.href}`
        const on = path === href || path.startsWith(href + "/")
        return (
          <Link key={n.href} href={href} className={on ? "on" : undefined} aria-current={on ? "page" : undefined}>
            <i>0{i + 1}</i>{n.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function ScrollProgress() {
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    let raf = 0
    const upd = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      if (bar.current) bar.current.style.width = `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(upd) }
    upd()
    addEventListener("scroll", on, { passive: true })
    addEventListener("resize", on)
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf) }
  }, [])
  return <div className="sc-prog" aria-hidden="true"><b ref={bar} /></div>
}
