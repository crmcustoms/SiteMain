// Isometric line drawing of a CRM "exploded view": static SVG markup strings (no user input).
export const C = 0.866
export const S = 0.5
export const W = 320
export const D = 240
export const T = 14
const Y = "#FFBE1F"
const ST = 'stroke="#141414" stroke-width="1.3" stroke-linejoin="round"'

type Pt = [number, number]
const P = (u: number, v: number): Pt => [(u - v) * C, (u + v) * S]
const pts = (a: Pt[]) => a.map((p) => p.join(",")).join(" ")
const R = (x: number, y: number, w: number, h: number, f = "none", extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ST} ${extra}/>`
const L = (a: number, b: number, c: number, d: number, extra = "") =>
  `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" ${ST} ${extra}/>`

export function plate(flat: string, fills = ["#FAF9F6", "#E7E4DE", "#D6D2CA"]) {
  const a = P(0, 0), b = P(W, 0), c = P(W, D), e = P(0, D)
  const dn = (p: Pt): Pt => [p[0], p[1] + T]
  return (
    `<polygon points="${pts([e, c, dn(c), dn(e)])}" fill="${fills[1]}" ${ST}/>` +
    `<polygon points="${pts([b, c, dn(c), dn(b)])}" fill="${fills[2]}" ${ST}/>` +
    `<polygon points="${pts([a, b, c, e])}" fill="${fills[0]}" ${ST}/>` +
    `<g transform="matrix(${C},${S},${-C},${S},0,0)">${flat}</g>`
  )
}

export const ui = {
  base() {
    let s = R(16, 16, W - 32, D - 32) + R(30, 30, W - 60, D - 60, "none", 'stroke-dasharray="2 4"')
    ;[[40, D / 2 - 6], [W - 110, D / 2 - 6]].forEach(([x, y]) => (s += R(x, y, 70, 12, "none", 'rx="6"')))
    ;[[22, 22], [W - 22, 22], [W - 22, D - 22], [22, D - 22]].forEach(
      ([x, y]) => (s += `<circle cx="${x}" cy="${y}" r="5" fill="${Y}" ${ST}/>`),
    )
    return s
  },
  data() {
    let s = R(18, 18, W - 36, D - 36) + R(18, 18, W - 36, 22, "#E9E6E0")
    for (let i = 1; i < 7; i++) s += L(18, 40 + i * 24, W - 18, 40 + i * 24)
    ;[90, 170, 240].forEach((x) => (s += L(x, 18, x, D - 18)))
    return s + R(250, 52, 12, 14, Y) + R(250, 100, 12, 14, Y)
  },
  proc() {
    let s = ""
    const xs = [24, 96, 168, 240]
    xs.forEach((x, i) => {
      s += R(x, 90, 56, 56, i == 2 ? Y : "#fff")
      if (i < 3)
        s += L(x + 56, 118, xs[i + 1], 118) +
          `<path d="M${xs[i + 1] - 8} 113 L${xs[i + 1]} 118 L${xs[i + 1] - 8} 123" fill="none" ${ST}/>`
    })
    return s + `<path d="M196 40 L222 64 L196 88 L170 64 Z" fill="#fff" ${ST}/>` +
      L(52, 146, 52, 190) + L(52, 190, 268, 190) + L(268, 190, 268, 146, 'stroke-dasharray="4 4"')
  },
  integ() {
    let s = ""
    const cx = W / 2, cy = D / 2
    const n = [[50, 40], [W - 50, 40], [W - 50, D - 40], [50, D - 40], [cx, 24]]
    n.forEach(([x, y]) => (s += L(cx, cy, x, y, 'stroke-dasharray="5 4"')))
    n.forEach(([x, y]) => (s += R(x - 26, y - 14, 52, 28, "#fff")))
    return s + `<circle cx="${cx}" cy="${cy}" r="30" fill="${Y}" ${ST}/><circle cx="${cx}" cy="${cy}" r="14" fill="#fff" ${ST}/>`
  },
  face() {
    let s = R(12, 12, W - 24, D - 24, "#fff") + R(12, 12, W - 24, 22, "#141414") + R(12, 34, 58, D - 46, "#EDEAE4")
    for (let i = 0; i < 5; i++) s += R(22, 46 + i * 24, 38, 10, i == 1 ? Y : "#fff")
    ;[80, 160, 240].forEach((x, ci) => {
      s += R(x, 44, 68, 12, "#E7E4DE")
      for (let k = 0; k < 3 - (ci % 2); k++) s += R(x, 62 + k * 44, 68, 36, ci == 1 && k == 0 ? Y : "#fff")
    })
    return s
  },
  chart() {
    let s = R(16, 16, W - 32, D - 32, "#fff")
    ;[60, 110, 80, 150, 120, 170].forEach((h, i) => (s += R(36 + i * 44, D - 30 - h, 26, h, i == 5 ? Y : "#EDEAE4")))
    return s + L(28, D - 30, W - 28, D - 30)
  },
  bot() {
    let s = R(16, 16, W - 32, D - 32, "#fff")
    ;([[30, 30, 150, "#EDEAE4"], [W - 200, 80, 170, Y], [30, 130, 190, "#EDEAE4"], [W - 150, 180, 120, Y]] as [number, number, number, string][])
      .forEach(([x, y, w, f]) => (s += R(x, y, w, 30, f, 'rx="10"')))
    return s
  },
}
export type UiKey = keyof typeof ui

