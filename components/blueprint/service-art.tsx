// Three hero illustrations drawn on one grid: same window, same margins, no tilt.
// viewBox 400×220, window 16…384 × 14…206 — centred, so every slide sits in the same place.
import type { ReactNode } from "react"

const INK = "#141414"
const Y = "#FFBE1F"
const PAPER = "#F4F2EE"

const Box = ({ x, y, w, h, fill = "#fff" }: { x: number; y: number; w: number; h: number; fill?: string }) => (
  <rect x={x} y={y} width={w} height={h} fill={fill} stroke={INK} strokeWidth={1.5} />
)
const Txt = ({ x, y, children, size = 12, mid, bold, fill = INK }: { x: number; y: number; children: ReactNode; size?: number; mid?: boolean; bold?: boolean; fill?: string }) => (
  <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill} textAnchor={mid ? "middle" : "start"}>{children}</text>
)
const Tick = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y}l4 4 7-8`} fill="none" stroke={INK} strokeWidth={2} />
)

function Frame({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 220" role="img" aria-label={label} className="block w-full h-full" style={{ fontFamily: "inherit" }}>
      <Box x={16} y={14} w={368} h={192} />
      <rect x={16} y={14} width={368} height={28} fill={INK} />
      {[28, 42, 56].map((x, i) => <rect key={x} x={x} y={24} width={8} height={8} fill={i ? "#5A5853" : Y} />)}
      <Txt x={200} y={32} mid bold fill="#fff">{title}</Txt>
      {children}
    </svg>
  )
}

const STAGES = [
  { name: "Заявка", cards: ["18 000", "42 000"] },
  { name: "Рахунок", cards: ["35 000", "27 500"] },
  { name: "Оплата", cards: ["64 000", "31 000"] },
]
function Crm() {
  return (
    <Frame title="Воронка продажів" label="Воронка продажів у CRM: заявка, рахунок, оплата">
      {STAGES.map((s, i) => {
        const x = 28 + i * 118, paid = i === 2
        return (
          <g key={s.name}>
            <rect x={x} y={54} width={108} height={140} fill={PAPER} />
            <rect x={x} y={54} width={108} height={3} fill={paid ? Y : INK} />
            <Txt x={x + 54} y={74} mid bold>{s.name}</Txt>
            {s.cards.map((c, k) => {
              const y = 84 + k * 54
              return (
                <g key={c}>
                  <Box x={x + 8} y={y} w={92} h={46} fill={paid ? Y : "#fff"} />
                  <Txt x={x + 16} y={y + 19} bold>{c}<tspan dx={5} fontFamily="Arial, sans-serif" fontSize={11}>₴</tspan></Txt>
                  <rect x={x + 16} y={y + 30} width={44} height={4} fill={paid ? INK : "#CFCCC6"} />
                  {paid && <Tick x={x + 81} y={y + 32} />}
                </g>
              )
            })}
          </g>
        )
      })}
    </Frame>
  )
}

function Ai() {
  return (
    <Frame title="AI-агент" label="AI-агент відповідає клієнту і створює угоду, задачу та звіт">
      <Box x={28} y={54} w={244} h={36} fill={PAPER} />
      <Txt x={40} y={76}>Потрібна CRM для 12 людей</Txt>
      <Box x={128} y={102} w={244} h={36} fill={Y} />
      <Txt x={140} y={124} bold>Створив угоду і задачу</Txt>
      {["Угода", "Задача", "Звіт"].map((t, i) => {
        const x = 28 + i * 118
        return (
          <g key={t}>
            <Box x={x} y={154} w={108} h={40} />
            <Tick x={x + 14} y={174} />
            <Txt x={x + 36} y={178} bold>{t}</Txt>
          </g>
        )
      })}
    </Frame>
  )
}

const ROWS = [54, 104, 154]
function Integrations() {
  return (
    <Frame title="Інтеграції" label="CRM з'єднана із сайтом, Telegram, телефонією, складом, банком і доставкою">
      <path d="M124 74H146V174H124M124 124H160M276 74H254V174H276M276 124H240" fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="4 4" />
      {["Сайт", "Telegram", "Дзвінки"].map((t, i) => (
        <g key={t}><Box x={28} y={ROWS[i]} w={96} h={40} /><Txt x={76} y={ROWS[i] + 24} mid bold>{t}</Txt></g>
      ))}
      {["Склад", "Банк", "Доставка"].map((t, i) => (
        <g key={t}><Box x={276} y={ROWS[i]} w={96} h={40} /><Txt x={324} y={ROWS[i] + 24} mid bold>{t}</Txt></g>
      ))}
      <Box x={160} y={84} w={80} h={80} fill={Y} />
      <Txt x={200} y={131} mid bold size={20}>CRM</Txt>
    </Frame>
  )
}

export const SERVICE_ART = [Crm, Ai, Integrations]
