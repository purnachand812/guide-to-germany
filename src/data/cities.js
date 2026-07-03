export const CITIES = {
  berlin: {
    id: 'berlin',
    name: 'Berlin',
    emoji: '🐻',
    bookingUrl: 'https://service.berlin.de/dienstleistungen/120686/',
    walkIn: false,
    tip: 'Appointments required at most Bürgerämter. Book 2–4 weeks ahead on service.berlin.de.',
    offices: {
      anmeldung: {
        name: 'Bürgeramt Mitte (Karl-Marx-Allee)',
        address: 'Karl-Marx-Allee 31, 10178 Berlin',
        phone: '030 115',
        hours: 'Mon–Fri 07:00–14:00 (varies by location)',
        bookUrl: 'https://service.berlin.de/terminvereinbarung/',
      },
      auslander: {
        name: 'Ausländerbehörde Berlin-Mitte',
        address: 'Keplerstraße 2, 10589 Berlin',
        tip: 'Residence permit extensions — book online, long wait times.',
      },
    },
  },
  munich: {
    id: 'munich',
    name: 'Munich',
    emoji: '🦁',
    bookingUrl: 'https://stadt.muenchen.de/buergerservice/terminvereinbarung.html',
    walkIn: false,
    tip: 'Munich Bürgerbüro appointments fill quickly — book as soon as you have your lease.',
    offices: {
      anmeldung: {
        name: 'Bürgerbüro Ruppertstraße',
        address: 'Ruppertstraße 19, 80337 München',
        phone: '089 233-96000',
        hours: 'Mon–Thu 07:30–16:00, Fri 07:30–12:00',
        bookUrl: 'https://stadt.muenchen.de/buergerservice/terminvereinbarung.html',
      },
    },
  },
  hamburg: {
    id: 'hamburg',
    name: 'Hamburg',
    emoji: '⚓',
    bookingUrl: 'https://www.hamburg.de/terminvereinbarung/',
    walkIn: false,
    tip: 'Use the Hamburg Terminvereinbarung portal. Some Bezirke offer limited walk-in hours.',
    offices: {
      anmeldung: {
        name: 'Kundenzentrum Altona',
        address: 'Max-Brauer-Allee 277, 22769 Hamburg',
        phone: '040 42854-0',
        hours: 'Mon–Fri 07:30–16:00',
        bookUrl: 'https://www.hamburg.de/terminvereinbarung/',
      },
    },
  },
  frankfurt: {
    id: 'frankfurt',
    name: 'Frankfurt',
    emoji: '🏙️',
    bookingUrl: 'https://frankfurt.de/service-und-rathaus/terminvereinbarung',
    walkIn: false,
    tip: 'Frankfurt Bürgerämter use online booking. Financial district areas get busy fast.',
    offices: {
      anmeldung: {
        name: 'Bürgeramt Frankfurt-Ost',
        address: 'Hanauer Landstraße 523, 60386 Frankfurt',
        phone: '069 212-0',
        hours: 'Mon–Fri 08:00–13:00',
        bookUrl: 'https://frankfurt.de/service-und-rathaus/terminvereinbarung',
      },
    },
  },
  cologne: {
    id: 'cologne',
    name: 'Cologne',
    emoji: '⛪',
    bookingUrl: 'https://www.stadt-koeln.de/service/onlinedienste/terminvereinbarung/index.html',
    walkIn: true,
    tip: 'Some Köln Bürgerämter accept walk-ins early morning — check your Bezirk website.',
    offices: {
      anmeldung: {
        name: 'Bürgeramt Innenstadt',
        address: 'Klingelstraße 15, 50679 Köln',
        phone: '0221 221-0',
        hours: 'Mon–Fri 08:00–12:00 (walk-in from 07:00 at some offices)',
        bookUrl: 'https://www.stadt-koeln.de/service/onlinedienste/terminvereinbarung/index.html',
      },
    },
  },
  other: {
    id: 'other',
    name: 'Other city',
    emoji: '📍',
    bookingUrl: 'https://www.google.com/search?q=buergeramt+terminvereinbarung+germany',
    walkIn: null,
    tip: 'Search "[your city] Bürgeramt Terminvereinbarung" for your local registration office.',
    offices: {
      anmeldung: {
        name: 'Local Bürgeramt / Bürgerbüro',
        address: 'Search your city\'s official website',
        phone: '115 (national directory) or 030 115 in Berlin',
        hours: 'Varies by city',
        bookUrl: 'https://www.google.com/search?q=buergeramt+terminvereinbarung',
      },
    },
  },
}

export const CITY_LIST = ['berlin', 'munich', 'hamburg', 'frankfurt', 'cologne', 'other']

export function getCity(id) {
  return CITIES[id] || CITIES.other
}

/** Step IDs that show city-specific office info */
export const CITY_STEP_MAP = {
  anmeldung: 'anmeldung',
  steuer: null,
  kranken: null,
  schufa: null,
  bankkonto: null,
}
