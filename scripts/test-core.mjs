import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { runInNewContext } from "node:vm"
import { test } from "node:test"
import ts from "typescript"
function load(path, globals = {}) {
  const url = new URL(path, import.meta.url)
  const source = ts.transpileModule(readFileSync(url, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText
  const exports = {}
  runInNewContext(source, { exports, require: createRequire(url), ...globals })
  return exports
}
test("random selection stays in range and excludes the previous value, including endpoints", () => {
  for (const random of [0, 0.5, 0.999999]) {
    const math = Object.create(Math)
    math.random = () => random
    const { randomNumber, getNumber } = load("../lib/numbers.ts", {
      Math: math,
    })
    for (let previous = 1; previous <= 260; previous++) {
      const n = randomNumber(previous)
      assert.notEqual(n.value, previous)
      assert.ok(n.value >= 1 && n.value <= 260)
    }
    assert.equal(getNumber(0), undefined)
    assert.equal(getNumber(261), undefined)
    assert.equal(getNumber(147).hiragana, "ひゃくよんじゅうなな")
  }
})
test("preferences recover from corrupt, invalid, and unavailable storage", () => {
  for (const value of [
    "{",
    "null",
    "3",
    '{"rate":10,"delay":99,"revealMode":"invalid","voiceURI":1}',
  ]) {
    const { readSettings } = load("../lib/storage.ts", {
      localStorage: { getItem: () => value },
    })
    assert.equal(
      JSON.stringify(readSettings()),
      '{"revealMode":"manual","delay":2,"voiceURI":"","rate":0.85}'
    )
  }
  const blocked = load("../lib/storage.ts", {
    localStorage: {
      getItem() {
        throw Error()
      },
      setItem() {
        throw Error()
      },
    },
  })
  assert.equal(blocked.readSettings().rate, 0.85)
  assert.doesNotThrow(() => blocked.saveSettings(blocked.defaults))
  let stored
  const working = load("../lib/storage.ts", {
    localStorage: {
      getItem: () => stored,
      setItem: (_, value) => {
        stored = value
      },
    },
  })
  const settings = {
    revealMode: "automatic",
    delay: 3,
    voiceURI: "japanese",
    rate: 1.1,
  }
  working.saveSettings(settings)
  assert.equal(JSON.stringify(working.readSettings()), JSON.stringify(settings))
})
test("voice selection only accepts Japanese and prioritizes native voices", () => {
  const { japaneseVoices } = load("../lib/speech.ts")
  const voices = japaneseVoices({
    getVoices: () => [
      { lang: "en-US", localService: true },
      { lang: "ja-JP", localService: false },
      { lang: "ja_JP", localService: true },
      { lang: "javanese", localService: true },
    ],
  })
  assert.equal(voices.length, 2)
  assert.equal(voices[0].lang, "ja_JP")
})

test("speech resumes a paused engine without canceling an empty queue", () => {
  const calls = []
  let utterance
  const synth = {
    paused: true,
    speaking: false,
    pending: false,
    getVoices: () => [{ lang: "ja-JP", voiceURI: "ja", localService: true }],
    cancel: () => calls.push("cancel"),
    resume: () => calls.push("resume"),
    speak: (value) => {
      calls.push("speak")
      utterance = value
    },
  }
  const speech = load("../lib/speech.ts")
  const hook = load("../hooks/use-speech.ts", {
    window: { speechSynthesis: synth },
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text
      }
    },
    setTimeout: () => 1,
    clearTimeout: () => {},
    require: (name) =>
      name === "react"
        ? {
            useCallback: (fn) => fn,
            useEffect: () => {},
            useRef: (value) => ({ current: value }),
            useState: (value) => [value, () => {}],
          }
        : speech,
  })
  const controller = hook.useSpeech()
  let ended = 0
  let message = ""
  const events = {
    start() {},
    end() {
      ended++
    },
    error(value) {
      message = value
    },
  }
  controller.speak("いち", { rate: 0.85, voiceURI: "" }, events)
  assert.deepEqual(calls, ["resume", "speak"])
  assert.equal(utterance.lang, "ja-JP")
  assert.equal(utterance.volume, 1)
  utterance.onend()
  assert.equal(ended, 0)
  assert.match(message, /without starting/)
  controller.speak("に", { rate: 0.85, voiceURI: "" }, events)
  utterance.onstart()
  utterance.onend()
  assert.equal(ended, 1)
  controller.speak("さん", { rate: 0.85, voiceURI: "" }, events)
  utterance.onerror({ error: "not-allowed" })
  assert.match(message, /Allow sound/)
})

for (const revealMode of ["manual", "automatic"]) {
  test(`replay preserves the revealed answer in ${revealMode} mode`, () => {
    const values = []
    let cursor = 0
    let events
    let speakCount = 0
    const timers = new Map()
    let timerId = 0
    const react = {
      useCallback: (fn) => fn,
      useEffect: () => {},
      useState(initial) {
        const index = cursor++
        if (!(index in values)) values[index] = initial
        return [
          values[index],
          (value) => {
            values[index] = value
          },
        ]
      },
      useRef(initial) {
        const index = cursor++
        if (!(index in values)) values[index] = { current: initial }
        return values[index]
      },
    }
    const entry = { value: 147, hiragana: "ひゃくよんじゅうなな" }
    const speech = {
      voices: [],
      cancel() {},
      speak(text, settings, handlers) {
        events = handlers
        speakCount++
      },
    }
    const { usePractice } = load("../hooks/use-practice.ts", {
      require: (name) =>
        name === "react"
          ? react
          : name === "../lib/numbers"
            ? { randomNumber: () => entry }
            : { useSpeech: () => speech },
      setTimeout: (callback) => {
        timers.set(++timerId, callback)
        return timerId
      },
      clearTimeout: (id) => timers.delete(id),
    })
    const render = () => {
      cursor = 0
      // This test supplies a deterministic React hook dispatcher above.
      // eslint-disable-next-line react-hooks/rules-of-hooks
      return usePractice({ revealMode, delay: 2, rate: 0.85, voiceURI: "" })
    }
    let practice = render()
    practice.next()
    events.start()
    events.end()
    practice = render()
    assert.equal(practice.state, "thinking")
    if (revealMode === "automatic") {
      assert.equal(timers.size, 1)
      const callback = [...timers.values()][0]
      timers.clear()
      callback()
    } else practice.reveal()
    practice = render()
    assert.equal(practice.state, "revealed")
    practice.replay()
    practice = render()
    assert.equal(practice.state, "revealed")
    assert.equal(practice.isReplaying, true)
    assert.equal(practice.number, entry)
    assert.equal(timers.size, 0)
    practice.replay()
    assert.equal(speakCount, 2)
    events.start()
    events.end()
    practice = render()
    assert.equal(practice.state, "revealed")
    assert.equal(practice.isReplaying, false)
    assert.equal(timers.size, 0)
    practice.replay()
    events.error("Audio failed")
    practice = render()
    assert.equal(practice.state, "revealed")
    assert.equal(practice.error, "Audio failed")
    assert.equal(practice.isReplaying, false)
    practice.replay()
    practice = render()
    practice.next()
    practice = render()
    assert.equal(practice.state, "speaking")
    assert.equal(practice.isReplaying, false)
    practice.reset()
    practice = render()
    assert.equal(practice.state, "idle")
    assert.equal(practice.error, "")
  })
}
