import type { Metadata } from "next"
import Link from "next/link"
import { formatDuration, getLibraryEpisodes } from "@/lib/library"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { mono } from "@/components/blueprint/font"
import "@/components/chrome/list.css"

export const metadata: Metadata = {
  title: "Книжка до кави: аудіопереказ книг для бізнесу | CRMCUSTOMS",
  description:
    "Книги для власників і керівників бізнесу в аудіопереказі на 7 хвилин. Слухайте за кавою: ключові ідеї без води. Вільний переказ, не оригінальний текст автора.",
  alternates: { canonical: "https://crmcustoms.com/uk/biblioteka" },
}

export default function LibraryPage() {
  const episodes = getLibraryEpisodes()
  const total = episodes.length
  const minutes = Math.round(episodes.reduce((s, e) => s + (e.durationSec || 0), 0) / 60)

  return (
    <>
      <Breadcrumbs items={[{ label: "Бібліотека" }]} lang="uk" />
      <section className={`ls ${mono.variable}`}>
        <div className="ls-head">
          <div className="ls-head__l">
            <span className="big" aria-hidden="true">{String(total).padStart(2, "0")}</span>
            <div className="ls-lbl">LB · Бібліотека · Книжка до кави</div>
            <h1>Книжка до кави</h1>
            <p>Книги для власників і керівників бізнесу в аудіопереказі на 7 хвилин: ключові ідеї без води, щоб послухати за кавою.</p>
            <div className="bar"><i /><i /></div>
            <div className="ls-stats">
              <div><b>{total}</b><small>епізодів</small></div>
              <div><b>{minutes}</b><small>хвилин аудіо</small></div>
              <div><b>НД</b><small>нові щонеділі</small></div>
            </div>
          </div>
          <div className="ls-head__r">
            <div className="ls-hdr2 ls-lbl"><span>Як це працює</span><span>LB-INFO</span></div>
            <div className="ls-tags" style={{ marginTop: 0, gap: 8 }}>
              <span>01 · Обираєте книжку</span><span>02 · Вмикаєте аудіо</span><span>03 · 7 хвилин — і головне у вас</span>
            </div>
            <p style={{ marginTop: 22, fontSize: 13, lineHeight: 1.6, maxWidth: "60ch", fontFamily: "ui-sans-serif,system-ui,Arial,sans-serif" }}>
              Це вільний переказ книжок, а не оригінальний текст авторів. Повний зміст, приклади й нюанси читайте в самих книгах.
            </p>
          </div>
        </div>

        <div className="ls-body">
          <div className="ls-meta ls-lbl"><span>Усі епізоди · {total}</span><span>Нові зверху ↓</span></div>
          <ul className="ls-grid lib" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {episodes.map((ep, i) => (
              <li key={ep.slug} style={{ display: "flex" }}>
                <Link href={`/uk/biblioteka/${ep.slug}`} className="ls-card" style={{ flex: 1 }}>
                  <span className="cr a" /><span className="cr b" />
                  <div className="ls-card__h">
                    <span>LB-{String(total - i).padStart(3, "0")}</span>
                    <span className="cat">▶ Аудіо · {formatDuration(ep.durationSec)}</span>
                  </div>
                  <div className="ls-card__img sq">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ep.coverUrl} alt={`Обкладинка епізоду: ${ep.title}`} width={1080} height={1080} loading="lazy" />
                  </div>
                  <div className="ls-card__b">
                    <h2>{ep.title}</h2>
                    <p>{ep.description}</p>
                  </div>
                  <div className="ls-go"><span>Слухати</span><em>→</em></div>
                </Link>
              </li>
            ))}
          </ul>
          <div className="ls-note">
            <span className="ls-lbl">Нові епізоди щонеділі:</span>
            <a href="https://t.me/prodayslonakume" target="_blank" rel="noopener noreferrer">Telegram ↗</a>
            <a href="https://www.youtube.com/@crmcustomsua" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          </div>
        </div>
      </section>
    </>
  )
}
