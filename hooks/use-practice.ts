"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { randomNumber } from "../lib/numbers"
import { useSpeech } from "./use-speech"
import type { JapaneseNumber, PracticeState, Settings } from "../types"

export function usePractice(settings: Settings) {
  const speech = useSpeech()
  const { cancel } = speech
  const [state, setState] = useState<PracticeState>("idle")
  const [number, setNumber] = useState<JapaneseNumber>()
  const [error, setError] = useState("")
  const [isReplaying, setIsReplaying] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const busy = useRef(false)

  const reset = useCallback(() => {
    clearTimeout(timer.current)
    cancel()
    busy.current = false
    setIsReplaying(false)
    setState("idle")
    setError("")
  }, [cancel])
  useEffect(() => () => clearTimeout(timer.current), [])
  function play(entry: JapaneseNumber) {
    clearTimeout(timer.current)
    busy.current = true
    setError("")
    setIsReplaying(false)
    setState("speaking")
    speech.speak(entry.hiragana, settings, {
      start: () => setState("speaking"),
      end: () => {
        busy.current = false
        setState("thinking")
        if (settings.revealMode === "automatic")
          timer.current = setTimeout(
            () => setState("revealed"),
            settings.delay * 1000
          )
      },
      error: (message) => {
        busy.current = false
        clearTimeout(timer.current)
        setError(message)
        setState("error")
      },
    })
  }

  function next() {
    if (busy.current && state !== "revealed") return
    const entry =
      state === "error" && number ? number : randomNumber(number?.value)
    setNumber(entry)
    play(entry)
  }
  return {
    state,
    number,
    error,
    isReplaying,
    voices: speech.voices,
    next,
    reset,
    reveal: () => {
      if (state === "thinking") {
        clearTimeout(timer.current)
        setState("revealed")
      }
    },
    replay: () => {
      if (!number || state !== "revealed" || busy.current) return
      busy.current = true
      setError("")
      setIsReplaying(true)
      speech.speak(number.hiragana, settings, {
        start: () => {},
        end: () => {
          busy.current = false
          setIsReplaying(false)
        },
        error: (message) => {
          busy.current = false
          setIsReplaying(false)
          setError(message)
        },
      })
    },
    preview: (onEnd: () => void, onError: (message: string) => void) =>
      speech.speak("ひゃくよんじゅうなな", settings, {
        start: () => {},
        end: onEnd,
        error: onError,
      }),
    cancel: speech.cancel,
  }
}
