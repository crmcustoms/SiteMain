import { JetBrains_Mono } from "next/font/google"
import { CallbackFormDialog } from "@/components/callback-form-dialog"
import { ContactFormDialog } from "@/components/contact-form-dialog"
import { BookingButton } from "@/components/booking-button"
import QuizSection from "@/components/landing/quiz-section"
import BlueprintHero from "./hero"
import { BlueprintEffects, Faq, HelpTabs, Reviews } from "./interactive"
import "./blueprint.css"

const mono = JetBrains_Mono({ subsets: ["latin", "cyrillic"], weight: ["400", "500", "700", "800"], variable: "--font-bp", display: "swap" })

type Case = { title: string; slug: string; tags: string[]; date: string }

const VIDEOS = [
  { title: "Швидкий запуск продажів з мінімальним бюджетом за три дні", url: "https://youtu.be/qY1S7pJBw4k", img: "/images/herosektion.png" },
  { title: "Зустріч сама пишеться в картку CRM — інтеграція MeetLogNet і PlanFix", url: "https://youtu.be/q2yXqcSAyt8", img: "/images/case-studies/meetlognet-cover.jpg" },
  { title: "Planfix для відеопродакшн-студії: етапи, техніка і прибуток в одній системі", url: "https://youtu.be/TAoG8DX7d2w", img: "/images/case-studies/planfix-dlya-videoprodakshn-studii-cover.png" },
]
const LOGOS = [2, 5, 6, 7, 9, 10, 11, 13, 14, 21, 24]
const PLANS = [
  { code: "PR-01", name: "СТАРТ", cost: "від 25 000 ₴", term: "2–4 тижні", d: "Базове впровадження для швидкого старту", cta: "Почати з 25К",
    li: ["Обов'язковий аудит", "Підбір CRM під ваш бізнес", "Налаштування воронок та статусів", "Налаштування полів та карток", "До 3 базових інтеграцій", "Базові автоматизації", "Вебінар для команди (1–2 години)", "Тиждень технічної підтримки"],
    for: "Малий бізнес до 20 осіб, перше впровадження CRM" },
  { code: "PR-02", name: "ПРОФЕСІЙНИЙ", cost: "від 70 000 ₴", term: "1–2 місяці", d: "Повне впровадження з автоматизацією", cta: "Обговорити проєкт", pop: true,
    li: ["Глибокий аудит бізнес-процесів (2–3 дні)", "CRM впровадження під ключ", "До 7 інтеграцій", "n8n автоматизація", "Налаштування логіки роботи команди", "Вебінар для команди (4–8 годин)", "Місяць технічної підтримки", "Документація (за потребою)"],
    for: "Середній бізнес 20–100 осіб, потрібна автоматизація рутини" },
  { code: "PR-03", name: "ІНДИВІДУАЛЬНИЙ", cost: "від 120 000 ₴", term: "від 2 місяців", d: "Комплексні рішення для складних завдань", cta: "Розрахувати вартість",
    li: ["Передпроєктне дослідження", "Детальний аналіз бізнес-процесів", "Визначення точок автоматизації", "Повне впровадження", "Кастомна розробка модулів", "Необмежені інтеграції", "AI в бізнес-процеси", "Складні n8n сценарії", "Виділений менеджер проєкту", "3 місяці технічної підтримки", "Повна документація"],
    for: "Унікальні процеси, багато інтеграцій, потрібна розробка" },
]
const RAIL = [["CRM", "01"], ["HELP", "02"], ["WHO", "03"], ["PRICE", "04"], ["AUDIT", "05"], ["QUIZ", "06"], ["REV", "07"], ["FAQ", "08"], ["BOOK", "09"]]

function Consult({ label, className = "bbtn" }: { label: string; className?: string }) {
  return (
    <CallbackFormDialog
      trigger={<button className={className}>{label} ›</button>}
      title="Безкоштовна консультація"
      description="Залиште ім'я та телефон — ми передзвонимо найближчим часом."
      buttonText="Безкоштовна консультація"
    />
  )
}

