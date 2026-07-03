import React from 'react'
import { t } from '../i18n/translations'

export default function EmergencyBar({ language }) {
  return (
    <div className="sticky bottom-0 z-40 bg-amber-50 border-t border-amber-200 px-4 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
      <div className="flex items-start gap-2">
        <span className="text-base shrink-0">🚨</span>
        <div>
          <p className="text-xs font-bold text-amber-900">{t(language, 'emergency')}</p>
          <p className="text-xs text-amber-800 leading-relaxed">{t(language, 'emergencyNumbers')}</p>
        </div>
      </div>
    </div>
  )
}
