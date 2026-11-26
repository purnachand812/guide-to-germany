import React from 'react'
import { t } from '../i18n/translations'

const tabs = [
  { id: 'journey', icon: '🗺️', labelKey: 'navJourney' },
  { id: 'help', icon: '💡', labelKey: 'navHelp' },
  { id: 'deadlines', icon: '⏰', labelKey: 'navDeadlines' },
  { id: 'docs', icon: '📁', labelKey: 'navDocs' },
]

export default function BottomNav({ active, onChange, language, urgentCount = 0 }) {
  return (
    <nav className="sticky bottom-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] safe-bottom">
      <div className="flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex-1 flex flex-col items-center py-2.5 px-1 transition-colors relative ${
              active === tab.id ? 'text-primary' : 'text-gray-400'
            }`}
          >
            <span className="text-xl relative">
              {tab.icon}
              {tab.id === 'deadlines' && urgentCount > 0 && (
                <span className="absolute -top-1 -right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {urgentCount}
                </span>
              )}
            </span>
            <span className={`text-[10px] font-semibold mt-0.5 ${active === tab.id ? 'text-primary' : 'text-gray-500'}`}>
              {t(language, tab.labelKey)}
            </span>
            {active === tab.id && <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-primary rounded-full" />}
          </button>
        ))}
      </div>
    </nav>
  )
}
