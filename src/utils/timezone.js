import { getCountry, getCountryByTimezone } from '../data/countries'

const FALLBACK_TZ = 'Europe/Berlin'

/** Browser IANA timezone (e.g. Asia/Kolkata) */
export function detectBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || FALLBACK_TZ
  } catch {
    return FALLBACK_TZ
  }
}

/** Guess ISO country code from browser locale (en-IN → IN) */
export function detectBrowserCountryCode() {
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
    for (const lang of langs) {
      const parts = lang.split('-')
      if (parts.length >= 2) {
        const region = parts[parts.length - 1].toUpperCase()
        if (region.length === 2 && getCountry(region)) return region
      }
    }
  } catch {
    /* ignore */
  }
  const byTz = getCountryByTimezone(detectBrowserTimezone())
  return byTz?.code === 'OTHER' ? 'DE' : byTz?.code || 'DE'
}

export function resolveTimezone(profile) {
  if (profile?.timezone) return profile.timezone
  if (profile?.homeCountry) return timezoneForCountry(profile.homeCountry)
  return detectBrowserTimezone()
}

/** Pick best IANA zone for a country (uses browser zone when it matches multi-zone countries) */
export function timezoneForCountry(code) {
  const country = getCountry(code)
  const browser = detectBrowserTimezone()

  if (code === 'US' && browser.startsWith('America/')) return browser
  if (code === 'CA' && browser.startsWith('America/')) return browser
  if (code === 'AU' && browser.startsWith('Australia/')) return browser
  if (code === 'RU' && (browser.startsWith('Europe/') || browser.startsWith('Asia/'))) return browser

  return country.timezone
}

/** Today's calendar date (YYYY-MM-DD) in a specific IANA timezone */
export function getTodayInTimezone(timeZone) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
  } catch {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: FALLBACK_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
  }
}

/** Parse YYYY-MM-DD as a pure calendar date (no timezone shift) */
export function parseIsoDate(iso) {
  if (!iso || typeof iso !== 'string') return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  return { y, m, d }
}

export function addDaysToIso(iso, days) {
  const p = parseIsoDate(iso)
  if (!p) return iso
  const dt = new Date(p.y, p.m - 1, p.d)
  dt.setDate(dt.getDate() + days)
  const y = dt.getFullYear()
  const m = String(dt.getMonth() + 1).padStart(2, '0')
  const d = String(dt.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Calendar days from `fromIso` to `toIso` (positive = toIso is later) */
export function daysBetweenIso(fromIso, toIso) {
  const a = parseIsoDate(fromIso)
  const b = parseIsoDate(toIso)
  if (!a || !b) return 0
  const msA = Date.UTC(a.y, a.m - 1, a.d)
  const msB = Date.UTC(b.y, b.m - 1, b.d)
  return Math.round((msB - msA) / 86400000)
}

/** Human-readable timezone label for UI */
export function formatTimezoneLabel(timeZone, locale = 'en') {
  try {
    const now = new Date()
    const short = new Intl.DateTimeFormat(locale, {
      timeZone,
      timeZoneName: 'shortOffset',
    })
      .formatToParts(now)
      .find((p) => p.type === 'timeZoneName')?.value
    return short ? `${timeZone.replace(/_/g, ' ')} (${short})` : timeZone.replace(/_/g, ' ')
  } catch {
    return timeZone.replace(/_/g, ' ')
  }
}
