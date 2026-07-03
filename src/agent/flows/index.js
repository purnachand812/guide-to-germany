import { anmeldungFlow } from './anmeldung'
import { otherFlows } from './otherFlows'

export const FLOWS = {
  anmeldung: anmeldungFlow,
  ...otherFlows,
  default: {
    opening: { german: 'Guten Tag, wie kann ich helfen?', english: 'Hello, how can I help?' },
    onAffirmative: {
      start: () => ({
        german: 'Gut. Haben Sie alle Dokumente dabei?',
        english: 'Good. Do you have all documents?',
        nextState: 'start',
      }),
    },
    states: {
      start: (text, _f, _t) => ({
        german: 'Bitte schildern Sie Ihr Anliegen.',
        english: 'Please describe what you need.',
        nextState: 'start',
      }),
    },
    fallback: { german: 'Können Sie das wiederholen?', english: 'Could you repeat that?' },
  },
}
