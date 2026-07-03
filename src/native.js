import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'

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
