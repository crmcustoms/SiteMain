"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { ContactFormDialog } from "@/components/contact-form-dialog"
import { NAV, TG_PATH } from "@/components/chrome/nav"

interface MobileMenuProps {
  dict: any
  lang: string
}

export function MobileMenu({ dict, lang }: MobileMenuProps) {
  const [open, setOpen] = useState(false)
  const path = usePathname() || ""
  const items = [{ href: "", label: dict.navigation.home || "Головна" }, ...NAV]

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button className="sc-burger" aria-label={dict.common.mobileMenu || "Меню"}>
          <span>МЕНЮ</span>
          <i><b /><b /><b /></i>
        </button>
      </DrawerTrigger>
      <DrawerContent className="sc sc-mm">
        <div className="sc-mm__top">
          <DrawerTitle className="sc-mm__title" style={{ font: "inherit", fontSize: 10 }}>CRMCUSTOMS · Розділи сайту</DrawerTitle>
          <DrawerClose asChild>
            <button aria-label="Закрити меню">×</button>
          </DrawerClose>
        </div>
        <nav className="sc-mm__list" aria-label="Мобільне меню">
          {items.map((n, i) => {
            const href = `/${lang}${n.href}`
            const on = n.href === "" ? path === href : path === href || path.startsWith(href + "/")
            return (
              <Link key={href} href={href} className={on ? "on" : undefined} onClick={() => setOpen(false)}>
                <i>{String(i).padStart(2, "0")}</i>{n.label}<em>→</em>
              </Link>
            )
          })}
        </nav>
        <div className="sc-mm__foot">
          <a href="tel:+380671706703">+380 67 170 67 03</a>
          <a className="sq" href="https://t.me/crmcustomsua" target="_blank" rel="noopener noreferrer" aria-label="Telegram">
            <svg fill="currentColor" viewBox="0 0 24 24"><path d={TG_PATH} /></svg>
          </a>
          <a className="sq" href="viber://chat?number=%2B380671706703" aria-label="Viber">V</a>
        </div>
        <ContactFormDialog
          trigger={<button className="sc-mm__cta">{dict.common.contactUs} ›</button>}
          title={dict.common.form.contactFormTitle}
          description={dict.common.form.contactFormDescription}
          formType="mobile_contact"
          buttonText={dict.common.form.submitButton}
          dict={dict.common}
        />
      </DrawerContent>
    </Drawer>
  )
}
