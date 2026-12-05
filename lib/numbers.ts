import data from "../data/numbers.json"
import type { JapaneseNumber } from "../types"
export const numbers: readonly JapaneseNumber[] = data
export const getNumber = (value: number) =>
  numbers.find((n) => n.value === value)
export function randomNumber(previous?: number): JapaneseNumber {
  const choices = numbers.filter((n) => n.value !== previous)
  return choices[Math.floor(Math.random() * choices.length)]
}
