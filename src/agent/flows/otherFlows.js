import { matchesAny, hasIntent, isAffirmative, isNegative, pickResponse } from '../textUtils'
import { R } from '../roleplayEngine'

/** Build a linear Q&A flow with yes/no advancement */
function linearFlow(opening, steps, fallback) {
  const onAffirmative = {}
  const onNegative = {}
  const states = {}

  steps.forEach((step, i) => {
    const next = steps[i + 1]
    onAffirmative[step.id] = () => {
      if (step.onYes) return step.onYes()
      if (next) return R(next.questionDe, next.questionEn, next.id)
      return R(step.doneDe, step.doneEn, 'done', { done: true })
    }

    onNegative[step.id] = (flags, _text, repeated) => {
      if (step.onNoRepeat) return step.onNoRepeat()
      if (step.onNo && !repeated) return step.onNo()
      if (repeated) {
        return R(
          'Verstanden. Kommen Sie wieder, wenn Sie bereit sind.',
          'Understood. Come back when you are ready.',
          'done',
          { done: true }
        )
      }
      return R(
        step.noDe || 'Verstanden. Erzählen Sie mir bitte genauer, worum es geht.',
        step.noEn || 'Understood. Please tell me more specifically what this is about.',
        step.id
      )
    }

    const noResult = step.onNo
      ? step.onNo()
      : R(
          step.noDe || 'Verstanden. Erzählen Sie mir bitte genauer, worum es geht.',
          step.noEn || 'Understood. Please tell me more specifically what this is about.',
          step.id
        )

    states[step.id] = (text) =>
      pickResponse(
        text,
        [
          ...(step.keywords || []).map((kw) => ({
            test: (t) => matchesAny(t, kw),
            result: step.onMatch
              ? step.onMatch()
              : next
                ? R(next.questionDe, next.questionEn, next.id)
                : R(step.doneDe, step.doneEn, 'done', { done: true }),
          })),
          { test: isNegative, result: noResult },
          { test: isAffirmative, result: onAffirmative[step.id]() },
        ],
        R(step.promptDe || step.questionDe, step.promptEn || step.questionEn, step.id)
      )
  })

  states.done = () => R('Alles erledigt!', 'All done!', 'done', { done: true })

  return { opening, onAffirmative, onNegative, states, fallback }
}

