import { isAffirmative, isNegative } from './textUtils'
import { localizeRoleplayText } from '../i18n/roleplayLocales'

/** Core engine — reads user text, applies state handlers + yes/no fallbacks */
export class RoleplayEngine {
  constructor(flow, options = {}) {
    this.flow = flow
    this.cityName = options.cityName || null
    this.reset()
  }

  reset() {
    this.state = 'start'
    this.flags = {}
    this.turnCount = 0
    this.lastGerman = ''
  }

  getOpening(lang = 'en') {
    const opening = this.flow.opening
    return {
      german: opening.german,
      english: opening.english,
      local: localizeRoleplayText(opening.english, lang),
    }
  }

  reply(userText, lang = 'en') {    this.turnCount += 1
    const prevState = this.state
    const handler = this.flow.states[this.state]

    let result = handler
      ? handler(userText, this.flags, this.turnCount)
      : { ...this.flow.fallback, nextState: this.state }

    const stuck = () =>
      result.nextState === prevState &&
      (!this.lastGerman || result.german === this.lastGerman)

    if (isAffirmative(userText) && stuck()) {
      const onYes = this.flow.onAffirmative?.[prevState]
      if (onYes) result = onYes(this.flags, userText)
    }

    if (isNegative(userText) && stuck()) {
      const onNo = this.flow.onNegative?.[prevState]
      if (onNo) {
        result = onNo(this.flags, userText)
      } else {
        result = this.defaultNegativeReply(prevState, false)
      }
    }

    if (result.german === this.lastGerman && result.nextState === prevState) {
      if (isAffirmative(userText)) {
        const onYes = this.flow.onAffirmative?.[prevState]
        if (onYes) result = onYes(this.flags, userText)
      } else if (isNegative(userText)) {
        const onNo = this.flow.onNegative?.[prevState]
        result = onNo ? onNo(this.flags, userText, true) : this.defaultNegativeReply(prevState, true)
      }
    }

    if (result.setFlags) this.flags = { ...this.flags, ...result.setFlags }
    if (result.nextState) this.state = result.nextState
    this.lastGerman = result.german

    const english = result.english
    const replaceCity = (s) =>
      this.cityName && typeof s === 'string'
        ? s.replace(/\bBerlin\b/g, this.cityName)
        : s
    return {
      german: replaceCity(result.german),
      english: replaceCity(english),
      local: replaceCity(localizeRoleplayText(english, lang)),
      done: Boolean(result.done),
    }
  }

  defaultNegativeReply(state, repeated = false) {
    if (repeated) {
      return R(
        'Verstanden. Bitte sagen Sie mir in einem Satz, wobei ich Ihnen helfen kann.',
        'Understood. Please tell me in one sentence how I can help you.',
        state
      )
    }
    return R(
      'Kein Problem. Bitte beschreiben Sie kurz, worum es geht.',
      'No problem. Please briefly describe what you need help with.',
      state
    )
  }
}

export function R(german, english, nextState, extra = {}) {
  return { german, english, nextState, ...extra }
}
