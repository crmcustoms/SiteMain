"use client"

import { useEffect, useState } from "react"

type Net = { id: string; label: string; href: (u: string, t: string) => string; icon: JSX.Element }

const svg = (d: string) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d={d} /></svg>
)

const NETS: Net[] = [
  {
    id: "telegram", label: "Telegram",
    href: (u, t) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}`,
    icon: svg("M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5L20.6 3c.9-.3 1.6.2 1.3 1.3Z"),
  },
  {
    id: "viber", label: "Viber",
    href: (u, t) => `viber://forward?text=${encodeURIComponent(`${t} ${u}`)}`,
    icon: svg("M12 2C6.9 2 3 5.3 3 10.4c0 2.8 1.2 5 3.2 6.5V21l3.4-2c.8.2 1.6.3 2.4.3 5.1 0 9-3.3 9-8.4S17.1 2 12 2Zm4.6 12.1c-.2.6-1.2 1.1-1.7 1.1-.4 0-.9.1-3-.8-2.5-1.1-4.1-3.7-4.2-3.9-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.2.1.6-.1 1.2Z"),
  },
  {
    id: "facebook", label: "Facebook",
    href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`,
    icon: svg("M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.6V13h2.7v8h3.2Z"),
  },
  {
    id: "linkedin", label: "LinkedIn",
    href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}`,
    icon: svg("M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4V9.5Z"),
  },
]

function track(net: string, url: string) {
  try {
    const w = window as unknown as { dataLayer?: unknown[] }
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push({ event: "share", method: net, content_url: url })
  } catch {}
}

/** Share buttons. Plain links (no third-party scripts). `compact` = icon row under the title. */
export default function Share({ url, title, compact = false }: { url?: string; title: string; compact?: boolean }) {
  const [href, setHref] = useState(url || "")
  const [copied, setCopied] = useState(false)
  const [native, setNative] = useState(false)

  useEffect(() => {
    if (!url) setHref(window.location.href.split("#")[0])
    setNative(typeof navigator !== "undefined" && typeof navigator.share === "function" && window.matchMedia("(max-width: 900px)").matches)
  }, [url])

  const copy = async () => {
    track("copy", href)
    try { await navigator.clipboard.writeText(href) } catch {
      const ta = document.createElement("textarea"); ta.value = href; document.body.appendChild(ta); ta.select()
      try { document.execCommand("copy") } catch {} ta.remove()
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  const shareNative = async () => {
    track("native", href)
    try { await navigator.share({ title, url: href }) } catch {}
  }

  return (
    <div className={compact ? "shr shr--c" : "shr"} id={compact ? undefined : "share"}>
      {!compact && <div className="shr-h">Поділитися</div>}
      <div className="shr-row">
        {native && (
          <button type="button" className="shr-b shr-b--main" onClick={shareNative} aria-label="Поділитися">
            {svg("M18 16.1c-.8 0-1.5.3-2 .8l-7.1-4.2c.1-.2.1-.5.1-.7s0-.5-.1-.7L16 7.2c.5.5 1.2.8 2 .8 1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3c0 .2 0 .5.1.7L8 9.8C7.5 9.3 6.8 9 6 9c-1.7 0-3 1.3-3 3s1.3 3 3 3c.8 0 1.5-.3 2-.8l7.1 4.2c-.1.2-.1.4-.1.6 0 1.6 1.3 2.9 2.9 2.9s2.9-1.3 2.9-2.9-1.2-2.9-2.8-2.9Z")}
            <span>Поділитися</span>
          </button>
        )}
        {NETS.map((n) => (
          <a
            key={n.id}
            className="shr-b"
            href={n.href(href, title)}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label={`Поділитися в ${n.label}`}
            title={n.label}
            onClick={() => track(n.id, href)}
          >
            {n.icon}{!compact && <span>{n.label}</span>}
          </a>
        ))}
        <button type="button" className="shr-b" onClick={copy} aria-label="Скопіювати посилання" title="Скопіювати посилання">
          {svg("M10.6 13.4a1 1 0 0 1 0-1.4l3.3-3.3a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0Zm-2.8 5.7a4.5 4.5 0 0 1-3.2-7.7l2.1-2.1a1 1 0 1 1 1.4 1.4L6 12.8a2.5 2.5 0 0 0 3.5 3.5l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a4.5 4.5 0 0 1-3.1 1.4Zm8.4-6.1a1 1 0 0 1-.7-1.7l2.1-2.1A2.5 2.5 0 0 0 14.1 5.7L12 7.8a1 1 0 0 1-1.4-1.4l2.1-2.1a4.5 4.5 0 0 1 6.4 6.4L17 12.7a1 1 0 0 1-.8.3Z")}
          {(!compact || copied) && <span aria-live="polite">{copied ? "Скопійовано" : "Посилання"}</span>}
        </button>
      </div>
    </div>
  )
}
