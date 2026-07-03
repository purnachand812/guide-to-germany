import { docTypeLabels } from '../i18n/docTypeLabels'
import { detectBrowserCountryCode, timezoneForCountry } from './timezone'

const KEYS = {
  profile: 'gtg_profile',
  documents: 'gtg_documents',
  checklist: 'gtg_checklist',
  completedSteps: 'gtg_completed',
  disclaimer: 'gtg_disclaimer_ack',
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

export function loadDocuments() {
  return loadJson(KEYS.documents, [])
}

export function saveDocuments(docs) {
  saveJson(KEYS.documents, docs)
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
