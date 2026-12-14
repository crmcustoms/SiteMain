"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Short silent loop in a "drawing" frame.
 * Loads only when visible; reduced-motion / save-data users get the poster only.
 */
export default function ScreenVideo({ src, poster, code, caption, ratio }: { src: string; poster: string; code: string; caption: string; ratio?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setOn(true)
        v.play().catch(() => {})
      } else if (!v.paused) v.pause()
    }, { rootMargin: "200px" })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  return (
    <figure className="svid">
      <figcaption><span>{code}</span><span>{caption}</span></figcaption>
      <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-label={caption} style={ratio ? { aspectRatio: ratio } : undefined}>
        {on && <source src={`${src}.mp4`} type="video/mp4" />}
        {on && <source src={`${src}.webm`} type="video/webm" />}
      </video>
    </figure>
  )
}
