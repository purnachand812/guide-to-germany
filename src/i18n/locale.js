import { stepContent } from './stepContent'
import { deadlineContent } from './deadlineContent'
import { cityContent } from './cityContent'
import { docTypeLabels } from './docTypeLabels'
import { localizeRoleplayText } from './roleplayLocales'
import { t } from './translations'

import { parseLocalDate } from '../utils/deadlines'

/** Merge base step data with localized strings for the selected language */
export function localizeStep(step, lang) {
  if (!step) return step
  if (lang === 'en') return step
  const loc = stepContent[step.id]?.[lang]
  if (!loc) return step

  return {
    ...step,
    titleEnglish: loc.title ?? step.titleEnglish,
    description: loc.description ?? step.description,
    checklistItems: loc.checklist ?? step.checklistItems,
    chatSuggestions: loc.suggestions ?? step.chatSuggestions,
    vocabulary: (step.vocabulary || []).map((v, i) => ({
      ...v,
      english: loc.vocabulary?.[i]?.gloss ?? v.english,
      exampleEnglish: loc.vocabulary?.[i]?.exampleGloss ?? v.exampleEnglish,
    })),
    roleplayScript: (step.roleplayScript || []).map((m, i) => ({
      ...m,
      english: loc.roleplay?.[i]?.english ?? m.english,
    })),
  }
}

export function localizeSteps(steps, lang) {
  return steps.map((s) => localizeStep(s, lang))
}

export function localizeDeadlines(deadlines, lang) {
  return deadlines.map((d) => {
    const key = d.localeKey || d.id
    const loc = deadlineContent[key]?.[lang] ?? deadlineContent[key]?.en ?? deadlineContent[d.id]?.[lang] ?? deadlineContent[d.id]?.en
    if (!loc) return d
    return { ...d, title: loc.title, note: loc.note }
  })
}

export function localizeCity(city, lang) {
  const loc = cityContent[city.id]?.[lang] ?? cityContent[city.id]?.en
  if (!loc) return city
  return {
    ...city,
    name: loc.name ?? city.name,
    tip: loc.tip ?? city.tip,
  }
}

export function getDocTypes(lang) {
  return docTypeLabels.map((dt) => ({
    ...dt,
    label: dt.labels[lang] ?? dt.labels.en,
  }))
}

const DATE_LOCALES = { en: 'en-GB', ar: 'ar', tr: 'tr-TR', hi: 'hi-IN', uk: 'uk-UA', es: 'es-ES' }

export function formatDueDate(iso, lang = 'en') {
  return parseLocalDate(iso).toLocaleDateString(DATE_LOCALES[lang] || 'en-GB', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function getLanguageColumnLabel(lang) {
  return t(lang, 'yourLanguageCol')
}

export function getMeaningLabel(lang) {
  return t(lang, 'meaningLabel')
}

export { localizeRoleplayText }