export const otherFlows = {
  steuer: linearFlow(
    { german: 'Guten Tag. Wie kann ich Ihnen helfen?', english: 'Hello. How can I help you?' },
    [
      {
        id: 'start',
        questionDe: 'Geht es um Ihre Steuer-ID?',
        questionEn: 'Is this about your tax ID?',
        promptDe: 'Geht es um Ihre Steueridentifikationsnummer?',
        promptEn: 'Is this about your tax identification number?',
        keywords: [['steuer', 'tax', 'steuer-id']],
        onMatch: () => R(
          'Haben Sie sich angemeldet? Steuer-ID kommt per Post.',
          'Have you registered? Tax ID comes by mail.',
          'check_anmeldung'
        ),
      },
      {
        id: 'check_anmeldung',
        questionDe: 'Haben Sie die Anmeldung abgeschlossen?',
        questionEn: 'Have you completed registration?',
        onNo: () => R('Erst Anmeldung machen.', 'Register your address first.', 'start'),
      },
      {
        id: 'check_mail',
        questionDe: 'Briefkasten geprüft?',
        questionEn: 'Checked your mailbox?',
        doneDe: 'Gerne. 11 Ziffern, kommt vom Finanzamt.',
        doneEn: '11 digits, from the tax office.',
        keywords: [['lost', 'verloren', 'nicht erhalten']],
        onMatch: () => R('Neue Nummer anfordern — eine Woche.', 'Request new number — one week.', 'done', { done: true }),
      },
    ],
    { german: 'Bitte erklären Sie Ihr Anliegen.', english: 'Please explain.' }
  ),

  kranken: linearFlow(
    { german: 'Guten Tag, willkommen. Wie kann ich helfen?', english: 'Hello. How can I help?' },
    [
      {
        id: 'start',
        questionDe: 'Brauchen Sie Krankenversicherung?',
        questionEn: 'Need health insurance?',
        keywords: [['krankenversicherung', 'health insurance', 'versicherung']],
        onMatch: () => R('Student oder angestellt?', 'Student or employed?', 'check_status'),
      },
      {
        id: 'check_status',
        questionDe: 'Student oder Job?',
        questionEn: 'Student or job?',
        keywords: [
          ['student', 'uni', 'studier'],
          ['arbeit', 'work', 'angestellt'],
        ],
        onMatch: () => R('Etwa 120 Euro/Monat.', 'About 120 euros/month.', 'student_info'),
      },
      {
        id: 'student_info',
        questionDe: 'Bescheinigung für die Uni?',
        questionEn: 'Certificate for university?',
        doneDe: 'Perfekt. Einrichtung läuft.',
        doneEn: 'Perfect. Setting it up.',
      },
    ],
    { german: 'Bitte wiederholen.', english: 'Please repeat.' }
  ),

  schufa: linearFlow(
    { german: 'Willkommen. Was kann ich tun?', english: 'Welcome. What can I do?' },
    [
      {
        id: 'start',
        questionDe: 'Schufa-Auskunft?',
        questionEn: 'SCHUFA report?',
        keywords: [['schufa', 'credit', 'bonität']],
        onMatch: () => R('Neu in Deutschland?', 'New to Germany?', 'newcomer'),
      },
      {
        id: 'newcomer',
        questionDe: 'Für eine Wohnung?',
        questionEn: 'For an apartment?',
        keywords: [['wohnung', 'apartment', 'rent']],
        onMatch: () => R('Selbstauskunft 29,95 Euro — sofort online.', 'Self-disclosure €29.95 — instant.', 'done', { done: true }),
      },
    ],
    { german: 'Wofür brauchen Sie die Auskunft?', english: 'What do you need it for?' }
  ),

  bankkonto: linearFlow(
    { german: 'Guten Tag. Konto eröffnen?', english: 'Open an account?' },
    [
      {
        id: 'start',
        questionDe: 'Girokonto eröffnen?',
        questionEn: 'Open checking account?',
        keywords: [['konto', 'account', 'bank', 'girokonto']],
        onMatch: () => R('Reisepass und Meldebescheinigung dabei?', 'Passport and registration cert?', 'check_docs'),
      },
      {
        id: 'check_docs',
        questionDe: 'Dokumente bitte.',
        questionEn: 'Documents please.',
        onNo: () => R('Erst Anmeldung.', 'Do Anmeldung first.', 'check_docs'),
      },
      {
        id: 'check_student',
        questionDe: 'Student oder angestellt?',
        questionEn: 'Student or employed?',
        doneDe: 'IBAN sofort aktiv. Karte in 5–7 Tagen.',
        doneEn: 'IBAN active. Card in 5–7 days.',
        keywords: [['student', 'uni', 'english', 'englisch']],
      },
    ],
    { german: 'Bitte wiederholen.', english: 'Please repeat.' }
  ),

  'uni-enrollment': linearFlow(
    { german: 'Studentensekretariat. Wie kann ich helfen?', english: 'Student office. How can I help?' },
    [
      {
        id: 'start',
        questionDe: 'Immatrikulieren?',
        questionEn: 'Enroll?',
        keywords: [['immatrikulation', 'einschreib', 'enroll', 'zulassung']],
        onMatch: () => R('Alle Dokumente dabei?', 'All documents?', 'check_docs'),
      },
      {
        id: 'check_docs',
        questionDe: 'Dokumente bitte.',
        questionEn: 'Documents please.',
        onNo: () => R('Versicherungsbescheinigung holen.', 'Get insurance certificate.', 'check_docs'),
      },
      {
        id: 'check_fee',
        questionDe: 'Semesterbeitrag bezahlt?',
        questionEn: 'Semester fee paid?',
        doneDe: 'Studierendenausweis. Willkommen!',
        doneEn: 'Student ID. Welcome!',
        keywords: [['315', 'kosten', 'how much']],
        onMatch: () => R('Etwa 315 Euro.', 'About 315 euros.', 'check_fee'),
      },
    ],
    { german: 'Wie kann ich helfen?', english: 'How can I help?' }
  ),

  jobsuche: linearFlow(
    { german: 'Agentur für Arbeit. Was kann ich tun?', english: 'Employment Agency.' },
    [
      {
        id: 'start',
        questionDe: 'Arbeit suchen?',
        questionEn: 'Looking for work?',
        keywords: [['job', 'arbeit', 'bewerbung', 'visa']],
        onMatch: () => R('Job-Such-Visum?', 'Job search visa?', 'check_visa'),
      },
      {
        id: 'check_visa',
        questionDe: 'Welche Erlaubnis?',
        questionEn: 'Which permit?',
      },
      {
        id: 'check_cv',
        questionDe: 'Lebenslauf auf Deutsch?',
        questionEn: 'CV in German?',
        onNo: () => R('Bewerbungstraining nächste Woche.', 'Training next week.', 'done', { done: true }),
        doneDe: 'Registrierung erledigt!',
        doneEn: 'Registered!',
      },
    ],
    { german: 'Erzählen Sie mehr.', english: 'Tell me more.' }
  ),

  aufenthaltstitel: linearFlow(
    { german: 'Guten Tag, Ausländerbehörde. Wie kann ich Ihnen helfen?', english: 'Hello, Immigration Office. How can I help you?' },
    [
      {
        id: 'start',
        questionDe: 'Möchten Sie einen Aufenthaltstitel beantragen?',
        questionEn: 'Would you like to apply for a residence permit?',
        keywords: [['aufenthaltstitel', 'residence', 'permit', 'visa', 'visum', 'beantragen']],
        onMatch: () => R(
          'Haben Sie Reisepass, biometrisches Foto, Meldebescheinigung und Finanzierungsnachweis dabei?',
          'Do you have your passport, biometric photo, registration certificate, and proof of finances?',
          'check_docs'
        ),
      },
      {
        id: 'check_docs',
        questionDe: 'Haben Sie alle Unterlagen dabei?',
        questionEn: 'Do you have all your documents with you?',
        onNo: () => R(
          'Bitte bringen Sie Reisepass, Meldebescheinigung, Krankenversicherung und Finanzierungsnachweis mit.',
          'Please bring your passport, registration certificate, health insurance, and proof of finances.',
          'check_docs'
        ),
      },
      {
        id: 'fiktion',
        questionDe: 'Brauchen Sie eine Fiktionsbescheinigung bis die Karte fertig ist?',
        questionEn: 'Do you need a provisional certificate (Fiktionsbescheinigung) until the card is ready?',
        doneDe: 'Perfekt. Ihre Karte kommt in 4–6 Wochen. Hier ist Ihre Fiktionsbescheinigung!',
        doneEn: 'Perfect. Your card arrives in 4–6 weeks. Here is your provisional certificate!',
        keywords: [['fiktion', 'provisional', 'ablauf', 'expire', 'ja', 'yes']],
      },
    ],
    { german: 'Bitte nennen Sie Ihr Anliegen für den Aufenthaltstitel.', english: 'Please state your request regarding the residence permit.' }
  ),

  sim: linearFlow(
    { german: 'Guten Tag! Kann ich helfen?', english: 'Hello! Can I help?' },
    [
      {
        id: 'start',
        questionDe: 'SIM-Karte?',
        questionEn: 'SIM card?',
        keywords: [['sim', 'esim', 'handy', 'prepaid']],
        onMatch: () => R('Wie lange bleiben Sie?', 'How long staying?', 'duration'),
      },
      {
        id: 'duration',
        questionDe: 'Wie lange?',
        questionEn: 'How long?',
        keywords: [['week', 'woche', 'tourist', 'kurz']],
        onMatch: () => R('10 GB, 15 Euro. Reisepass bitte.', '10 GB €15. Passport please.', 'passport'),
      },
      {
        id: 'passport',
        questionDe: 'Reisepass bitte.',
        questionEn: 'Passport please.',
        doneDe: 'QR-Code scannen. Fertig!',
        doneEn: 'Scan QR. Done!',
        keywords: [['pass', 'passport', 'reisepass', 'dabei']],
      },
    ],
    { german: 'SIM oder eSIM?', english: 'SIM or eSIM?' }
  ),

  'travel-insurance': linearFlow(
    { german: 'Reiseversicherung?', english: 'Travel insurance?' },
    [
      {
        id: 'start',
        questionDe: 'Für Deutschland?',
        questionEn: 'For Germany?',
        keywords: [['insurance', 'versicherung', 'reise', 'schengen']],
        onMatch: () => R('Wie viele Tage?', 'How many days?', 'duration'),
      },
      {
        id: 'duration',
        questionDe: 'Wie lange?',
        questionEn: 'How long?',
        keywords: [['14', 'week', 'woche']],
        onMatch: () => R('25 Euro, Notfälle abgedeckt.', '€25, emergencies covered.', 'confirm'),
      },
      {
        id: 'confirm',
        questionDe: 'Für Schengen genug?',
        questionEn: 'Enough for Schengen?',
        doneDe: 'Police per E-Mail. Gute Reise!',
        doneEn: 'Policy by email. Safe travels!',
      },
    ],
    { german: 'Wie viele Tage?', english: 'How many days?' }
  ),

  emergency: linearFlow(
    { german: 'Polizei, was ist passiert?', english: 'Police, what happened?' },
    [
      {
        id: 'start',
        questionDe: 'Was ist passiert?',
        questionEn: 'What happened?',
        keywords: [['passport', 'reisepass', 'lost', 'verloren', 'stolen']],
        onMatch: () => R('Anzeige, dann Botschaft.', 'Report, then embassy.', 'embassy'),
      },
      {
        id: 'embassy',
        questionDe: 'Kopie des Passes?',
        questionEn: 'Copy of passport?',
        doneDe: 'Botschaft anrufen. Notpass 1–2 Tage.',
        doneEn: 'Call embassy. Emergency passport 1–2 days.',
        keywords: [['termin', 'appointment', 'wo', 'where']],
      },
    ],
    { german: 'Bitte beschreiben.', english: 'Please describe.' }
  ),
}
