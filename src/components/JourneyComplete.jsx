import React from 'react'
import MascotAvatar from './MascotAvatar'
import { MASCOT_NAME } from '../i18n/mascotContent'
import { t } from '../i18n/translations'

/** One-time celebration Otto gives the user when every step is complete. */
export default function JourneyComplete({ language, onClose }) {
  const confetti = ['🎉', '🎊', '✨', '🥳', '🇩🇪', '⭐', '🎈', '💙']

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-5">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center animate-fade-in overflow-hidden">
        {/* floating confetti */}
        <div className="pointer-events-none absolute inset-0">
          {confetti.map((c, i) => (
            <span
              key={i}
              className="absolute text-xl animate-bounce"
              style={{
                left: `${8 + i * 11}%`,
                top: `${(i % 3) * 8 + 4}%`,
                animationDelay: `${i * 0.15}s`,
                animationDuration: '2s',
              }}
            >
              {c}
            </span>
          ))}
        </div>

        <div className="relative">
          <div className="mx-auto w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mb-3 shadow-inner">
            <MascotAvatar size={80} />
          </div>

          <h2 className="text-2xl font-extrabold text-gray-900">{t(language, 'celebrateTitle')}</h2>
          <p className="text-xs font-bold text-primary mt-0.5 mb-4">
            — {MASCOT_NAME}, {t(language, 'mascotRole')}
          </p>

          <p className="text-sm text-gray-700 leading-relaxed mb-3">{t(language, 'celebrateBody1')}</p>
          <p className="text-sm text-gray-700 leading-relaxed mb-5">{t(language, 'celebrateBody2')}</p>

          <button
            onClick={onClose}
            className="w-full bg-primary text-white font-bold py-3 rounded-xl active:scale-95 transition-transform"
          >
            {t(language, 'celebrateBtn')}
          </button>
        </div>
      </div>
    </div>
  )
}
