import React, { useState } from 'react'
import { t } from '../i18n/translations'

export default function Tour({ language, onClose }) {
  const steps = [
    { icon: '👋', title: t(language, 'tour1Title'), body: t(language, 'tour1Body') },
    { icon: '🗺️', title: t(language, 'tour2Title'), body: t(language, 'tour2Body') },
    { icon: '⏰', title: t(language, 'tour3Title'), body: t(language, 'tour3Body') },
    { icon: '🔒', title: t(language, 'tour4Title'), body: t(language, 'tour4Body') },
    { icon: '⚙️', title: t(language, 'tour5Title'), body: t(language, 'tour5Body') },
  ]

  const [index, setIndex] = useState(0)
  const isLast = index === steps.length - 1
  const step = steps[index]

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 pb-7 animate-fade-in">
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-gray-400 text-sm font-medium hover:text-gray-600"
        >
          {t(language, 'tourSkip')}
        </button>

        <div className="text-center pt-4">
          <div className="text-5xl mb-3">{step.icon}</div>
          <h2 className="text-xl font-bold text-gray-900">{step.title}</h2>
          <p className="text-sm text-gray-600 leading-relaxed mt-2">{step.body}</p>
        </div>

        <div className="flex justify-center gap-1.5 mt-6">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-primary' : 'w-1.5 bg-gray-200'}`}
            />
          ))}
        </div>

        <div className="flex gap-2 mt-6">
          {index > 0 && (
            <button
              onClick={() => setIndex((i) => i - 1)}
              className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium"
            >
              ← {t(language, 'tourBack')}
            </button>
          )}
          <button
            onClick={() => (isLast ? onClose() : setIndex((i) => i + 1))}
            className="flex-1 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
          >
            {isLast ? t(language, 'tourDone') : `${t(language, 'tourNext')} →`}
          </button>
        </div>
      </div>
    </div>
  )
}
