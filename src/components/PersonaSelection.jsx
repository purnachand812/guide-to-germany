import React from 'react'
import { t } from '../i18n/translations'

const personas = [
  {
    id: 'student',
    emoji: '🎓',
    titleKey: 'student',
    descKey: 'studentDesc',
    gradient: 'from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100',
    border: 'hover:border-primary',
  },
  {
    id: 'work',
    emoji: '💼',
    titleKey: 'work',
    descKey: 'workDesc',
    gradient: 'from-slate-50 to-blue-50 hover:from-slate-100 hover:to-blue-100',
    border: 'hover:border-primary',
  },
  {
    id: 'visitor',
    emoji: '✈️',
    titleKey: 'visitor',
    descKey: 'visitorDesc',
    gradient: 'from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100',
    border: 'hover:border-emerald-500',
  },
]

export default function PersonaSelection({ onSelect, language }) {
  return (
    <div className="animate-fade-in">
      <div className="text-center pt-4 pb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-3xl mb-4">
          🇩🇪
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2 leading-tight">
          {t(language, 'whyMoving')}
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed px-2">
          {t(language, 'choosePersona')}
        </p>
      </div>

      <div className="space-y-3">
        {personas.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={`w-full bg-gradient-to-br ${p.gradient} border-2 border-gray-200 ${p.border} rounded-2xl p-5 text-left shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-200`}
          >
            <div className="text-3xl mb-3">{p.emoji}</div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">{t(language, p.titleKey)}</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{t(language, p.descKey)}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
