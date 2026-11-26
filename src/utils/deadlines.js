import {
  resolveTimezone,
  getTodayInTimezone,
  addDaysToIso,
  daysBetweenIso,
  parseIsoDate,
} from './timezone'

/** Today's date in the user's profile timezone (or browser if no profile yet) */
export function getLocalTodayString(profile = null) {
  return getTodayInTimezone(resolveTimezone(profile))
}

export function parseLocalDate(iso) {
  const p = parseIsoDate(iso)
  if (!p) return new Date(NaN)
  return new Date(p.y, p.m - 1, p.d)
}

export function toLocalDateString(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Compute legal/admin deadlines using the user's home-country timezone */
export function computeDeadlines(profile, persona, completedStepIds = null) {
  if (!profile?.moveInDate) return []

  const moveInIso = profile.moveInDate
  if (!parseIsoDate(moveInIso)) return []

  const timeZone = resolveTimezone(profile)
  const todayIso = getTodayInTimezone(timeZone)
  const completedSet = completedStepIds instanceof Set
    ? completedStepIds
    : new Set(completedStepIds || [])

  const deadlines = []

  const add = (id, title, titleDe, daysFromMoveIn, severity, note, localeKey = id) => {
    const dueIso = addDaysToIso(moveInIso, daysFromMoveIn)
    const diff = daysBetweenIso(todayIso, dueIso)
    const isDone = completedSet.has(id)
    deadlines.push({
      id,
      localeKey,
      title,
      titleDe,
      dueDate: dueIso,
      daysLeft: diff,
      severity,
      note,
      status: isDone
        ? 'done'
        : diff < 0
          ? 'overdue'
          : diff <= 3
            ? 'urgent'
            : diff <= 7
              ? 'soon'
              : 'ok',
      timeZone,
    })
  }

  if (persona === 'student' || persona === 'work') {
    add(
      'anmeldung',
      'Anmeldung (city registration)',
      'Anmeldung',
      14,
      'critical',
      'Legal deadline: register within 14 days of moving in. Fine up to €1,000 if missed.'
    )
    add(
      'steuer',
      'Check mailbox for Steuer-ID',
      'Steuer-ID prüfen',
      28,
      'important',
      'Tax ID letter arrives 2–4 weeks after Anmeldung — needed for work & banking.'
    )
    if (persona === 'student') {
      add(
        'kranken',
        'Health insurance for uni',
        'Krankenversicherung',
        21,
        'critical',
        'Mandatory before university enrollment. ~€120/month student rate.'
      )
      add(
        'uni-enrollment',
        'University enrollment',
        'Uni-Einschreibung',
        45,
        'important',
        'Check your Zulassungsbescheid for the exact Immatrikulation deadline.'
      )
    }
    if (persona === 'work') {
      add(
        'kranken',
        'Health insurance',
        'Krankenversicherung',
        14,
        'critical',
        'Mandatory from first day of employment. Employer may register you.',
        'kranken-work'
      )
      add(
        'bankkonto',
        'Open bank account',
        'Bankkonto',
        21,
        'important',
        'Needed for salary payments. Bring Meldebescheinigung + passport.'
      )
    }
    add(
      'aufenthaltstitel',
      'Residence permit (Ausländerbehörde)',
      'Aufenthaltstitel',
      90,
      'critical',
      'Non-EU citizens: apply before your entry visa expires (usually within 90 days).'
    )
  }

  if (persona === 'visitor') {
    add(
      'sim',
      'Get connected (SIM/eSIM)',
      'SIM-Karte',
      0,
      'important',
      'Do this at the airport or first day — passport required for registration.'
    )
    add(
      'travel-insurance',
      'Travel insurance active',
      'Reiseversicherung',
      -1,
      'critical',
      'Must be valid before entry for Schengen visa holders (€30k coverage).'
    )
  }

  return deadlines.sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1
    if (b.status === 'done' && a.status !== 'done') return -1
    return a.daysLeft - b.daysLeft
  })
}
