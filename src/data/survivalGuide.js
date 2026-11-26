/**
 * Community Survival Guide — built from the most frequent, high-anxiety, and
 * commonly misunderstood questions newcomers ask on r/germany, r/berlin,
 * r/Munich, and r/StudyInGermany.
 */

export const LETTER_DECODER = [
  {
    id: 'beitragsservice',
    term: 'ARD ZDF Beitragsservice',
    urgency: 'important',
    urgencyLabel: 'Act within 4 weeks',
    summary: 'Mandatory German TV/radio broadcast fee (€18.36/month per apartment, NOT per person).',
    action: [
      'If you live alone: register online at rundfunkbeitrag.de and set up SEPA direct debit.',
      'If a flatmate/partner already pays: go to rundfunkbeitrag.de → "Wohnung ist bereits angemeldet" and enter their 9-digit Beitragsnummer.',
      'Never ignore this letter — fines and debt collectors escalate automatically.',
    ],
    relatedStep: 'anmeldung',
  },
  {
    id: 'mahnung',
    term: 'Mahnung / Zahlungserinnerung',
    urgency: 'critical',
    urgencyLabel: 'Urgent — do not ignore',
    summary: 'An overdue payment reminder. Ignoring it adds late fees and can damage your SCHUFA credit score.',
    action: [
      'Check the sender, invoice number (Rechnungsnummer), and IBAN carefully.',
      'If valid, pay immediately and keep the transfer confirmation.',
      'If it is an error (e.g., already paid or cancelled), reply in writing with proof before the deadline.',
    ],
    relatedStep: 'schufa',
  },
  {
    id: 'steuerklasse6',
    term: 'Steuerklasse VI (6)',
    urgency: 'critical',
    urgencyLabel: 'Fix before next payslip',
    summary: 'Emergency highest tax bracket (~40–45% deducted) — usually happens when your employer does not have your Steuer-ID yet.',
    action: [
      'Give your HR/payroll your 11-digit Steuer-ID as soon as it arrives.',
      'If you already gave it, contact your local Finanzamt (or message via ELSTER) with your Meldebescheinigung to switch to Steuerklasse I.',
      'Don\'t panic: every cent overpaid is refunded when you file your annual tax return (Steuererklärung).',
    ],
    relatedStep: 'steuer',
  },
  {
    id: 'fiktion',
    term: 'Fiktionsbescheinigung',
    urgency: 'important',
    urgencyLabel: 'Check the ticked box!',
    summary: 'Provisional certificate proving your stay in Germany is legal while waiting for your residence permit card.',
    action: [
      '§81 Abs. 4 (box 3): Your previous visa/work rights continue AND you CAN travel abroad and re-enter Germany.',
      '§81 Abs. 3 (box 1 or 2): Legal stay inside Germany, but you CANNOT re-enter if you leave Germany.',
      'Always carry it together with your passport and expired permit.',
    ],
    relatedStep: 'aufenthaltstitel',
  },
  {
    id: 'kirchensteuer',
    term: 'Kirchensteuer (Church Tax)',
    urgency: 'info',
    urgencyLabel: 'Save 8–9% of income tax',
    summary: 'If you declare Catholic or Protestant at Anmeldung, Germany automatically deducts an extra 8–9% of your income tax.',
    action: [
      'At Anmeldung: if you do not belong to a German tax-collecting church, leave religion blank or write "keine" (none).',
      'Already registered by mistake? Book a "Kirchenaustritt" appointment at your local Amtsgericht or Standesamt (~€30 one-time fee) and keep the certificate forever.',
    ],
    relatedStep: 'anmeldung',
  },
  {
    id: 'nebenkosten',
    term: 'Nebenkostenabrechnung',
    urgency: 'info',
    urgencyLabel: 'Review within 12 months',
    summary: 'Annual utility settlement (heating, water, trash) comparing your monthly prepayments against actual usage.',
    action: [
      'You either get a refund (Guthaben) or owe an extra payment (Nachzahlung).',
      'Landlords must send it within 12 months of the billing period — late bills are usually invalid.',
      'If the amount looks wildly wrong, ask for receipts (Belegeinsicht) or consult a local Mieterverein.',
    ],
    relatedStep: 'anmeldung',
  },
]

export const SURVIVAL_CATEGORIES = [
  { id: 'all', icon: '✨', label: 'All' },
  { id: 'bureaucracy', icon: '🏛️', label: 'Bureaucracy' },
  { id: 'housing', icon: '🏠', label: 'Housing & Scams' },
  { id: 'money', icon: '💶', label: 'Money & Tax' },
  { id: 'visa', icon: '🛂', label: 'Visas & Work' },
]

