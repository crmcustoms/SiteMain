"use client"

import Link from "next/link"
import { mono } from "@/components/blueprint/font"
import "@/components/chrome/list.css"

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  lang?: string
}

export function Breadcrumbs({ items, lang = 'uk' }: BreadcrumbsProps) {
  return (
    <nav className={`bc ${mono.variable}`} aria-label="Хлібні крихти">
      <div className="bc__in">
        <Link href={`/${lang}`}>Головна</Link>
        {items.map((item, index) => (
          <span key={index} style={{ display: "contents" }}>
            <i aria-hidden="true">/</i>
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span className="cur" aria-current="page">{item.label}</span>
            )}
          </span>
        ))}
      </div>
    </nav>
  )
}
