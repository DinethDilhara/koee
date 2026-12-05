"use client"

import { useEffect, useState } from "react"
import { defaults, readSettings, saveSettings } from "../lib/storage"
import type { Settings } from "../types"

export function useSettings() {
  const [settings, setSettings] = useState(defaults)
  useEffect(() => {
    // Hydrate browser-only preferences after the matching server/client initial render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(readSettings())
  }, [])
  function update(settings: Settings) {
    setSettings(settings)
    saveSettings(settings)
  }
  return { settings, update }
}
