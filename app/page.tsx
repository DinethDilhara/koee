"use client"

import Link from "next/link"
import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import dynamic from "next/dynamic"
import { AnswerDisplay } from "@/components/answer-display"
import { PracticeControls } from "@/components/practice-controls"
import { SettingsDialog } from "@/components/settings-dialog"
import { useSettings } from "@/hooks/use-settings"
import { usePractice } from "@/hooks/use-practice"

const Orb = dynamic(() => import("@/components/ui/orb").then((m) => m.Orb), {
  ssr: false,
})

const statuses = {
  idle: "Ready to practice",
  speaking: "Listen carefully",
  thinking: "Recall the number",
  revealed: "Answer",
  error: "Audio unavailable",
}

export default function Page() {
  const { settings, update } = useSettings()
  const practice = usePractice(settings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  return (
    <div className="app-shell">
      <header className="header">
        <Link className="wordmark" href="/" aria-label="KOEE home">
          koee<span className="wordmark-dot">.</span>
        </Link>
        <Button
          variant="ghost"
          className="settings-trigger"
          aria-label="Settings"
          onClick={() => {
            practice.reset()
            setSettingsOpen(true)
          }}
        >
          <SlidersHorizontal />
        </Button>
      </header>
      <main className="practice">
        <div className={`orbit orbit-${practice.state}`} aria-hidden="true">
          <div className="orb-frame">
            <div className="orb-surface">
              <Orb
                colors={["#E5E7EB", "#9CA3AF"]}
                seed={3000}
                agentState={
                  practice.state === "speaking" || practice.isReplaying
                    ? "talking"
                    : practice.state === "thinking"
                      ? "thinking"
                      : null
                }
              />
            </div>
          </div>
        </div>
        <section className="practice-panel" aria-label="Number practice">
          <div aria-live="polite" aria-atomic="true">
            <p className={`status status-${practice.state}`}>
              {statuses[practice.state]}
            </p>
            <div className="answer-slot">
              {practice.state === "revealed" && practice.number ? (
                <AnswerDisplay
                  number={practice.number}
                  replay={practice.replay}
                  isReplaying={practice.isReplaying}
                />
              ) : practice.state === "error" ? (
                <p className="error-message" role="alert">
                  {practice.error}
                </p>
              ) : null}
            </div>
            {practice.state === "revealed" && practice.error && (
              <p className="error-message" role="alert">
                {practice.error}
              </p>
            )}
          </div>
          <PracticeControls
            state={practice.state}
            settings={settings}
            next={practice.next}
            reveal={practice.reveal}
          />
        </section>
      </main>
      <SettingsDialog
        open={settingsOpen}
        close={() => setSettingsOpen(false)}
        settings={settings}
        update={update}
        voices={practice.voices}
        preview={practice.preview}
        cancel={practice.cancel}
      />
    </div>
  )
}
