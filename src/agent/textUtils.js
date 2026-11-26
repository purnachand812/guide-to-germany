/** Normalize user input for matching (Unicode-safe for Arabic, Hindi, Cyrillic, Turkish, etc.) */
export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Returns true if normalized input contains any keyword (substring match) */
export function matchesAny(text, keywords) {
  const n = normalize(text)
  if (!n) return false
  return keywords.some((kw) => {
    const k = normalize(kw)
    if (!k) return false
    // Exact match for short words (ja, ok, no) to avoid false positives
    if (k.length <= 4 && n.split(' ').length <= 3) {
      return n === k || n.split(' ').includes(k)
    }
    return n.includes(k)
  })
}

/** Score how many keyword groups match — higher = better fit */
export function scoreKeywords(text, keywordGroups) {
  const n = normalize(text)
  let score = 0
  for (const group of keywordGroups) {
    const keywords = Array.isArray(group) ? group : [group]
    if (keywords.some((kw) => n.includes(normalize(kw)))) score += 1
  }
  return score
}

/** Small delay so replies feel natural */
export function thinkingDelay(ms = 400) {
  return new Promise((r) => setTimeout(r, ms))
}

export const INTENTS = {
  yes: ['ja', 'yes', 'yeah', 'yep', 'jep', 'jap', 'genau', 'richtig', 'stimmt', 'ok', 'okay', 'klar', 'sure', 'correct', 'absolut', 'natürlich', 'gerne'],
  no: ['nein', 'no', 'nope', 'nicht', 'not yet', 'noch nicht', 'kein', 'keine', 'ohne', 'never', 'niemals'],
  thanks: ['danke', 'thank', 'vielen dank', 'dankeschön', 'thanks', 'merci'],
  greeting: ['guten tag', 'guten morgen', 'guten abend', 'hello', 'hi', 'hallo', 'moin'],
  help: ['help', 'hilfe', 'was brauche', 'what do i need', 'documents', 'unterlagen', 'papiere', 'welche', 'which'],
  where: ['wo', 'where', 'bekomme', 'get', 'find', 'finden', 'her'],
  sorry: ['sorry', 'entschuldigung', 'tut mir leid', 'schuld', 'leider'],
  appointment: ['termin', 'appointment', 'walk in', 'ohne termin'],
}

export function hasIntent(text, intent) {
  return matchesAny(text, INTENTS[intent] || [])
}

/** True for short affirmatives like "ja", "yes", "ok" */
export function isAffirmative(text) {
  const n = normalize(text)
  if (!n) return false
  const words = n.split(' ')
  if (words.length === 1 && INTENTS.yes.includes(words[0])) return true
  if (words.length <= 4 && words.some((w) => INTENTS.yes.includes(w))) return true
  return hasIntent(text, 'yes')
}

export function isNegative(text) {
  const n = normalize(text)
  if (!n) return false
  const words = n.split(' ')
  if (words.length === 1 && INTENTS.no.includes(words[0])) return true
  if (words.length <= 5 && words.some((w) => INTENTS.no.includes(w))) return true
  return hasIntent(text, 'no')
}

/** Pick the first matching rule; rules have { test, result } */
export function pickResponse(text, rules, fallback) {
  for (const rule of rules) {
    if (rule.test(text)) return rule.result
  }
  return fallback
}
