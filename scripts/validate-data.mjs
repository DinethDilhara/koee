import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
const numbers = JSON.parse(
  readFileSync(new URL("../data/numbers.json", import.meta.url), "utf8")
)
assert.equal(numbers.length, 260)
assert.equal(new Set(numbers.map((n) => n.value)).size, 260)
for (let i = 0; i < 260; i++) {
  const n = numbers[i]
  assert.equal(n.id, i + 1)
  assert.equal(n.value, i + 1)
  assert.match(n.kanji, /^[一二三四五六七八九十百]+$/)
  assert.match(n.hiragana, /^[ぁ-ゖ]+$/)
  assert.match(n.romaji, /^[a-z]+(?: [a-z]+)*$/)
}
const cases = {
  4: ["四", "よん", "yon"],
  7: ["七", "なな", "nana"],
  9: ["九", "きゅう", "kyuu"],
  10: ["十", "じゅう", "juu"],
  14: ["十四", "じゅうよん", "juu yon"],
  20: ["二十", "にじゅう", "nijuu"],
  99: ["九十九", "きゅうじゅうきゅう", "kyuujuu kyuu"],
  100: ["百", "ひゃく", "hyaku"],
  101: ["百一", "ひゃくいち", "hyaku ichi"],
  147: ["百四十七", "ひゃくよんじゅうなな", "hyaku yonjuu nana"],
  200: ["二百", "にひゃく", "ni hyaku"],
  260: ["二百六十", "にひゃくろくじゅう", "ni hyaku rokujuu"],
}
for (const [value, expected] of Object.entries(cases)) {
  const n = numbers[Number(value) - 1]
  assert.deepEqual([n.kanji, n.hiragana, n.romaji], expected)
}
console.log(
  "Validated all 260 unique sequential numbers and cardinal-reading boundary fixtures. Irregular hundreds (300, 600, 800) are outside the supported range."
)
