"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Short silent loop in a "drawing" frame.
 * Poster and video load only near the viewport; reduced-motion / save-data users get the poster only.
 */
export default function ScreenVideo({ src, poster, code, caption, ratio }: { src: string; poster: string; code: string; caption: string; ratio?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [near, setNear] = useState(false)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !!conn?.saveData
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setNear(true)
        if (still) return
        setOn(true)
        v.play().catch(() => {})
      } else if (!v.paused) v.pause()
    }, { rootMargin: "300px" })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  return (
    <figure className="svid">
      <figcaption><span>{code}</span><span>{caption}</span></figcaption>
      <video ref={ref} poster={near ? poster : undefined} muted loop playsInline preload="none" aria-label={caption} style={ratio ? { aspectRatio: ratio } : undefined}>
        {on && <source src={`${src}.mp4`} type="video/mp4" />}
        {on && <source src={`${src}.webm`} type="video/webm" />}
      </video>
    </figure>
  )
}
