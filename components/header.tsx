import Link from "next/link"
import { MobileMenu } from "@/components/mobile-menu"
import { CallbackFormDialog } from "@/components/callback-form-dialog"
import { mono } from "@/components/blueprint/font"
import { NavLinks, ScrollProgress } from "@/components/chrome/header-client"
import { TG_PATH } from "@/components/chrome/nav"
import "@/components/chrome/chrome.css"

export default function Header({ dict, lang = 'ua', hideOnHome = false, pathname = '' }: { dict: any; lang?: string; hideOnHome?: boolean; pathname?: string }) {
  const isHome = pathname === `/${lang}` || pathname === '/';

  if (hideOnHome && isHome) {
    return null;
  }

  return (
    <header className={`sc sc-h ${mono.variable}`}>
      <div className="sc-h__in">
        <Link href={`/${lang}`} className="sc-logo" aria-label="CRMCUSTOMS — на головну">
          <span className="sc-logo__tile">CC</span>
          <span className="sc-logo__txt"><span><b>CRM</b>CUSTOMS</span><small>SYS.CRM · V2.026</small></span>
        </Link>
        <NavLinks lang={lang} />
        <div className="sc-act">
          <a href="tel:+380671706703" className="sc-tel">
            <small>Швидкий зв&apos;язок</small>
            <b>+380 67 170 67 03</b>
          </a>
          <a href="https://t.me/crmcustomsua" target="_blank" rel="noopener noreferrer" className="sc-sq" title="Написати в Telegram" aria-label="Написати в Telegram">
            <svg fill="currentColor" viewBox="0 0 24 24"><path d={TG_PATH} /></svg>
          </a>
          <CallbackFormDialog
            title="Безкоштовна консультація"
            description="Залиште ім'я та телефон — ми передзвонимо найближчим часом."
            buttonText="Безкоштовна консультація"
            trigger={<button className="sc-cta">Безкоштовна консультація <span>›</span></button>}
          />
          <MobileMenu dict={dict} lang={lang} />
        </div>
      </div>
      <ScrollProgress />
    </header>
  )
}