export const OX = -((W - D) / 2) * C
export const OY = -((W + D) / 2) * S
export const CORNERS: Pt[] = [P(0, 0), P(W, 0), P(W, D), P(0, D)].map(([x, y]) => [x + OX, y + OY])

const LAYERS: [string, UiKey, "L" | "R"][] = [
  ["Основа · сервер", "base", "L"],
  ["Дані · картки клієнтів", "data", "R"],
  ["Процеси · воронки", "proc", "L"],
  ["Інтеграції · API", "integ", "R"],
  ["Інтерфейс · команда", "face", "L"],
]
export const LAYER_COUNT = LAYERS.length

/** Full hero drawing. Layers, guides and screws are positioned later by the client animation. */
export function heroSvg() {
  let h = '<g data-guides>' + CORNERS.map(() => '<line stroke="#141414" stroke-dasharray="4 5"/>').join("") + "</g>"
  let feet = ""
  CORNERS.forEach(([x, y], i) => {
    if (!i) return
    feet += `<line x1="${x}" y1="${y + T}" x2="${x}" y2="${y + T + 36}" ${ST}/><ellipse cx="${x}" cy="${y + T + 38}" rx="12" ry="5" fill="#fff" ${ST}/><ellipse cx="${x}" cy="${y + T + 16}" rx="7" ry="3" fill="${Y}" ${ST}/>`
  })
  h += `<g data-feet>${feet}</g>`
  LAYERS.forEach(([name, key, side], i) => {
    const r = side === "R", an = r ? CORNERS[1] : CORNERS[3], cx = r ? 390 : -390, cy = an[1] - 10
    const n = String(i + 1).padStart(2, "0")
    h += `<g data-layer><g transform="translate(${OX},${OY})">${plate(ui[key]())}</g>` +
      `<g class="callout" style="opacity:0"><line x1="${an[0] + (r ? 6 : -6)}" y1="${an[1] + T / 2}" x2="${cx + (r ? -16 : 16)}" y2="${cy}" stroke="#141414" stroke-dasharray="3 3"/>` +
      `<circle cx="${cx}" cy="${cy}" r="15" fill="#141414"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="inherit">${n}</text>` +
      `<text x="${cx + (r ? -22 : 22)}" y="${cy - 22}" text-anchor="${r ? "end" : "start"}" font-size="11" font-weight="700" font-family="inherit">${name.toUpperCase()}</text></g></g>`
  })
  h += "<g data-screws>" + CORNERS.map(([x]) => `<g><line x1="${x}" y1="0" x2="${x}" y2="16" ${ST}/><path d="M${x - 7} 0 h14 v-6 h-14z" fill="#fff" ${ST}/></g>`).join("") + "</g>"
  return h
}

/** Small stack of plates for the "how we help" tabs. */
export function stackSvg(keys: UiKey[]) {
  const sc = 0.55
  return keys
    .map((k) => `<g class="ml"><g transform="translate(${OX * sc},${OY * sc + 60}) scale(${sc})">${plate(ui[k]())}</g></g>`)
    .join("")
}
