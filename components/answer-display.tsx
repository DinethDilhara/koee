"use client"
import { motion, useReducedMotion } from "motion/react"
import { Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { JapaneseNumber } from "../types"
export function AnswerDisplay({
  number,
  replay,
  isReplaying,
}: {
  number: JapaneseNumber
  replay: () => void
  isReplaying: boolean
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="answer"
      initial={{ opacity: 0, y: reduced ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="answer-number">{number.value}</div>
      <div className="answer-reading">
        <p lang="ja" className="kanji">
          {number.kanji}
        </p>
        <p lang="ja">{number.hiragana}</p>
        <p className="romaji">{number.romaji}</p>
      </div>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={
          isReplaying ? "Replaying pronunciation" : "Replay pronunciation"
        }
        aria-busy={isReplaying}
        disabled={isReplaying}
        onClick={replay}
      >
        <Volume2 />
      </Button>
    </motion.div>
  )
}
