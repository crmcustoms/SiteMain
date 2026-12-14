import Link from "next/link"
import { CallbackFormDialog } from "@/components/callback-form-dialog"
import { mono } from "@/components/blueprint/font"
import { NAV, TG_PATH } from "@/components/chrome/nav"
import "@/components/chrome/chrome.css"

const SOC = [
  { href: "https://t.me/crmcustomsua", title: "Написати в Telegram", icon: <svg fill="currentColor" viewBox="0 0 24 24"><path d={TG_PATH} /></svg> },
  { href: "https://t.me/prodayslonakume", title: "Telegram-канал", icon: <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z" /><path d="M8 9h8M8 12h5" /></svg> },
  { href: "viber://chat?number=%2B380671706703", title: "Viber", icon: <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" /></svg> },
  { href: "https://www.youtube.com/@crmcustomsua", title: "YouTube", icon: <svg fill="currentColor" viewBox="0 0 24 24"><path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 5 12 5 12 5s-7 0-8.9.4A3 3 0 0 0 1 7.5 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.5 3 3 0 0 0 2.1 2.1C5 19 12 19 12 19s7 0 8.9-.4a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.5 31 31 0 0 0-.4-4.5zM9.7 15V9l5.3 3z" /></svg> },
  { href: "https://www.facebook.com/crmcustom", title: "Facebook", icon: <svg fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg> },
]

export default function Footer({ dict, lang = 'ua' }: { dict: any; lang?: string }) {
  const nav = [{ href: "", label: dict.navigation.home }, ...NAV, { href: "#s4", label: dict.navigation.pricing }]
  return (
    <footer className={`sc sc-f ${mono.variable}`}>
      <div className="sc-f__cta">
        <div>
          <div className="sc-f__lbl">FIN · Кінець документа</div>
          <h2>Готові навести лад у процесах?</h2>
          <p>Розкажіть, що зараз гальмує продажі чи команду. Передзвонимо, розберемось і скажемо, що варто будувати — а що ні.</p>
        </div>
        <div className="sc-f__go">
          <CallbackFormDialog
            title="Безкоштовна консультація"
            description="Залиште ім'я та телефон — ми передзвонимо найближчим часом."
            buttonText="Безкоштовна консультація"
            trigger={<button className="sc-f__btn">Безкоштовна консультація <span>›</span></button>}
          />
          <a className="alt" href="tel:+380671706703"><span>+380 67 170 67 03</span><span>☎</span></a>
        </div>
      </div>

      <div className="sc-f__grid">
        <div className="sc-f__col">
          <div className="sc-f__brand"><span className="t">CC</span><span className="w"><b>CRM</b>CUSTOMS</span></div>
          <p className="sc-f__desc">{dict.footer.description}</p>
          <div className="sc-f__spec">
            <div><span>Документ</span><span>CRMCUSTOMS</span></div>
            <div><span>Ревізія</span><span>V2.026</span></div>
            <div><span>Статус</span><span className="live">● Приймаємо проєкти</span></div>
          </div>
        </div>
        <div className="sc-f__col">
          <div className="sc-f__h"><span>{dict.footer.navigation}</span><b>01</b></div>
          <div className="sc-f__list">
            {nav.map((n, i) => (
              <Link key={n.href} href={`/${lang}${n.href}`}><i>{String(i + 1).padStart(2, "0")}</i>{n.label}<em>→</em></Link>
            ))}
          </div>
        </div>
        <div className="sc-f__col">
          <div className="sc-f__h"><span>{dict.footer.legal}</span><b>02</b></div>
          <div className="sc-f__list">
            <Link href={`/${lang}/polityka-konfidentsiynosti`}><i>01</i>{dict.footer.privacyPolicy}<em>→</em></Link>
            <Link href={`/${lang}/umovy-vykorystannia`}><i>02</i>{dict.footer.termsOfService}<em>→</em></Link>
          </div>
          <div className="sc-f__h" style={{ marginTop: 30 }}><span>{dict.footer.contact}</span><b>03</b></div>
          <div className="sc-f__list">
            <a href="tel:+380671706703"><i>TEL</i>+380 67 170 67 03<em>→</em></a>
            <a href="mailto:tm@crmcustoms.com"><i>@</i>tm@crmcustoms.com<em>→</em></a>
          </div>
        </div>
        <div className="sc-f__col">
          <div className="sc-f__h"><span>Канали</span><b>04</b></div>
          <div className="sc-f__list">
            {SOC.map((s, i) => (
              <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer"><i>{String(i + 1).padStart(2, "0")}</i>{s.title}<em>↗</em></a>
            ))}
          </div>
          <div className="sc-f__soc">
            {SOC.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" title={s.title} aria-label={s.title}>{s.icon}</a>
            ))}
          </div>
        </div>
      </div>

      <div className="sc-f__word" aria-hidden="true"><b>CRM</b>CUSTOMS</div>

      <div className="sc-f__bar">
        <span>© {new Date().getFullYear()} CRMCUSTOMS. {dict.footer.copyright}</span>
        <span className="grow hide-m">Офіційна документація CRMCUSTOMS</span>
        <span className="hide-m">NTS · Масштаб 1:1</span>
        <span className="y hide-m">Made in Ukraine</span>
        <a className="up" href="#" aria-label="Нагору">↑</a>
      </div>
    </footer>
  )
}
