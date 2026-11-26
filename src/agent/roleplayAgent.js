import { RoleplayEngine } from './roleplayEngine'
import { FLOWS } from './flows'
import { localizeRoleplayText } from '../i18n/roleplayLocales'

export function createRoleplayEngine(stepId, scenario = 'standard', cityName = null) {
  const flow = FLOWS[stepId] || FLOWS.default
  const engine = new RoleplayEngine(flow, { cityName })

  if (stepId === 'anmeldung' && scenario === 'landlord') {
    engine.state = 'signature_issue'
    const english = "One moment… I see that your landlord's signature is missing on the confirmation form."
    engine.getOpening = (lang = 'en') => ({
      german: 'Ich sehe, dass die Unterschrift Ihres Vermieters auf der Wohnungsgeberbestätigung fehlt.',
      english,
      local: localizeRoleplayText(english, lang),
    })
  }

  if (stepId === 'anmeldung' && scenario === 'no-german') {
    const english = 'Good morning, how can I help you?'
    engine.getOpening = (lang = 'en') => ({
      german: 'Guten Tag. Sprechen Sie Deutsch? — Do you speak German?',
      english: 'Hello. Do you speak German? Many Bürgeramt staff in big cities speak some English.',
      local:
        lang === 'en'
          ? 'Hello. Do you speak German? Many Bürgeramt staff in big cities speak some English.'
          : localizeRoleplayText(english, lang),
    })
  }

  return engine
}

export { RoleplayEngine }
