import React, { useState, useRef, useEffect } from 'react'

const languages = [
  { code: 'en', flag: '🇬🇧', label: 'English' },
  { code: 'ar', flag: '🇸🇦', label: 'العربية' },
  { code: 'tr', flag: '🇹🇷', label: 'Türkçe' },
  { code: 'hi', flag: '🇮🇳', label: 'हिंदी' },
  { code: 'uk', flag: '🇺🇦', label: 'Українська' },
  { code: 'es', flag: '🇪🇸', label: 'Español' },
]

export default function LanguageToggle({ language, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const current = languages.find((l) => l.code === language) ?? languages[0]

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/30 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors"
        aria-label="Change language"
      >
        <span>{current.flag}</span>
        <span className="hidden sm:inline text-xs">{current.label}</span>
        <span className="text-xs opacity-70">▾</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 min-w-[140px] z-50 animate-fade-in">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                onChange(lang.code)
                setOpen(false)
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-blue-50 transition-colors ${
                lang.code === language ? 'text-primary font-semibold bg-blue-50' : 'text-gray-700'
              }`}
            >
              <span>{lang.flag}</span>
              <span>{lang.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
