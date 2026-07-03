import React from 'react'
import { t } from '../i18n/translations'

const pathKeys = {
  student: 'studentPath',
  work: 'workPath',
  visitor: 'visitorPath',
}

const urgencyStyles = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  important: 'bg-orange-100 text-orange-700 border-orange-200',
  recommended: 'bg-blue-100 text-blue-700 border-blue-200',
  optional: 'bg-gray-100 text-gray-600 border-gray-200',
}

const statusStyles = {
  locked: { bg: 'bg-gray-100', text: 'text-gray-500', icon: '🔒' },
  current: { bg: 'bg-blue-100', text: 'text-primary', icon: '▶' },
  done: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: '✓' },
}

export default function JourneyMap({ persona, steps, getStepStatus, onStepSelect, language, profile }) {
  return (
    <div className="animate-fade-in pb-4">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">{t(language, 'yourJourney')}</h2>
        <p className="text-sm text-gray-500 mt-0.5">{t(language, pathKeys[persona])}</p>
      </div>

      {profile?.hasHousing === false && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-2xl p-3 text-sm text-amber-900">
          🏠 {t(language, 'hasHousingNoDesc')} — {t(language, 'anmeldungDeadlineNote')}
        </div>
      )}

      <div className="relative">
        {steps.map((step, index) => {
          const status = getStepStatus(step, index)
          const badge = statusStyles[status]
          const urgency = step.urgency?.[persona] ?? 'recommended'

          return (
            <div key={step.id} className="relative flex gap-4 animate-slide-in" style={{ animationDelay: `${index * 60}ms` }}>
              {/* Stepper line */}
              <div className="flex flex-col items-center shrink-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-sm ${
                    status === 'done'
                      ? 'bg-emerald-500 text-white'
                      : status === 'current'
                        ? 'bg-primary text-white ring-4 ring-primary/20'
                        : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {status === 'done' ? '✓' : index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-0.5 flex-1 min-h-[2rem] my-1 ${
                      status === 'done' ? 'bg-emerald-300' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>

              {/* Card */}
              <div className="flex-1 pb-5">
                <div
                  className={`bg-white rounded-2xl border-2 p-4 shadow-sm transition-all duration-200 ${
                    status === 'current'
                      ? 'border-primary shadow-md shadow-primary/10'
                      : status === 'done'
                        ? 'border-emerald-200'
                        : 'border-gray-100 opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 leading-snug">{step.titleGerman}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{step.titleEnglish}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}
                    >
                      {badge.icon} {t(language, status)}
                    </span>
                  </div>

                  <span
                    className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full border mb-2 ${urgencyStyles[urgency]}`}
                  >
                    {t(language, `urgency${urgency.charAt(0).toUpperCase()}${urgency.slice(1)}`)}
                  </span>

                  <p className="text-sm text-gray-600 leading-relaxed mb-3">{step.description}</p>

                  <button
                    onClick={() => onStepSelect(step.id)}
                    className={`w-full font-semibold py-2.5 rounded-xl text-sm transition-all duration-200 ${
                      status === 'done'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : status === 'current'
                          ? 'bg-primary hover:bg-primary-dark text-white shadow-sm hover:shadow'
                          : 'bg-white text-primary border border-primary/30 hover:bg-blue-50'
                    }`}
                  >
                    {t(language, 'startStep')} →
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
