import type { Metadata } from "next"
import { getDictionary } from "@/lib/dictionaries"
import { i18n } from "@/lib/i18n-config"
import { notFound } from "next/navigation"
import { CallbackFormDialog } from "@/components/callback-form-dialog"
import { BookingButton } from "@/components/booking-button"
import { BlueprintEffects } from "@/components/blueprint/interactive"
import { mono } from "@/components/blueprint/font"
import "@/components/blueprint/blueprint.css"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const resolvedParams = await params
  const lang = resolvedParams?.lang || "uk"
  await getDictionary(lang)

  return {
    alternates: { canonical: `/${lang}/about` },
    title: "Про нас | CRMCUSTOMS",
    description:
      "CRMCUSTOMS — не підрядник на одну задачу, а технічний партнер: CRM, автоматизація та AI-агенти для бізнесу. Хто ми і як працюємо.",
  }
}

const RAIL = [["TEAM", "01"], ["STORY", "02"], ["WAY", "03"], ["GO", "04"]]
const PRINCIPLES = [
  ["Занурення, а не бриф", "Перш ніж щось пропонувати — розбираємось, як бізнес працює насправді: де губиться час, де немає видимості, де рішення ухвалюються навпомацки."],
  ["Спільний пошук напрямку", "Обговорюємо варіанти разом, а не приносимо готовий кошторис. Часто найкорисніше рішення — не те, з яким прийшли спочатку."],
  ["Маленькі кроки", "Замість одного великого проєкту на пів року — послідовність рішень, кожне з яких можна відчути й оцінити, перш ніж братися за наступне."],
  ["Постійний партнер", "Після запуску не зникаємо. Система розвивається разом із бізнесом — нові ідеї з'являються з практики, а не за графіком."],
]

