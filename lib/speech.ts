export function japaneseVoices(synth: SpeechSynthesis) {
  return synth
    .getVoices()
    .filter((v) => /^ja(?:[-_]|$)/i.test(v.lang))
    .sort(
      (a, b) =>
        Number(b.localService) - Number(a.localService) ||
        Number(b.default) - Number(a.default)
    )
}

export function speechErrorMessage(error: string): string {
  switch (error) {
    case "not-allowed":
      return "Audio was blocked. Allow sound for this site in your browser, then tap Try again."
    case "audio-busy":
    case "audio-hardware":
      return "Audio output is unavailable. Check your speakers or headphones, then try again."
    case "network":
      return "This voice needs a connection. Check your network or select an on-device Japanese voice in Settings."
    case "voice-unavailable":
    case "language-unavailable":
      return "This Japanese voice is unavailable. Select another Japanese voice in Settings."
    default:
      return `Audio could not play (${error}). Try another Japanese voice in Settings.`
  }
}
