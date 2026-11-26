/**
 * Text-to-speech that works both in the browser and inside the Capacitor
 * Android/iOS WebView.
 *
 * Why this exists: the Web Speech API (window.speechSynthesis) is unreliable and
 * usually completely silent inside the Android WebView. When running as a native
 * app we instead use the native TTS engine via the community plugin
 * `@capacitor-community/text-to-speech`, accessed through the global Capacitor
 * plugin registry so this file never has to statically import it (the build works
 * whether or not the plugin is installed).
 */

function getNativeTts() {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null
  if (cap?.isNativePlatform?.() && cap.Plugins?.TextToSpeech) {
    return cap.Plugins.TextToSpeech
  }
  return null
}

/** True if we can speak at all (native plugin or web API present). */
export function isTtsAvailable() {
  if (getNativeTts()) return true
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function loadWebVoices(timeoutMs = 1000) {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis
    if (!synth) return resolve([])
    const existing = synth.getVoices()
    if (existing && existing.length) return resolve(existing)

    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      resolve(synth.getVoices() || [])
    }
    synth.addEventListener?.('voiceschanged', finish, { once: true })
    setTimeout(finish, timeoutMs)
  })
}

/**
 * Speak German text. Resolves (and calls onDone) when playback finishes or fails.
 * @param {string} text
 * @param {{ lang?: string, onDone?: () => void }} [opts]
 */
export async function speak(text, { lang = 'de-DE', onDone } = {}) {
  const done = () => {
    try {
      onDone?.()
    } catch {
      /* ignore */
    }
  }

  // 1) Native TTS (real audio inside the app)
  const nativeTts = getNativeTts()
  if (nativeTts?.speak) {
    try {
      await nativeTts.stop?.().catch?.(() => {})
      await nativeTts.speak({ text, lang, rate: 1.0, pitch: 1.0, volume: 1.0 })
    } catch {
      /* ignore — nothing else to fall back to on native */
    } finally {
      done()
    }
    return
  }

  // 2) Web Speech API (browsers)
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    done()
    return
  }

  try {
    synth.cancel()
    const voices = await loadWebVoices()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang
    const match =
      voices.find((v) => v.lang?.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2))) || null
    if (match) utter.voice = match
    utter.rate = 0.95
    utter.onend = done
    utter.onerror = done
    synth.speak(utter)
    // Safety net: some browsers never fire onend for short utterances.
    setTimeout(done, 6000)
  } catch {
    done()
  }
}

export const speakGerman = (text, opts = {}) => speak(text, { ...opts, lang: 'de-DE' })
