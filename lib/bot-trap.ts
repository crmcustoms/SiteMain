// Client-side bot trap: a hidden honeypot field + time since page load.
// The server (submitForm) silently drops submissions that fill the honeypot or come too fast.
const pageStart = typeof window !== "undefined" ? Date.now() : 0

export const HONEYPOT = "hp_site"

export function addBotTrap(fd: FormData) {
  const filled = typeof document !== "undefined" &&
    Array.from(document.querySelectorAll<HTMLInputElement>(`input[name="${HONEYPOT}"]`)).some(i => i.value.trim() !== "")
  fd.set(HONEYPOT, filled ? "1" : "")
  fd.set("hp_t", String(pageStart ? Date.now() - pageStart : 0))
  return fd
}
