"use client"
import { useEffect, useRef, useState } from "react"
import { Volume2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Settings } from "../types"
export function SettingsDialog({
  open,
  close,
  settings,
  update,
  voices,
  preview,
  cancel,
}: {
  open: boolean
  close: () => void
  settings: Settings
  update: (s: Settings) => void
  voices: SpeechSynthesisVoice[]
  preview: (end: () => void, error: (s: string) => void) => void
  cancel: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState("")
  const voiceOptions = [
    { value: "", label: "Recommended voice" },
    ...voices.map((voice) => ({
      value: voice.voiceURI,
      label: `${voice.name}${voice.localService ? " · On device" : ""}`,
    })),
  ]
  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])
  function finish() {
    cancel()
    setPlaying(false)
    setError("")
    close()
  }
  function change(patch: Partial<Settings>) {
    cancel()
    setPlaying(false)
    setError("")
    update({ ...settings, ...patch })
  }
  return (
    <dialog
      ref={dialog}
      className="settings-dialog"
      aria-labelledby="settings-title"
      onCancel={(e) => {
        e.preventDefault()
        finish()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) finish()
      }}
    >
      <header className="header settings-header">
        <span className="wordmark">
          koee<span className="wordmark-dot">.</span>
        </span>
        <Button
          variant="ghost"
          className="settings-trigger"
          size="icon-lg"
          aria-label="Close settings"
          onClick={finish}
        >
          <X />
        </Button>
      </header>
      <div className="settings-content">
        <section className="settings-panel" aria-labelledby="settings-title">
          <h2 id="settings-title">Settings</h2>
          <fieldset>
            <legend>Answer reveal</legend>
            <div className="segmented">
              {(["manual", "automatic"] as const).map((mode) => (
                <button
                  key={mode}
                  aria-pressed={settings.revealMode === mode}
                  onClick={() => change({ revealMode: mode })}
                >
                  {mode === "manual" ? "Manual" : "Automatic"}
                </button>
              ))}
            </div>
            <p className="field-help">
              {settings.revealMode === "manual"
                ? "Reveal when you press Finished."
                : "Delay starts after speech ends."}
            </p>
          </fieldset>
          {settings.revealMode === "automatic" && (
            <fieldset>
              <legend>Reveal delay</legend>
              <div className="segmented">
                {([2, 3] as const).map((delay) => (
                  <button
                    key={delay}
                    aria-pressed={settings.delay === delay}
                    onClick={() => change({ delay })}
                  >
                    {delay} seconds
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <div className="field">
            <label htmlFor="japanese-voice">Japanese voice</label>
            <Select
              items={voiceOptions}
              value={
                voices.some((v) => v.voiceURI === settings.voiceURI)
                  ? settings.voiceURI
                  : ""
              }
              onValueChange={(value) => {
                if (value !== null) change({ voiceURI: value })
              }}
              modal={false}
            >
              <SelectTrigger
                id="japanese-voice"
                className="voice-select-trigger"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                container={dialog}
                className="voice-select-content"
                align="start"
                alignItemWithTrigger={false}
              >
                {voiceOptions.map((voice) => (
                  <SelectItem key={voice.value} value={voice.value}>
                    {voice.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {voices.length === 0 && (
            <p className="field-help">
              No Japanese voices loaded. Enable a Japanese voice in your
              device’s speech settings.
            </p>
          )}
          <label className="field">
            Pronunciation speed{" "}
            <span className="speed-value">{settings.rate.toFixed(2)}×</span>
            <input
              type="range"
              min="0.5"
              max="1.25"
              step="0.05"
              value={settings.rate}
              onChange={(e) => change({ rate: Number(e.target.value) })}
            />
            <span className="range-labels">
              <span>Slower</span>
              <span>Faster</span>
            </span>
          </label>
          <Button
            variant="ghost"
            className="preview-button"
            disabled={playing}
            onClick={() => {
              setError("")
              setPlaying(true)
              preview(
                () => setPlaying(false),
                (message) => {
                  setPlaying(false)
                  setError(message)
                }
              )
            }}
          >
            <Volume2 />
            {playing ? "Playing…" : "Preview voice"}
          </Button>
          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}
          <Button className="practice-button done-button" onClick={finish}>
            Done
          </Button>
        </section>
      </div>
    </dialog>
  )
}
