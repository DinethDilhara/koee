import type { Settings } from "../types"

export const defaults: Settings = {
  revealMode: "manual",
  delay: 2,
  voiceURI: "",
  rate: 0.85,
}
export function readSettings(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem("koee.settings") || "null")
    if (!s || typeof s !== "object") return defaults
    return {
      revealMode: s.revealMode === "automatic" ? "automatic" : "manual",
      delay: s.delay === 3 ? 3 : 2,
      voiceURI: typeof s.voiceURI === "string" ? s.voiceURI : "",
      rate:
        typeof s.rate === "number" &&
        Number.isFinite(s.rate) &&
        s.rate >= 0.5 &&
        s.rate <= 1.25
          ? s.rate
          : 0.85,
    }
  } catch {
    return defaults
  }
}
export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem("koee.settings", JSON.stringify(settings))
  } catch {
    /* Practice still works without storage. */
  }
}
