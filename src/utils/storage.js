import { docTypeLabels } from '../i18n/docTypeLabels'
import { detectBrowserCountryCode, timezoneForCountry } from './timezone'

const KEYS = {
  profile: 'gtg_profile',
  checklist: 'gtg_checklist',
  completedSteps: 'gtg_completed',
  disclaimer: 'gtg_disclaimer_ack',
  tour: 'gtg_tour_done',
  mascotOff: 'gtg_mascot_off',
  celebrated: 'gtg_journey_celebrated',
  language: 'gtg_language',
}

const VALID_LANGS = ['en', 'ar', 'tr', 'hi', 'uk', 'es']

export function loadLanguage() {
  try {
    const saved = localStorage.getItem(KEYS.language)
    return VALID_LANGS.includes(saved) ? saved : 'en'
  } catch {
    return 'en'
  }
}

export function saveLanguage(lang) {
  try {
    if (VALID_LANGS.includes(lang)) localStorage.setItem(KEYS.language, lang)
  } catch {
    /* ignore */
  }
}

export function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadProfile() {
  const p = loadJson(KEYS.profile, null)
  if (!p) return null
  if (!p.homeCountry || !p.timezone) {
    const homeCountry = p.homeCountry || detectBrowserCountryCode()
    return {
      ...p,
      homeCountry,
      timezone: p.timezone || timezoneForCountry(homeCountry),
    }
  }
  return p
}

export function saveProfile(profile) {
  saveJson(KEYS.profile, profile)
}

export function loadChecklist() {
  return loadJson(KEYS.checklist, {})
}

export function saveChecklist(checklist) {
  saveJson(KEYS.checklist, checklist)
}

export function loadCompletedSteps() {
  return loadJson(KEYS.completedSteps, [])
}

export function saveCompletedSteps(ids) {
  saveJson(KEYS.completedSteps, ids)
}

export function isDisclaimerAccepted() {
  try {
    return localStorage.getItem(KEYS.disclaimer) === '1'
  } catch {
    return false
  }
}

export function acceptDisclaimer() {
  try {
    localStorage.setItem(KEYS.disclaimer, '1')
  } catch {
    /* ignore */
  }
}

export function isTourDone() {
  try {
    return localStorage.getItem(KEYS.tour) === '1'
  } catch {
    return false
  }
}

export function markTourDone() {
  try {
    localStorage.setItem(KEYS.tour, '1')
  } catch {
    /* ignore */
  }
}

export function isMascotEnabled() {
  try {
    return localStorage.getItem(KEYS.mascotOff) !== '1'
  } catch {
    return true
  }
}

export function setMascotEnabled(enabled) {
  try {
    if (enabled) localStorage.removeItem(KEYS.mascotOff)
    else localStorage.setItem(KEYS.mascotOff, '1')
  } catch {
    /* ignore */
  }
}

export function isJourneyCelebrated() {
  try {
    return localStorage.getItem(KEYS.celebrated) === '1'
  } catch {
    return false
  }
}

export function markJourneyCelebrated() {
  try {
    localStorage.setItem(KEYS.celebrated, '1')
  } catch {
    /* ignore */
  }
}

/** @deprecated use getDocTypes(lang) from i18n/locale for labels */
export const DOC_TYPES = docTypeLabels

export function syncChecklistFromDocs(documents, steps, checklist) {
  const updated = { ...checklist }
  const uploadedTypes = new Set(documents.map((d) => d.typeId))

  for (const step of steps) {
    step.checklistItems?.forEach((item, i) => {
      const lower = item.toLowerCase()
      const matched = docTypeLabels.some(
        (dt) => uploadedTypes.has(dt.id) && dt.match.some((m) => lower.includes(m))
      )
      if (matched) updated[`${step.id}-${i}`] = true
    })
  }
  return updated
}
