export type PracticeState =
  "idle" | "speaking" | "thinking" | "revealed" | "error"
export interface JapaneseNumber {
  id: number
  value: number
  kanji: string
  hiragana: string
  romaji: string
}
export interface Settings {
  revealMode: "manual" | "automatic"
  delay: 2 | 3
  voiceURI: string
  rate: number
}
