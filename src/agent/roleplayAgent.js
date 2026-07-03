import { RoleplayEngine } from './roleplayEngine'
import { FLOWS } from './flows'

export function createRoleplayEngine(stepId, scenario = 'standard') {
  const flow = FLOWS[stepId] || FLOWS.default
  const engine = new RoleplayEngine(flow)

  if (stepId === 'anmeldung' && scenario === 'landlord') {
    engine.state = 'signature_issue'
    engine.getOpening = () => ({
      german: 'Ich sehe, dass die Unterschrift Ihres Vermieters auf der Wohnungsgeberbestätigung fehlt.',
      english: 'I see that your landlord\'s signature is missing on the confirmation form.',
    })
  }

  if (stepId === 'anmeldung' && scenario === 'no-german') {
    engine.getOpening = () => ({
      german: 'Guten Tag. Sprechen Sie Deutsch? — Do you speak German?',
      english: 'Hello. Do you speak German? Many Bürgeramt staff in big cities speak some English.',
    })
  }

  return engine
}

export { RoleplayEngine }
