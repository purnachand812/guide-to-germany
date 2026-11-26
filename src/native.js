import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'
import { handleAppBackground, handleAppForeground } from './utils/vaultStorage'

export const isNativeApp = Capacitor.isNativePlatform()
export const platform = Capacitor.getPlatform()

/**
 * App-level Android back button handler.
 * The app registers a function that returns `true` if it handled the
 * back press (in-app navigation), or `false` to let the app exit.
 */
let backHandler = null
export function setBackButtonHandler(fn) {
  backHandler = fn
}

/**
 * Get the user's approximate location using the browser Geolocation API
 * (works inside the Capacitor WebView when the OS permission is granted).
 * Returns { lat, lng } or null. The coordinates are used immediately to build
 * a maps search link and are never stored or sent anywhere.
 */
export function getCurrentPosition(timeoutMs = 8000) {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(null)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 300000 }
    )
  })
}

/** Open a Google Maps search for `term`, centered on coords if available. */
export function openNearbySearch(term, coords, fallbackPlace) {
  const q = encodeURIComponent(term)
  let url
  if (coords) {
    url = `https://www.google.com/maps/search/${q}/@${coords.lat},${coords.lng},14z`
  } else {
    const near = fallbackPlace ? `+${encodeURIComponent(fallbackPlace)}` : ''
    url = `https://www.google.com/maps/search/${q}${near}`
  }
  try {
    window.open(url, '_blank', 'noopener')
  } catch {
    window.location.href = url
  }
}

/** Capacitor hooks — safe to call on web (no-ops where unsupported) */
export async function initNativeShell() {
  if (!isNativeApp) return

  document.body.classList.add('native-app', `platform-${platform}`)

  try {
    await StatusBar.setStyle({ style: Style.Light })
    await StatusBar.setBackgroundColor({ color: '#2563eb' })
  } catch {
    /* StatusBar not available on all devices */
  }

  try {
    await SplashScreen.hide()
  } catch {
    /* ignore */
  }

  App.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) {
      handleAppBackground()
    } else {
      handleAppForeground()
    }
  })

  App.addListener('backButton', (event) => {
    let handled = false
    if (typeof backHandler === 'function') {
      try {
        handled = backHandler(event) === true
      } catch {
        handled = false
      }
    }
    if (!handled) {
      // Nothing left to go back to in-app — leave the app.
      App.exitApp()
    }
  })
}
