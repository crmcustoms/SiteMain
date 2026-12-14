"use client"

import { useEffect } from "react"

/** Highlights the table-of-contents link of the section currently in view. */
export function TocSpy() {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".ab-toc a"))
    const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean) as HTMLElement[]
    if (!heads.length) return
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return
        links.forEach((a) => a.classList.toggle("on", decodeURIComponent(a.hash.slice(1)) === e.target.id))
      })
    }, { rootMargin: "-90px 0px -70% 0px" })
    heads.forEach((h) => io.observe(h))
    return () => io.disconnect()
  }, [])
  return null
}
