import { AudioLines, Check, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PracticeState, Settings } from "../types"
export function PracticeControls({
  state,
  settings,
  next,
  reveal,
}: {
  state: PracticeState
  settings: Settings
  next: () => void
  reveal: () => void
}) {
  const thinking = state === "thinking"
  const waiting = thinking && settings.revealMode === "automatic"
  const label =
    state === "speaking"
      ? "Speaking…"
      : waiting
        ? `Reveal in ${settings.delay}s…`
        : thinking
          ? "Finished"
          : state === "revealed"
            ? "Next number"
            : state === "error"
              ? "Try again"
              : "Tell me a number"
  return (
    <Button
      className="practice-button"
      disabled={state === "speaking" || waiting}
      onClick={thinking ? reveal : next}
    >
      {thinking ? (
        <Check />
      ) : state === "error" ? (
        <RotateCcw />
      ) : (
        <AudioLines />
      )}
      {label}
    </Button>
  )
}
