import React from 'react'
import { t } from '../i18n/translations'

const PRIVACY_URL = 'https://purnachand812.github.io/guide-to-germany/privacy-policy.html'

export default function Disclaimer({ language, onAccept }) {
  const points = [
    { icon: 'ℹ️', text: t(language, 'disclaimerPoint1') },
    { icon: '🏛️', text: t(language, 'disclaimerPoint2') },
    { icon: '✅', text: t(language, 'disclaimerPoint3') },
    { icon: '🔒', text: t(language, 'disclaimerPoint4') },
  ]

  return (
    <div className="animate-fade-in flex flex-col min-h-[70vh]">
      <div className="text-center pt-4">
        <div className="text-5xl mb-3">🇩🇪</div>
        <h2 className="text-2xl font-bold text-gray-900">{t(language, 'appName')}</h2>
        <p className="text-sm text-gray-500 mt-1">{t(language, 'disclaimerTitle')}</p>
      </div>

      <p className="text-sm text-gray-600 leading-relaxed mt-6">
        {t(language, 'disclaimerIntro')}
      </p>

      <div className="mt-5 space-y-3">
        {points.map((p, i) => (
          <div key={i} className="flex gap-3 bg-gray-50 border border-gray-100 rounded-xl p-3">
            <span className="text-lg shrink-0">{p.icon}</span>
            <p className="text-sm text-gray-700 leading-snug">{p.text}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-400 mt-5 text-center">
        <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="underline">
          {t(language, 'disclaimerPrivacy')}
        </a>
      </p>

      <div className="mt-auto pt-6">
        <button
          onClick={onAccept}
          className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-2xl shadow-md active:scale-[0.99] transition-all"
        >
          {t(language, 'disclaimerAccept')}
        </button>
      </div>
    </div>
  )
}
