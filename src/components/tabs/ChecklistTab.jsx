import React from 'react'
import { t } from '../../i18n/translations'

export default function ChecklistTab({
  step,
  checklist,
  isStepComplete = false,
  onToggleChecklistItem,
  onMarkComplete,
  onGoToVault,
  language,
}) {
  const items = step.checklistItems || []
  const completedCount = items.filter((_, i) => checklist[`${step.id}-${i}`]).length
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0
  const allDone = completedCount === items.length && items.length > 0

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex justify-between text-sm font-semibold mb-2">
          <span className="text-gray-700">📊 {t(language, 'completion')}</span>
          <span className="text-primary">
            {completedCount}/{items.length}
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {onGoToVault && (
        <button
          onClick={onGoToVault}
          className="w-full flex items-center justify-between gap-2 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-2xl p-3 text-sm transition-colors"
        >
          <span className="text-violet-900 font-medium">📁 {t(language, 'vaultTitle')}</span>
          <span className="text-violet-600 text-xs font-bold">{t(language, 'uploadDoc')} →</span>
        </button>
      )}

      {/* Items */}
      <div className="space-y-2">
        {items.map((item, index) => {
          const isChecked = checklist[`${step.id}-${index}`] || false
          return (
            <button
              key={index}
              onClick={() => onToggleChecklistItem(index)}
              className={`w-full flex items-start gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200 active:scale-[0.99] ${
                isChecked
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-white border-gray-100 hover:border-primary/30 hover:bg-blue-50/50 shadow-sm'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  isChecked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-300 bg-white'
                }`}
              >
                {isChecked && <span className="text-xs font-bold">✓</span>}
              </div>
              <span
                className={`text-sm leading-relaxed ${
                  isChecked ? 'line-through text-gray-400' : 'text-gray-700'
                }`}
              >
                {item}
              </span>
            </button>
          )
        })}
      </div>

      {allDone && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center animate-fade-in">
          <div className="text-3xl mb-2">✅</div>
          <p className="text-emerald-800 font-semibold text-sm">{t(language, 'allChecked')}</p>
          {onMarkComplete && (
            <button
              onClick={onMarkComplete}
              disabled={isStepComplete}
              className={`mt-3 text-sm font-semibold px-4 py-2 rounded-xl transition-colors ${
                isStepComplete
                  ? 'bg-emerald-100 text-emerald-800 cursor-default'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isStepComplete
                ? `✓ ${t(language, 'stepMarkedComplete')}`
                : `${t(language, 'markStepComplete')} ✓`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
