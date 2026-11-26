/**
 * Speech-to-text (microphone) that works both in the browser and inside the
 * Capacitor Android/iOS WebView.
 *
 * Why this exists: the Web Speech API (window.SpeechRecognition /
 * webkitSpeechRecognition) does NOT exist inside the Android WebView, so the mic
 * never works in the installed app. When running natively we use the community
 * plugin `@capacitor-community/speech-recognition`, accessed through the global
 * Capacitor plugin registry so this file never has to statically import it (the
 * web build works whether or not the plugin is installed).
 */

function getNativeStt() {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null
  if (cap?.isNativePlatform?.() && cap.Plugins?.SpeechRecognition) {
    return cap.Plugins.SpeechRecognition
  }
  return null
}

function getWebSR() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

/** True if speech input is possible on this platform. */
export function isSttAvailable() {
  return !!getNativeStt() || !!getWebSR()
}

async function ensureNativePermission(stt) {
  try {
    if (stt.checkPermissions) {
      const status = await stt.checkPermissions()
      if (status?.speechRecognition === 'granted') return true
    }
  } catch {
    /* fall through to request */
  }
  try {
    if (stt.requestPermissions) {
      const res = await stt.requestPermissions()
      return res?.speechRecognition === 'granted'
    }
    // Older plugin API
    if (stt.requestPermission) {
      await stt.requestPermission()
      return true
    }
  } catch {
    return false
  }
  return true
}

/**
 * Listen for one spoken phrase.
 * @param {{ lang?: string, onResult?: (text:string)=>void, onError?: (err:any)=>void,
 *           onStart?: ()=>void, onEnd?: ()=>void }} opts
 * @returns {Promise<object|null>} the web recognition instance (so callers can stop it), or null on native
 */
export async function startListening({
  lang = 'de-DE',
  onResult,
  onError,
  onStart,
  onEnd,
} = {}) {
  // 1) Native speech recognition (real mic inside the app)
  const stt = getNativeStt()
  if (stt) {
    try {
      const granted = await ensureNativePermission(stt)
      if (!granted) {
        onError?.('permission')
        onEnd?.()
        return null
      }
      onStart?.()
      const result = await stt.start({
        language: lang,
        maxResults: 1,
        partialResults: false,
        popup: false,
      })
      const text = result?.matches?.[0]
      if (text) onResult?.(text)
      else onError?.('no-speech')
    } catch (e) {
      onError?.(e)
    } finally {
      onEnd?.()
    }
    return null
  }

  // 2) Web Speech API (browsers)
  const SR = getWebSR()
  if (!SR) {
    onError?.('unsupported')
    onEnd?.()
    return null
  }
  try {
    const rec = new SR()
    rec.lang = lang
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onstart = () => onStart?.()
    rec.onresult = (e) => onResult?.(e.results[0][0].transcript)
    rec.onerror = (e) => onError?.(e?.error || e)
    rec.onend = () => onEnd?.()
    rec.start()
    return rec
  } catch (e) {
    onError?.(e)
    onEnd?.()
    return null
  }
}