function Left({ n, title, text, dark, label }: { n: string; title: string; text: string; dark?: boolean; label?: string }) {
  return (
    <div className={dark ? "left dark" : "left"}>
      <div className="sticky">
        <div className="lbl">{label || `Розділ ${n}`}</div>
        <div className="num rv">{n}</div>
        <h2 className="rv">{title}</h2>
        <p className="rv">{text}</p>
        <div className="bar2 rv" style={{ marginTop: 24 }}><i /><i /></div>
      </div>
    </div>
  )
}

export default function BlueprintHome({ lang, recentCases }: { lang: string; recentCases: Case[] }) {
  return (
    <div className={`bp no-js ${mono.variable}`}>
      <BlueprintEffects />
      <aside className="rail-col">
        <div className="rail">
          <a className="logo" href="#s1" aria-label="На початок">C<b>C</b></a>
          <div className="dots" />
          <nav aria-label="Розділи головної">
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
          <span className="v">Офіційна документація CRMCUSTOMS</span>
        </div>
      </aside>

      <div className="bp-main">
        <BlueprintHero />

        {/* 01.1 recent cases, videos, logos */}
        <section className="sec" style={{ minHeight: "auto" }}>
          <div className="left dark">
            <div className="lbl" style={{ color: "var(--y)" }}>01.1 · Останні кейси</div>
            <h2>Що ми вже зібрали</h2>
            <p>Реальні проєкти з датами. Кожен кейс — окреме креслення системи клієнта.</p>
            <div style={{ marginTop: 22 }}><a className="btn" href={`/${lang}/cases`}>Всі кейси <span>→</span></a></div>
            <div className="dotgrid w" style={{ position: "absolute", left: 40, bottom: 40, width: 170, height: 60 }} />
          </div>
          <div className="right" style={{ paddingTop: 70 }}>
            <div className="hdr2 wipe"><span>Журнал проєктів</span><span>CS-01 … CS-0{Math.max(1, recentCases.length)}</span></div>
            {recentCases.length > 0 && (
              <div className="cases rv">
                {recentCases.map((c, i) => (
                  <a key={c.slug} href={`/${lang}/cases/${c.slug}`}>
                    <span className="date">{c.date}</span>
                    <span className="n">0{i + 1}</span>
                    <h4>{c.title}</h4>
                    <span className="tags">{c.tags.join(" · ")}</span>
                  </a>
                ))}
              </div>
            )}
            <div className="vcases rv">
              {VIDEOS.map((v) => (
                <a key={v.url} href={v.url} target="_blank" rel="noopener noreferrer">
                  <div className="th">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.img} alt="" loading="lazy" /><span className="play">▶</span>
                  </div>
                  <b>{v.title}</b>
                </a>
              ))}
            </div>
            <div className="logos rv">
              <span className="tag">З ЧИМ ПРАЦЮЄМО</span>
              <div className="track">
                {[...LOGOS, ...LOGOS].map((n, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={`/images/logo_servises/${n}.png`} alt="" loading="lazy" />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 02 how we help */}
        <section className="sec" id="s2">
          <Left n="02" title="Як ми допомагаємо з CRM" text="Незалежно від того, чи тільки починаєте з CRM чи вже її використовуєте — у нас є рішення для вас." />
          <div className="right">
            <div className="hdr2 wipe"><span>Три сценарії</span><span>HW-01 … HW-03</span><span className="end">Оберіть свій</span></div>
            <HelpTabs />
            <div className="ctabar rv">
              <div className="t"><b>Отримайте аудит вашої CRM</b><small>Проаналізуємо вашу поточну систему та покажемо, як збільшити продажі на 30–50%.</small></div>
              <ContactFormDialog
                trigger={<button className="bbtn">Замовити аудит ›</button>}
                title="Замовити аудит CRM"
                description="Залиште свої контактні дані, і наш спеціаліст зв'яжеться з вами протягом робочого дня"
                formType="audit_crm"
                buttonText="Відправити"
                dict={undefined}
              />
            </div>
          </div>
        </section>

        {/* 03 founder */}
        <section className="sec" id="s3">
          <Left n="03" dark title="Хто за CRMCUSTOMS" text="Партнерство, а не підрядник. Розвиток разом." />
          <div className="right">
            <div className="hdr2 wipe"><span>Автор системи</span><span>LONG_TERM_PARTNERSHIP</span></div>
            <div className="founder">
              <figure className="photo rv" data-par>
                <span className="corner" style={{ left: -3, top: -3, borderRight: 0, borderBottom: 0 }} />
                <span className="corner" style={{ right: -3, bottom: -3, borderLeft: 0, borderTop: 0 }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/Tkachenko.jpg" alt="Максим Ткаченко, засновник CRMCUSTOMS" loading="lazy" />
                <figcaption className="cap"><span>FD-03 · Засновник</span><span>10+ років</span></figcaption>
              </figure>
              <div>
                <p className="quote rv">Я не виконую технічне завдання. Спочатку розбираюсь, що насправді <mark>гальмує бізнес</mark> — і тільки тоді кажу, що варто будувати.</p>
                <p className="quote rv">CRM, AI-агенти чи сайт — це інструменти, а не мета. Мета — щоб стало <mark>помітно краще</mark>, а не щоб здати проєкт за актом.</p>
                <p className="rv" style={{ marginTop: 22, fontSize: 14, lineHeight: 1.6 }}>Якщо після запуску з&apos;являється нова ідея, що варто автоматизувати — це нормально. <b style={{ background: "var(--y)", padding: "0 4px" }}>Саме так і працює партнерство:</b> не одне ТЗ, а розвиток разом.</p>
                <div className="pillars rv">
                  <div><b>01</b>Розмова, а не бриф на підпис</div>
                  <div><b>02</b>Рішення маленькими кроками, а не один великий проєкт</div>
                  <div><b>03</b>На зв&apos;язку і після здачі проєкту</div>
                </div>
                <div className="sign rv">
                  <div><span className="n">Максим Ткаченко</span><small>Засновник CRMCUSTOMS · 10+ років у CRM та автоматизації</small></div>
                  <span style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
                    <a className="btn" href={`/${lang}/news/stattya-v-ofitsiynomu-blozi-planfix`}>📰 Гостьова стаття в блозі Planfix <span>›</span></a>
                    <a className="btn" href={`/${lang}/about`}>Дізнатись більше <span>›</span></a>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04 pricing */}
        <section className="sec" id="s4">
          <Left n="04" label="Розділ 04 · Ціноутворення" title="Скільки це коштує?" text="Кожне впровадження CRM — унікальне. Без попереднього вивчення бізнес-процесів неможливо коректно оцінити обсяг робіт і назвати точну ціну. Але щоб у вас було розуміння порядку цифр — ось базові варіанти." />
          <div className="right">
            <div className="hdr2 wipe"><span>Специфікація пакетів</span><span>PR-01 … PR-03</span></div>
            <div className="plans">
              {PLANS.map((p, i) => (
                <article key={p.code} className={`plan rv${p.pop ? " pop" : ""}`} style={{ transitionDelay: `${i * 0.08}s` }}>
                  {p.pop && <span className="badge">Найпопулярніший варіант</span>}
                  <div className="h"><span>{p.code}</span><b>●</b></div>
                  <div className="p"><h3>{p.name}</h3><div className="cost">{p.cost.replace(" ₴", " ")}<span className="uah">₴</span></div><span className="term">{p.term}</span><p className="d">{p.d}</p></div>
                  <ul>{p.li.map((x) => <li className="check" key={x}>{x}</li>)}</ul>
                  <div className="for"><b>ДЛЯ КОГО</b>{p.for}</div>
                  <div className="go"><Consult label={p.cta} /></div>
                </article>
              ))}
            </div>
            <div className="mini rv">
              <div><div className="lbl">Що якщо бюджет дуже обмежений?</div><div style={{ fontSize: 12, margin: "6px 0 2px" }}>Ми можемо налаштувати базову систему від</div><div className="c">5 000 <span className="uah">₴</span></div></div>
              <div className="l"><div className="check">Налаштування статусів та полів</div><div className="check">1–2 прості автоматизації</div><div className="check">3 дні підтримки в чаті</div><div className="check">30-хвилинний вебінар</div></div>
              <Consult label="Консультація" />
              <div className="warn"><b>ВАЖЛИВО:</b> це технічне налаштування без аудиту. Підходить, якщо у вас немає досвіду роботи в CRM і дуже прості процеси. Або є готова CRM і теж нескладно.</div>
            </div>
          </div>
        </section>

        {/* 05 audit */}
        <section className="sec" id="s5">
          <Left n="05" dark title="Чому аудит або дослідження процесів важливе" text="Для якісного впровадження потрібні двоє." />
          <div className="right">
            <div className="hdr2 wipe"><span>// Взаємодія</span><span>AUDIT · ● ACTIVE</span></div>
            <div className="duo rv">
              <div><div className="who">ВИ</div><p style={{ marginTop: 8, fontSize: 14 }}>знаєте свої бізнес-процеси</p></div>
              <div className="plus">+</div>
              <div style={{ background: "var(--y)" }}><div className="who">МИ</div><p style={{ marginTop: 8, fontSize: 14 }}>знаємо, як їх покласти на систему</p></div>
            </div>
            <div className="archfig">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="img rv" data-par><img src="/images/arcitect.jpg" alt="Архітектор і власник обговорюють проєкт" loading="lazy" /></div>
              <div className="note rv">
                <q>Разом створюємо правильне технічне завдання. Це як з проєктом будинку: архітектор має знати, що хоче власник, а власник має почути, що можливо технічно.</q>
                <div className="needget">
                  <div><h5>НЕОБХІДНЕ</h5><div className="check">2 години часу</div><div className="check">Розуміння своїх процесів</div><div className="check">Відповідальна особа з повноваженнями</div></div>
                  <div><h5>ОТРИМУЄТЕ</h5><div className="check">Технічне завдання</div><div className="check">Точний кошторис</div><div className="check">Roadmap впровадження</div><div className="check">Розуміння термінів</div></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 06 quiz (existing logic, embedded) */}
        <section className="sec" id="s6">
          <Left n="06" title="Діагностика — квіз" text="Якщо ви цінуєте свій час і хочете, щоб ми знали про вас трішки більше." />
          <div className="right">
            <div className="hdr2 wipe"><span>// Діагностика</span><span>QZ-06</span></div>
            <div className="rv"><QuizSection embedded /></div>
          </div>
        </section>

        {/* 07 reviews */}
        <section className="sec" id="s7">
          <Left n="07" dark title="Відгуки наших клієнтів" text="Що кажуть про нас керівники компаній, які вже впровадили наші рішення." />
          <div className="right">
            <div className="hdr2 wipe"><span>Акти прийняття</span><span>RV-01 … RV-08</span></div>
            <Reviews />
          </div>
        </section>

        {/* 08 faq */}
        <section className="sec" id="s8">
          <Left n="08" title="FAQ" text="Закриваємо всі сумніви та заперечення." />
          <div className="right">
            <div className="hdr2 wipe"><span>Примітки до креслення</span><span>FQ · 25 відповідей</span></div>
            <Faq />
          </div>
        </section>

        {/* 09 booking */}
        <section className="sec" id="s9">
          <Left n="09" dark title="Готові обговорити ваш проєкт?" text="Оберіть зручний час для безкоштовної консультації." />
          <div className="right">
            <div className="hdr2 wipe"><span>Бронювання</span><span>BK-09 · Google Meet</span></div>
            <div className="book rv">
              <div className="info">
                <p>Це форма за типом сервісу Calendly: вона інтегрована з нашими календарями і показує справжні вільні слоти. Тому сміливо обирайте зручний для вас час — у нас у системі та в календарі одразу зʼявиться заброньована зустріч. А якщо залишите email, посилання на зустріч одразу надійде вам на пошту.</p>
                <div className="facts">
                  <div><i>01</i><span><b>Зручний час</b><small>Оберіть будь-який вільний слот</small></span></div>
                  <div><i>02</i><span><b>30 хвилин</b><small>Достатньо для обговорення ідей</small></span></div>
                  <div><i>03</i><span><b>Google Meet</b><small>Посилання після підтвердження</small></span></div>
                </div>
              </div>
              <div className="go">
                <div className="big">Безкоштовна консультація · 30 хвилин</div>
                <BookingButton size="lg" className="text-base px-8 py-6 h-auto">Записатися на консультацію</BookingButton>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