function Left({ n, title, text, dark, label, h1 }: { n: string; title: string; text: string; dark?: boolean; label: string; h1?: boolean }) {
  return (
    <div className={dark ? "left dark" : "left"}>
      <div className="sticky">
        <div className="lbl">{label}</div>
        <div className="num rv">{n}</div>
        {h1 ? <h1 className="rv">{title}</h1> : <h2 className="rv">{title}</h2>}
        <p className="rv">{text}</p>
        <div className="bar2 rv" style={{ marginTop: 24 }}><i /><i /></div>
      </div>
    </div>
  )
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const resolvedParams = await params
  const lang = resolvedParams?.lang || "uk"

  if (!i18n.locales.includes(lang)) {
    notFound()
  }

  return (
    <div className={`bp no-js ${mono.variable}`}>
        <BlueprintEffects />
        <aside className="rail-col">
          <div className="rail">
            <div className="dots" />
            <nav aria-label="Розділи сторінки">
              {RAIL.map(([s, n]) => <a key={n} href={`#s${+n}`} className={n === "01" ? "on" : ""}><small>{s}</small>{n}</a>)}
            </nav>
            <a href="#s1" className="top" aria-label="Нагору">↑</a>
          </div>
        </aside>
        <aside className="rrail-col" aria-hidden="true">
          <div className="rrail">
            <span className="v">V2.026</span>
            <span className="v" data-chap>Розділ 01</span>
            <div className="prog"><b data-prog /></div>
            <span className="sq" />
            <span className="v">Про CRMCUSTOMS</span>
          </div>
        </aside>

        <div className="bp-main">
          {/* 01 team */}
          <section className="sec" id="s1">
            <Left n="01" h1 label="Розділ 01 · Команда" title="Про нас" text="CRMCUSTOMS — не підрядник на одну задачу, а технічний партнер: CRM, автоматизація та AI-агенти для бізнесу." />
            <div className="right">
              <div className="hdr2 wipe"><span>Хто ми</span><span>TEAM.PHOTO</span><span className="end">● READY_TO_HELP</span></div>
              <div className="founder">
                <figure className="photo rv" data-par>
                  <span className="corner" style={{ left: -3, top: -3, borderRight: 0, borderBottom: 0 }} />
                  <span className="corner" style={{ right: -3, bottom: -3, borderLeft: 0, borderTop: 0 }} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/komanda.png" alt="Команда CRMCUSTOMS" style={{ aspectRatio: "4/3" }} />
                  <figcaption className="cap"><span>TM-01 · Команда</span><span>Невелика і точна</span></figcaption>
                </figure>
                <div>
                  <div className="prose rv">
                    <p>Ми працюємо <b>невеликою командою</b>.</p>
                    <p>У нас немає мети «заробити всі гроші світу» — нам важливо робити проєкти <b>якісно</b>, а не на конвеєрі.</p>
                    <p>Саме це дозволяє нам створювати <b>унікальні системи</b>, максимально пристосовані під ваш бізнес.</p>
                  </div>
                  <div className="alert rv">
                    <span>!</span>
                    <p>Якщо ви бачите нашу рекламу — це означає просту річ: у нас з&apos;явився <b style={{ background: "var(--y)", padding: "0 4px" }}>вільний час</b> і ми готові взяти ще кілька нових проєктів.</p>
                  </div>
                  <div className="nos rv">
                    <span>Без черг</span>
                    <span>Без «запишемо вас на наступний квартал»</span>
                    <span>Без зникнень у тумані після передоплати</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 02 story */}
          <section className="sec" id="s2">
            <Left n="02" dark label="Розділ 02 · Історія" title="Історія" text="Звідки взялась CRMCUSTOMS і чому Planfix." />
            <div className="right">
              <div className="hdr2 wipe"><span>Автор системи</span><span>FD-02 · Засновник</span></div>
              <div className="founder">
                <figure className="photo rv" data-par>
                  <span className="corner" style={{ left: -3, top: -3, borderRight: 0, borderBottom: 0 }} />
                  <span className="corner" style={{ right: -3, bottom: -3, borderLeft: 0, borderTop: 0 }} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/Tkachenko.jpg" alt="Максим Ткаченко, засновник CRMCUSTOMS" loading="lazy" />
                  <figcaption className="cap"><span>Максим Ткаченко</span><span>Засновник</span></figcaption>
                </figure>
                <div>
                  <div className="prose rv">
                    <p>Мене звати Максим Ткаченко, я засновник CRMCUSTOMS. У CRM та автоматизації бізнесу — <b>з 2016 року</b>, а CRMCUSTOMS веду з 2019-го.</p>
                    <p>За цей час — понад <b>300 проєктів</b>: впровадження Planfix, KeyCRM, KeepinCRM, SalesDrive (до війни — також Bitrix24 і amoCRM), інтеграції, боти, а останнім часом — AI-агенти, які беруть на себе рутину, що раніше тримали люди вручну.</p>
                    <p>Planfix — окрема історія: це система, з якою працюю на експертному рівні і яку знаю зсередини краще, ніж більшість українських інтеграторів.</p>
                  </div>
                  <div className="facts3 rv">
                    <div><b>2016</b><small>У CRM з</small></div>
                    <div><b>2019</b><small>CRMCUSTOMS з</small></div>
                    <div><b>300+</b><small>Проєктів</small></div>
                  </div>
                  <div className="sign rv">
                    <div><span className="n">Максим Ткаченко</span><small>Засновник CRMCUSTOMS</small></div>
                    <a className="btn" href={`/${lang}/news/stattya-v-ofitsiynomu-blozi-planfix`}>📰 Гостьова стаття в блозі Planfix <span>›</span></a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 03 partnership */}
          <section className="sec" id="s3">
            <Left n="03" label="Розділ 03 · Підхід" title="Партнерство, а не підряд" text="Ми свідомо не працюємо за схемою «клієнт ставить задачу — підрядник виконує». Найкращі рішення народжуються не з готового ТЗ, а з розмови: що насправді гальмує бізнес, і що варто побудувати, щоб стало помітно краще." />
            <div className="right">
              <div className="hdr2 wipe"><span>Принципи роботи</span><span>PR-01 … PR-04</span></div>
              <div className="principles rv">
                {PRINCIPLES.map(([t, d], i) => (
                  <div key={t}><i>0{i + 1}</i><h3>{t}</h3><p>{d}</p></div>
                ))}
              </div>
            </div>
          </section>

          {/* 04 cta */}
          <section className="sec" id="s4">
            <Left n="04" dark label="Розділ 04 · Старт" title="Почнемо з розмови" text="Розкажіть, що зараз гальмує бізнес. Оберіть зручний спосіб." />
            <div className="right">
              <div className="hdr2 wipe"><span>Два шляхи</span><span>GO-01 · GO-02</span></div>
              <div className="fin rv">
                <div>
                  <span className="lbl">GO-01 · Передзвонимо</span>
                  <h3>Безкоштовна консультація</h3>
                  <p>Залиште ім&apos;я та телефон — ми передзвонимо найближчим часом.</p>
                  <CallbackFormDialog
                    title="Безкоштовна консультація"
                    description="Залиште ім'я та телефон — ми передзвонимо найближчим часом."
                    buttonText="Безкоштовна консультація"
                    trigger={<button className="bbtn">Залишити контакт ›</button>}
                  />
                </div>
                <div>
                  <span className="lbl">GO-02 · Календар</span>
                  <h3>Записатися на 30 хвилин</h3>
                  <p>Оберіть вільний слот — зустріч у Google Meet, посилання прийде на пошту.</p>
                  <BookingButton size="lg" className="text-base px-6 py-5 h-auto">Обрати час</BookingButton>
                </div>
              </div>
            </div>
          </section>
        </div>
    </div>
  )
}
