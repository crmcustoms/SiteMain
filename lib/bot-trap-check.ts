// Server-side half of the bot trap. Pure function so it can be tested without sending anything.
// Old cached pages send no hp_t, so a missing value is allowed.
export function isBotSubmission(fd: FormData): { bot: boolean; hpFilled: boolean; hpT: number | null } {
  const hpFilled = String(fd.get("hp_site") || "").trim() !== ""
  const raw = fd.get("hp_t")
  const hpT = raw === null ? null : Number(raw)
  const tooFast = hpT !== null && Number.isFinite(hpT) && hpT > 0 && hpT < 4000
  return { bot: hpFilled || tooFast, hpFilled, hpT }
}
