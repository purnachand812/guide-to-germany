import React from 'react'
import { t } from '../i18n/translations'

const pathKeys = {
  student: 'studentPath',
  work: 'workPath',
  visitor: 'visitorPath',
}

const urgencyDots = {
  critical: 'bg-red-500',
  important: 'bg-orange-400',
  recommended: 'bg-blue-500',
  optional: 'bg-gray-400',
}

const statusStyles = {
  locked: { bg: 'bg-gray-100', text: 'text-gray-500', icon: '⏳', labelKey: 'upNext' },
  current: { bg: 'bg-blue-100', text: 'text-primary', icon: '▶', labelKey: 'current' },
  done: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: '✓', labelKey: 'done' },
}

export default function JourneyMap({
  persona,
  steps,
  checklist = {},
  getStepStatus,
  onStepSelect,
  onOpenHelp,
  language,
  profile,
}) {
  const currentIndex = steps.findIndex((s, i) => getStepStatus(s, i) === 'current')
  const currentStep = currentIndex >= 0 ? steps[currentIndex] : null

  const getStepProgress = (step) => {
    const total = step.checklistItems?.length || 0
    if (total === 0) return { done: 0, total: 0 }
    const done = step.checklistItems.filter((_, i) => checklist[`${step.id}-${i}`]).length
    return { done, total }
  }

  return (
    <div className="animate-fade-in pb-4 space-y-5">
      {/* Focused "Do this next" hero card for effortless navigation */}
      {currentStep && (
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-2xl p-4 shadow-lg shadow-blue-600/20">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              {t(language, 'nextUpLabel')} · #{currentIndex + 1}
            </span>
            <span className="text-xs text-blue-100 font-medium">
              {getStepProgress(currentStep).done}/{getStepProgress(currentStep).total}{' '}
              {t(language, 'checklist')}
            </span>
          </div>
          <h2 className="text-lg font-extrabold leading-snug">{currentStep.titleGerman}</h2>
          <p className="text-xs text-blue-100 font-medium">{currentStep.titleEnglish}</p>
          <p className="text-xs text-blue-50/90 mt-2 leading-relaxed line-clamp-2">
            {currentStep.description}
          </p>
          <button
            onClick={() => onStepSelect(currentStep.id)}
            className="mt-3.5 w-full bg-white text-primary hover:bg-blue-50 font-bold py-2.5 rounded-xl text-sm shadow-sm active:scale-[0.99] transition-all"
          >
            {t(language, 'startStep')} →
          </button>
        </div>
      )}

      {/* Quick shortcut to Reddit/Community Survival Q&A & Letter Decoder */}
      {onOpenHelp && (
        <button
          onClick={onOpenHelp}
          className="w-full flex items-center justify-between gap-3 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200/80 rounded-2xl px-4 py-3 text-left transition-colors active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl shrink-0">✉️</span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-indigo-950 truncate">
                {t(language, 'survivalShortcutTitle')}
              </p>
              <p className="text-[11px] text-indigo-700 truncate">
                {t(language, 'survivalShortcutDesc')}
              </p>
            </div>
          </div>
          <span className="text-indigo-600 font-bold text-sm shrink-0">→</span>
        </button>
      )}

      {profile?.hasHousing === false && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 leading-relaxed">
          🏠 {t(language, 'hasHousingNoDesc')} — {t(language, 'anmeldungDeadlineNote')}
        </div>
      )}

      {/* Compact, scannable full roadmap */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-base font-bold text-gray-900">{t(language, 'yourJourney')}</h3>
          <span className="text-xs text-gray-500 font-medium">{t(language, pathKeys[persona])}</span>
        </div>

        <div className="space-y-2.5">
          {steps.map((step, index) => {
            const status = getStepStatus(step, index)
            const badge = statusStyles[status]
            const urgency = step.urgency?.[persona] ?? 'recommended'
            const prog = getStepProgress(step)

            return (
              <button
                key={step.id}
                onClick={() => onStepSelect(step.id)}
                className={`w-full text-left flex items-center gap-3.5 p-3.5 rounded-2xl border-2 transition-all active:scale-[0.99] animate-slide-in ${
                  status === 'current'
                    ? 'bg-blue-50/40 border-primary shadow-sm'
                    : status === 'done'
                      ? 'bg-emerald-50/30 border-emerald-200'
                      : 'bg-white border-gray-100 hover:border-gray-200 shadow-sm'
                }`}
                style={{ animationDelay: `${index * 40}ms` }}
              >
                {/* Step number circle */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                    status === 'done'
                      ? 'bg-emerald-500 text-white'
                      : status === 'current'
                        ? 'bg-primary text-white ring-4 ring-primary/15'
                        : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {status === 'done' ? '✓' : index + 1}
                </div>

                {/* Step summary */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${urgencyDots[urgency]}`}
                      aria-hidden="true"
                    />
                    <h4 className="font-bold text-gray-900 text-sm truncate">
                      {step.titleGerman}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-0.5">{step.titleEnglish}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${badge.bg} ${badge.text}`}
                    >
                      {badge.icon} {t(language, badge.labelKey)}
                    </span>
                    {prog.total > 0 && (
                      <span className="text-[11px] text-gray-400 font-medium">
                        {prog.done}/{prog.total}
                      </span>
                    )}
                  </div>
                </div>

                <span className="text-gray-400 text-base shrink-0">›</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
