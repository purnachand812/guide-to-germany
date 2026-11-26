import React from 'react'
import { formatTimezoneLabel } from '../utils/timezone'
import { getCountry } from '../data/countries'
import { formatDueDate } from '../i18n/locale'
import { t } from '../i18n/translations'

const statusStyles = {
  overdue: 'bg-red-50 border-red-200 text-red-800',
  urgent: 'bg-orange-50 border-orange-200 text-orange-800',
  soon: 'bg-amber-50 border-amber-200 text-amber-800',
  ok: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  done: 'bg-gray-50 border-gray-200 text-gray-500',
}

const statusLabel = {
  overdue: 'deadlineOverdue',
  urgent: 'deadlineUrgent',
  soon: 'deadlineSoon',
  ok: 'deadlineOk',
  done: 'done',
}

export function DeadlineBanner({ deadlines, language, onPress }) {
  const active = deadlines.filter((d) => d.status !== 'done')
  const next = active.find((d) => d.daysLeft >= 0) || active[0]
  if (!next) return null

  return (
    <button
      onClick={onPress}
      className={`w-full text-left rounded-2xl border p-3 mb-4 transition-all active:scale-[0.99] ${statusStyles[next.status]}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide opacity-80">{t(language, 'nextDeadline')}</p>
          <p className="font-bold text-sm mt-0.5">{next.title}</p>
          <p className="text-xs mt-1 opacity-90">
            {next.daysLeft < 0
              ? t(language, 'daysOverdue', { n: Math.abs(next.daysLeft) })
              : next.daysLeft === 0
                ? t(language, 'dueToday')
                : t(language, 'daysLeft', { n: next.daysLeft })}
            {' · '}
            {formatDueDate(next.dueDate, language)}
          </p>
        </div>
        <span className="text-2xl shrink-0">{next.daysLeft <= 3 ? '⚠️' : '📅'}</span>
      </div>
    </button>
  )
}

export default function DeadlinePanel({ deadlines, language, onStepSelect, profile }) {
  const timeZone = deadlines[0]?.timeZone
  const country = profile?.homeCountry ? getCountry(profile.homeCountry) : null

  if (deadlines.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <div className="text-4xl mb-2">📅</div>
        <p className="text-sm">{t(language, 'noDeadlines')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-4 border border-indigo-100">
        <h2 className="font-bold text-gray-900">{t(language, 'deadlineTitle')}</h2>
        <p className="text-sm text-gray-600 mt-1">{t(language, 'deadlineDesc')}</p>
        {timeZone && (
          <p className="text-xs text-indigo-700 mt-2 bg-white/60 rounded-lg px-2 py-1.5 inline-block">
            🕐 {t(language, 'deadlineTimezoneNote', {
              country: country ? `${country.flag} ${country.name}` : formatTimezoneLabel(timeZone),
            })}
          </p>
        )}
      </div>

      {deadlines.map((d) => (
        <div
          key={d.id}
          className={`rounded-2xl border p-4 ${statusStyles[d.status]}`}
        >
          <div className="flex justify-between items-start gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wide opacity-70">
                {t(language, statusLabel[d.status])}
              </span>
              <h3 className="font-bold text-gray-900 mt-0.5">{d.title}</h3>
              <p className="text-xs mt-1 opacity-90">{formatDueDate(d.dueDate, language)}</p>
            </div>
            <div className="text-right shrink-0">
              {d.status === 'done' ? (
                <p className="text-2xl font-black text-emerald-600">✓</p>
              ) : (
                <>
                  <p className="text-2xl font-black">{d.daysLeft < 0 ? `+${Math.abs(d.daysLeft)}` : d.daysLeft}</p>
                  <p className="text-[10px] font-medium opacity-70">{t(language, 'days')}</p>
                </>
              )}
            </div>
          </div>
          <p className="text-xs mt-2 leading-relaxed opacity-90">{d.note}</p>
          {onStepSelect && (
            <button
              onClick={() => onStepSelect(d.id)}
              className="mt-3 text-xs font-bold underline opacity-80 hover:opacity-100"
            >
              {t(language, 'openStep')} →
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
