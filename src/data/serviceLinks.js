import { getCity } from './cities'

/**
 * Direct links to the exact official / provider page for each step, so the user
 * lands straight where they need to be and fills the form / picks a time themselves.
 *
 * We do NOT scrape, check availability, or fetch appointment times — this only
 * hands the user the correct official link based on their need.
 *
 * type:
 *   'appointment' — a municipal page where the user books a time slot
 *   'online'      — an official/provider page to complete the task online
 *   'info'        — official information / where-to-go page
 *
 * provider  — brand/office name shown on the button (not translated; proper noun)
 * hintKey   — optional i18n key for a short description under the provider
 */
export function getServiceLinks(stepId, cityId) {
  const city = getCity(cityId)

  switch (stepId) {
    case 'anmeldung':
      return [
        {
          provider: `Bürgeramt ${city.name}`,
          url: city.offices?.anmeldung?.bookUrl || city.bookingUrl,
          type: 'appointment',
        },
      ]

    case 'steuer':
      return [
        {
          provider: 'BZSt',
          hintKey: 'svcHintTaxId',
          url: 'https://www.bzst.de/DE/Privatpersonen/SteuerlicheIdentifikationsnummer/steuerlicheidentifikationsnummer_node.html',
          type: 'info',
        },
      ]

    case 'kranken':
      return [
        { provider: 'TK (Techniker Krankenkasse)', url: 'https://www.tk.de/', type: 'online' },
        { provider: 'AOK', url: 'https://www.aok.de/pk/', type: 'online' },
        { provider: 'Barmer', url: 'https://www.barmer.de/', type: 'online' },
      ]

    case 'schufa':
      return [
        {
          provider: 'SCHUFA',
          hintKey: 'svcHintSchufaPaid',
          url: 'https://www.meineschufa.de/',
          type: 'online',
        },
        {
          provider: 'SCHUFA',
          hintKey: 'svcHintSchufaFree',
          url: 'https://www.meineschufa.de/de/datenkopie',
          type: 'online',
        },
      ]

    case 'bankkonto':
      return [
        { provider: 'N26', url: 'https://n26.com/en-de', type: 'online' },
        { provider: 'Sparkasse', url: 'https://www.sparkasse.de/', type: 'online' },
        { provider: 'Deutsche Bank', url: 'https://www.deutsche-bank.de/pk.html', type: 'online' },
      ]

    case 'uni-enrollment':
      return [
        { provider: 'hochschulstart.de', url: 'https://www.hochschulstart.de/', type: 'info' },
      ]

    case 'jobsuche':
      return [
        { provider: 'Agentur für Arbeit', url: 'https://www.arbeitsagentur.de/', type: 'online' },
        { provider: 'Jobbörse', url: 'https://www.arbeitsagentur.de/jobsuche/', type: 'online' },
      ]

    case 'sim':
      return [
        { provider: 'Aldi Talk', url: 'https://www.alditalk.de/', type: 'online' },
        { provider: 'Telekom', url: 'https://www.telekom.de/', type: 'online' },
      ]

    case 'aufenthaltstitel':
      return [
        {
          provider: 'Make it in Germany',
          hintKey: 'svcHintResidencePermit',
          url: 'https://www.make-it-in-germany.com/en/visa-residence/types',
          type: 'info',
        },
        ...(city.id === 'berlin'
          ? [
              {
                provider: 'LEA Berlin (Ausländerbehörde)',
                url: 'https://www.berlin.de/einwanderung/en/',
                type: 'appointment',
              },
            ]
          : []),
      ]

    case 'emergency':
      return [
        {
          provider: 'Auswärtiges Amt',
          hintKey: 'svcHintEmbassy',
          url: 'https://www.auswaertiges-amt.de/en/embassies',
          type: 'info',
        },
      ]

    default:
      return []
  }
}

/** Which step types involve commercial providers (show a "compare first" note). */
export function hasCommercialProviders(stepId) {
  return ['kranken', 'bankkonto', 'sim'].includes(stepId)
}

/**
 * German search term for the physical office relevant to a step, used with the
 * "find nearby" (maps) feature. Returns null for steps with no physical office.
 */
export function getNearbyOfficeTerm(stepId) {
  const map = {
    anmeldung: 'Bürgeramt',
    steuer: 'Finanzamt',
    kranken: 'Krankenkasse',
    bankkonto: 'Bank',
    jobsuche: 'Agentur für Arbeit',
    aufenthaltstitel: 'Ausländerbehörde',
    sim: 'Handyshop',
    emergency: 'Krankenhaus',
  }
  return map[stepId] || null
}
