import { scoreKeywords, matchesAny, hasIntent } from './textUtils'
import { matchSurvivalQa } from '../data/survivalGuide'
import {
  assistantContent,
  assistantFallbacks,
  assistantPersonaHints,
  assistantConversation,
} from '../i18n/assistantContent'
import { resolveTimezone, getTodayInTimezone, addDaysToIso, daysBetweenIso } from '../utils/timezone'

const SUPPORTED_LANGS = ['en', 'ar', 'tr', 'hi', 'uk', 'es']

function resolveLang(lang) {
  return SUPPORTED_LANGS.includes(lang) ? lang : 'en'
}

function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : `{${k}}`))
}

const DEADLINE_KEYWORDS = [
  'when', 'deadline', 'days', 'late', 'too late', 'still time', 'how long',
  'frist', 'wann', 'verspätet', 'zu spät', 'tage', 'countdown', 'time left', 'overdue',
  'موعد', 'مهلة', 'متأخر', 'أيام',
  'süre', 'son tarih', 'geç', 'gün',
  'समयसीमा', 'देर', 'दिन',
  'термін', 'дедлайн', 'днів', 'пізно',
  'plazo', 'tarde', 'días', 'cuándo',
]

/**
 * @param {string} stepId
 * @param {string} question
 * @param {object} context { persona, language, stepTitle, cityName, profile, faqIndex }
 */
export function getAssistantReply(stepId, question, context = {}) {
  const { persona, stepTitle, cityName, profile, faqIndex } = context
  const language = resolveLang(context.language)
  const convo = assistantConversation[language] ?? assistantConversation.en
  const vars = { step: stepTitle || 'this step', city: cityName || 'your city' }

  const q = (question || '').trim()

  // 0) Direct FAQ index match (when user taps a localized quick-suggestion chip)
  const stepFaqs = assistantContent[stepId]
  const faqs = stepFaqs?.[language] ?? stepFaqs?.en ?? []
  if (typeof faqIndex === 'number' && faqs[faqIndex]?.answer) {
    return faqs[faqIndex].answer
  }

  // 1) Conversational openers
  if (hasIntent(q, 'greeting')) return fill(convo.greeting, vars)
  if (hasIntent(q, 'thanks')) return fill(convo.thanks, vars)

  // 2) Personalized Anmeldung deadline answer (uses the user's real move-in date)
  if (
    stepId === 'anmeldung' &&
    profile?.moveInDate &&
    matchesAny(q, DEADLINE_KEYWORDS)
  ) {
    const tz = resolveTimezone(profile)
    const deadlineIso = addDaysToIso(profile.moveInDate, 14)
    const today = getTodayInTimezone(tz)
    const daysLeft = daysBetweenIso(today, deadlineIso)
    const dVars = { ...vars, date: profile.moveInDate, deadline: deadlineIso, days: Math.abs(daysLeft) }
    if (daysLeft > 0) return fill(convo.deadlineSoon, dVars)
    if (daysLeft === 0) return fill(convo.deadlineDueToday, dVars)
    return fill(convo.deadlineOverdue, dVars)
  }

  // 3) High-precision Reddit/Community Survival Q&A (Kirchensteuer, Rundfunkbeitrag, Steuerklasse 6, scams, Fiktionsbescheinigung, etc.)
  const survivalMatch = matchSurvivalQa(q)
  if (survivalMatch) {
    return `${survivalMatch.shortAnswer} ${survivalMatch.details[0]}`
  }

  // 4) Step FAQ keyword matching (checks both English/German keywords and localized answer words)
  let bestScore = 0
  let bestAnswer = null
  const qWords = q
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3)

  for (const faq of faqs) {
    let s = scoreKeywords(q, faq.keywords)
    // For non-English queries, also score word overlap against the localized FAQ answer
    if (s === 0 && language !== 'en' && qWords.length > 0 && faq.answer) {
      const ansNorm = faq.answer.toLowerCase()
      const overlap = qWords.filter((w) => ansNorm.includes(w)).length
      if (overlap >= 2) s = overlap * 0.5
    }
    if (s > bestScore) {
      bestScore = s
      bestAnswer = faq.answer
    }
  }
  if (bestScore >= 1 && bestAnswer) return bestAnswer

  // 4) Persona hints
  if (matchesAny(q, ['student', 'studier']) && persona === 'student') {
    return assistantPersonaHints.student?.[language] ?? assistantPersonaHints.student.en
  }
  if (matchesAny(q, ['tourist', 'visitor', 'visit']) && persona === 'visitor') {
    return assistantPersonaHints.visitor?.[language] ?? assistantPersonaHints.visitor.en
  }

  // 5) Personalized fallback (still references their step)
  const genericFallbacks = assistantFallbacks[language] ?? assistantFallbacks.en
  if (convo.fallback && Math.abs(hashCode(q)) % 2 === 0) return fill(convo.fallback, vars)
  const idx = Math.abs(hashCode(q)) % genericFallbacks.length
  return genericFallbacks[idx]
}

function hashCode(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0
  return h
}