export const SURVIVAL_QA = [
  {
    id: 'no-anmeldung-slot',
    category: 'bureaucracy',
    badge: '🔥 Most Asked',
    badgeTone: 'red',
    question: 'No Bürgeramt appointment within 14 days — will I get fined €1,000?',
    shortAnswer: 'No, as long as you book the earliest available slot and keep proof.',
    details: [
      'In Berlin, Munich, and Hamburg, slots are often booked 4–8 weeks out. Authorities know this and rarely fine newcomers who booked early.',
      'Pro tip: Refresh the booking portal between 07:00 and 08:30 AM on weekdays — cancelled same-day slots drop then.',
      'Take a screenshot of your booking confirmation or "no slots available" page as proof of good faith.',
    ],
    keywords: ['14 days', 'no appointment', 'fine', '1000', 'no slots', 'late anmeldung', 'buergeramt full'],
    relatedStep: 'anmeldung',
  },
  {
    id: 'sublet-no-anmeldung',
    category: 'housing',
    badge: '⚠️ Big Trap',
    badgeTone: 'amber',
    question: 'A flat/WG says "Anmeldung not possible" — should I take it?',
    shortAnswer: 'Avoid it. It is almost always an illegal sublet and blocks your Tax ID, bank, and visa.',
    details: [
      'Under German law (§19 BMG), anyone legally renting to you (even a main tenant) MUST sign a Wohnungsgeberbestätigung.',
      'If they refuse, they are usually subletting without the landlord\'s written permission.',
      'NEVER buy a fake Wohnungsgeberbestätigung online — submitting a forged form is a criminal offense (§271 StGB) that can void your visa.',
    ],
    keywords: ['no anmeldung', 'anmeldung not possible', 'sublet', 'untermiete', 'zwischenmiete', 'fake'],
    relatedStep: 'anmeldung',
  },
  {
    id: 'apartment-scams',
    category: 'housing',
    badge: '🚨 Scam Alert',
    badgeTone: 'red',
    question: 'How do I spot German apartment & Telegram/Airbnb rental scams?',
    shortAnswer: 'Never transfer rent or deposit before seeing the flat in person (or verified live video) and checking ID.',
    details: [
      'Classic red flags: landlord claims to be abroad (UK/Spain/Dubai), asks for "Airbnb escrow" or Western Union/crypto, or pressures you to pay today.',
      'Fake-key scam: even if someone hands you a key on Telegram, verify they are the real owner or have written landlord permission to sublet.',
      'Know your right: German law (§551 BGB) lets you pay the deposit (Kaution, max 3 cold rents) in 3 equal monthly installments starting on move-in day.',
    ],
    keywords: ['scam', 'apartment scam', 'deposit', 'kaution', 'airbnb', 'telegram', 'fake landlord', 'fraud'],
    relatedStep: 'schufa',
  },
  {
    id: 'rundfunkbeitrag-wg',
    category: 'bureaucracy',
    badge: '🔥 Most Asked',
    badgeTone: 'red',
    question: 'I got a scary ARD/ZDF (Rundfunkbeitrag) letter — my flatmate already pays!',
    shortAnswer: 'Only ONE person per apartment pays €18.36/month, but you MUST link your name online.',
    details: [
      'Every resident gets a letter after Anmeldung because the city shares registrations with Beitragsservice.',
      'Ask your paying flatmate/partner for their 9-digit Beitragsnummer.',
      'Go to rundfunkbeitrag.de → "Wohnung ist bereits angemeldet" and enter their number. Never ignore the letter or fines will pile up.',
    ],
    keywords: ['rundfunkbeitrag', 'gez', 'ard', 'zdf', 'tv tax', 'broadcast', 'beitragsservice', '18.36', 'flatmate'],
    relatedStep: 'anmeldung',
  },
  {
    id: 'steuerklasse-6-shock',
    category: 'money',
    badge: '⚠️ Big Trap',
    badgeTone: 'amber',
    question: 'Why was 45% taken from my first paycheck? (Steuerklasse 6)',
    shortAnswer: 'Your employer didn\'t have your Steuer-ID in ELStAM yet, triggering emergency Tax Class 6.',
    details: [
      'Until your Steuer-ID links to your employer electronically, payroll must tax you in Steuerklasse VI (meant for second jobs).',
      'Send your 11-digit Steuer-ID to HR immediately; if it\'s still delayed, call or visit your Finanzamt with your Meldebescheinigung.',
      'Once switched to Steuerklasse I, HR often corrects the next payslip — and any remaining overpayment comes back in your tax return (Steuererklärung).',
    ],
    keywords: ['steuerklasse 6', 'tax class 6', 'first paycheck', 'salary', 'half my salary', 'elstam', 'overtaxed'],
    relatedStep: 'steuer',
  },
  {
    id: 'church-tax-trap',
    category: 'money',
    badge: '💡 Pro Tip',
    badgeTone: 'blue',
    question: 'Should I put my religion on the Anmeldung form? (Kirchensteuer)',
    shortAnswer: 'Writing Catholic or Protestant adds an automatic 8–9% church tax on top of your income tax.',
    details: [
      'In Germany, the state collects church tax (8% in Bavaria/BW, 9% elsewhere) directly from your salary if you register as Roman Catholic (rk) or Protestant (ev).',
      'If you do not want to pay German church tax, leave the religion field blank or write "keine" at Anmeldung.',
      'Already registered by mistake? You can formally leave (Kirchenaustritt) at your local Amtsgericht/Standesamt for ~€30.',
    ],
    keywords: ['church tax', 'kirchensteuer', 'religion', 'catholic', 'protestant', 'kirchenaustritt'],
    relatedStep: 'anmeldung',
  },
  {
    id: 'auslaenderbehoerde-ghosting',
    category: 'visa',
    badge: '🔥 Most Asked',
    badgeTone: 'red',
    question: 'My visa is expiring and Ausländerbehörde isn\'t replying — am I illegal?',
    shortAnswer: 'No! Applying before your visa expires legally extends your stay (§81 AufenthG).',
    details: [
      'Save every email, online form PDF, and auto-reply showing you applied BEFORE your expiration date.',
      'If they ignore emails for weeks, send your request via tracked physical mail (Einwurf-Einschreiben) — German offices legally log physical mail.',
      'Request a Fiktionsbescheinigung if you need proof for your employer or travel. Check whether §81 Abs. 4 (allows travel) or Abs. 3 (no re-entry) is ticked.',
    ],
    keywords: ['auslaenderbehoerde', 'visa expiring', 'fiktionsbescheinigung', 'not replying', 'ghosting', 'illegal', '81'],
    relatedStep: 'aufenthaltstitel',
  },
  {
    id: 'catch-22-bank-anmeldung',
    category: 'money',
    badge: '💡 Pro Tip',
    badgeTone: 'blue',
    question: 'Catch-22: Bank wants Anmeldung, landlord wants a German IBAN — what do I do?',
    shortAnswer: 'Use a fast digital bank (N26, Wise, Revolut) or blocked-account payout first, then open a traditional bank later if needed.',
    details: [
      'By EU law (IBAN discrimination is illegal), any SEPA IBAN works for rent and salary — though some landlords prefer a DE-IBAN.',
      'N26 and Wise offer quick online verification with your passport and give you a working IBAN within days.',
      'Once you have your Meldebescheinigung, you can easily open a free student/giro account at Sparkasse, ING, DKB, or Commerzbank.',
    ],
    keywords: ['catch 22', 'iban', 'bank without anmeldung', 'n26', 'wise', 'blocked account', 'sperrkonto'],
    relatedStep: 'bankkonto',
  },
  {
    id: 'student-insurance-trap',
    category: 'visa',
    badge: '⚠️ Big Trap',
    badgeTone: 'amber',
    question: 'Student health insurance: Public (TK/AOK) vs. Private — what\'s the catch?',
    shortAnswer: 'If you waive public insurance for private as a student, you CANNOT switch back to public until you graduate!',
    details: [
      'Public student insurance (~€120–135/month for students under 30) covers almost everything with no upfront bills and lets you stay in the public system when you start working.',
      'Cheap private "expat" plans often reject pre-existing conditions and force you to pay doctors upfront and claim reimbursement.',
      'If you are over 30, you lose the discounted student public rate — compare voluntary public (~€220+/mo) vs. full private carefully.',
    ],
    keywords: ['public vs private', 'private insurance', 'student insurance', 'over 30', 'tk', 'aok', 'switch back'],
    relatedStep: 'kranken',
  },
  {
    id: 'student-work-hours',
    category: 'visa',
    badge: '💡 Pro Tip',
    badgeTone: 'blue',
    question: 'How many hours can international students legally work in Germany?',
    shortAnswer: 'Up to 140 full days or 280 half days per year (or up to 20 hours/week as a Werkstudent).',
    details: [
      'Since March 2024, non-EU students can work 140 full days (>4h) or 280 half days (≤4h) per calendar year without extra Ausländerbehörde approval.',
      'To keep your discounted student health insurance status, stay at ≤20 hours/week during lecture periods (full-time is allowed during semester breaks).',
      'University jobs (HiWi / studentische Hilfskraft) generally do not count against the 140-day cap, though you should inform the Ausländerbehörde.',
    ],
    keywords: ['work hours', '140 days', '20 hours', 'werkstudent', 'hiwi', 'part time', 'student job'],
    relatedStep: 'jobsuche',
  },
]

export function matchSurvivalQa(query) {
  const q = String(query || '').toLowerCase()
  if (!q.trim()) return null
  let best = null
  let bestScore = 0
  for (const item of SURVIVAL_QA) {
    let score = 0
    for (const kw of item.keywords) {
      if (q.includes(kw)) score += 2
    }
    if (score > bestScore) {
      bestScore = score
      best = item
    }
  }
  return bestScore >= 2 ? best : null
}
