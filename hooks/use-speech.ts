"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { japaneseVoices, speechErrorMessage } from "../lib/speech"
import type { Settings } from "../types"

export function useSpeech() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const active = useRef<SpeechSynthesisUtterance | null>(null)
  const watchdog = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const cancel = useCallback(() => {
    clearTimeout(watchdog.current)
    if (active.current) {
      active.current.onend = null
      active.current.onerror = null
      active.current.onstart = null
      active.current = null
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const synth = window.speechSynthesis
      if (synth.speaking || synth.pending) synth.cancel()
    }
  }, [])
  useEffect(() => {
    if (!("speechSynthesis" in window)) return
    const synth = window.speechSynthesis
    const refresh = () => setVoices(japaneseVoices(synth))
    refresh()
    synth.addEventListener("voiceschanged", refresh)
    return () => {
      synth.removeEventListener("voiceschanged", refresh)
      cancel()
    }
  }, [cancel])
  const speak = useCallback(
    (
      text: string,
      settings: Settings,
      events: {
        start: () => void
        end: () => void
        error: (message: string) => void
      }
    ) => {
      cancel()
      if (!("speechSynthesis" in window)) {
        events.error(
          "This browser does not support speech. Try a browser with Japanese speech support."
        )
        return
      }
      const available = japaneseVoices(window.speechSynthesis)
      const voice =
        available.find((v) => v.voiceURI === settings.voiceURI) || available[0]
      if (!voice) {
        events.error(
          "No Japanese voice is available yet. Install a Japanese voice in your device’s speech settings, then try again."
        )
        return
      }
      const utterance = new SpeechSynthesisUtterance(text)
      let started = false
      active.current = utterance
      utterance.lang = "ja-JP"
      utterance.voice = voice
      utterance.rate = settings.rate
      utterance.pitch = 1
      utterance.volume = 1
      utterance.onstart = () => {
        started = true
        events.start()
      }
      utterance.onend = () => {
        clearTimeout(watchdog.current)
        active.current = null
        if (started) events.end()
        else
          events.error(
            "The voice ended without starting. Choose another Japanese voice in Settings and try again."
          )
      }
      utterance.onerror = (event) => {
        cancel()
        events.error(speechErrorMessage(event.error))
      }
      watchdog.current = setTimeout(() => {
        cancel()
        events.error("Audio did not finish. Please try again.")
      }, 20000)
      try {
        const synth = window.speechSynthesis
        // Keep both calls inside the button's user gesture for browser autoplay rules.
        if (synth.paused) synth.resume()
        synth.speak(utterance)
      } catch {
        cancel()
        events.error("Audio could not start. Please try again.")
      }
    },
    [cancel]
  )
  return { voices, speak, cancel }
}
