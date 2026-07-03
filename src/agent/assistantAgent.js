import { scoreKeywords, matchesAny } from './textUtils'
import { assistantContent, assistantFallbacks, assistantPersonaHints } from '../i18n/assistantContent'

const SUPPORTED_LANGS = ['en', 'ar', 'tr', 'hi', 'uk', 'es']

function resolveLang(lang) {
  return SUPPORTED_LANGS.includes(lang) ? lang : 'en'
}

export function getAssistantReply(stepId, question, persona, lang = 'en') {
  const language = resolveLang(lang)
  const stepFaqs = assistantContent[stepId]
  const faqs = stepFaqs?.[language] ?? stepFaqs?.en ?? []

  let bestScore = 0
  let bestAnswer = null

  for (const faq of faqs) {
    const s = scoreKeywords(question, faq.keywords)
    if (s > bestScore) {
      bestScore = s
      bestAnswer = faq.answer
    }
  }

  if (bestScore >= 1 && bestAnswer) return bestAnswer

  if (matchesAny(question, ['student', 'studier']) && persona === 'student') {
    return assistantPersonaHints.student?.[language] ?? assistantPersonaHints.student.en
  }
  if (matchesAny(question, ['tourist', 'visitor', 'visit']) && persona === 'visitor') {
    return assistantPersonaHints.visitor?.[language] ?? assistantPersonaHints.visitor.en
  }

  const fallbacks = assistantFallbacks[language] ?? assistantFallbacks.en
  const idx = Math.abs(hashCode(question)) % fallbacks.length
  return fallbacks[idx]
}

function hashCode(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0
  return h
}
