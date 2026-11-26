import React, { useState, useMemo } from 'react'
import {
  LETTER_DECODER,
  SURVIVAL_CATEGORIES,
  SURVIVAL_QA,
} from '../data/survivalGuide'
import { t } from '../i18n/translations'

const URGENCY_STYLES = {
  critical: {
    pill: 'bg-red-100 text-red-700 border-red-200',
    card: 'bg-red-50/60 border-red-200',
  },
  important: {
    pill: 'bg-amber-100 text-amber-800 border-amber-200',
    card: 'bg-amber-50/60 border-amber-200',
  },
  info: {
    pill: 'bg-blue-100 text-blue-700 border-blue-200',
    card: 'bg-blue-50/60 border-blue-200',
  },
}

const BADGE_STYLES = {
  red: 'bg-red-50 text-red-700 border-red-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
}

export default function SurvivalHub({ language, onStepSelect }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [activeLetterId, setActiveLetterId] = useState(LETTER_DECODER[0].id)
  const [openQaId, setOpenQaId] = useState(SURVIVAL_QA[0].id)

  const activeLetter =
    LETTER_DECODER.find((l) => l.id === activeLetterId) || LETTER_DECODER[0]

  const filteredQa = useMemo(() => {
    const q = search.trim().toLowerCase()
    return SURVIVAL_QA.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      return (
        item.question.toLowerCase().includes(q) ||
        item.shortAnswer.toLowerCase().includes(q) ||
        item.details.some((d) => d.toLowerCase().includes(q)) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      )
    })
  }, [search, category])

  const letterStyle = URGENCY_STYLES[activeLetter.urgency] || URGENCY_STYLES.info

  return (
    <div className="space-y-5 animate-fade-in pb-4">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-2xl p-4 shadow-md">
        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
          {t(language, 'survivalBadge')}
        </p>
        <h2 className="text-lg font-extrabold mt-0.5 leading-snug">
          {t(language, 'survivalTitle')}
        </h2>
        <p className="text-xs text-blue-100 mt-1 leading-relaxed">
          {t(language, 'survivalDesc')}
        </p>
      </div>

      {/* German Letter Decoder */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
            <span>✉️</span> {t(language, 'letterDecoderTitle')}
          </h3>
          <span className="text-[11px] text-gray-400">{t(language, 'tapToDecode')}</span>
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
          {LETTER_DECODER.map((item) => {
            const active = item.id === activeLetter.id
            return (
              <button
                key={item.id}
                onClick={() => setActiveLetterId(item.id)}
                className={`shrink-0 px-3 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                  active
                    ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-primary/40'
                }`}
              >
                {item.term}
              </button>
            )
          })}
        </div>

        <div className={`rounded-2xl border p-4 space-y-3 transition-all ${letterStyle.card}`}>
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-bold text-gray-900 text-sm">{activeLetter.term}</h4>
            <span
              className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${letterStyle.pill}`}
            >
              {activeLetter.urgencyLabel}
            </span>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed font-medium">
            {activeLetter.summary}
          </p>
          <ol className="space-y-1.5 text-xs text-gray-700">
            {activeLetter.action.map((act, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <span className="w-4 h-4 rounded-full bg-white text-gray-800 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 border border-gray-200">
                  {i + 1}
                </span>
                <span>{act}</span>
              </li>
            ))}
          </ol>
          {activeLetter.relatedStep && onStepSelect && (
            <button
              onClick={() => onStepSelect(activeLetter.relatedStep)}
              className="text-xs font-bold text-primary hover:underline pt-1 inline-flex items-center gap-1"
            >
              {t(language, 'openStep')} →
            </button>
          )}
        </div>
      </section>

      {/* Top Community Q&A */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
          <span>💬</span> {t(language, 'topQuestionsTitle')}
        </h3>

        {/* Search input */}
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            🔍
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(language, 'survivalSearchPlaceholder')}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {/* Category pills */}
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-0.5 -mx-1 px-1">
          {SURVIVAL_CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {cat.icon} {cat.label}
              </button>
            )
          })}
        </div>

        {/* Q&A Accordion list */}
        {filteredQa.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 text-sm">
            {t(language, 'survivalNoResults')}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredQa.map((item) => {
              const isOpen = openQaId === item.id
              const badgeClass = BADGE_STYLES[item.badgeTone] || BADGE_STYLES.blue
              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                    isOpen ? 'border-primary/40 shadow-md' : 'border-gray-200/80 shadow-sm'
                  }`}
                >
                  <button
                    onClick={() => setOpenQaId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left p-4 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeClass}`}
                      >
                        {item.badge}
                      </span>
                      <h4 className="font-bold text-gray-900 text-sm leading-snug">
                        {item.question}
                      </h4>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {item.shortAnswer}
                      </p>
                    </div>
                    <span
                      className={`text-gray-400 text-sm shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-primary' : ''
                      }`}
                    >
                      ▾
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 border-t border-gray-100 bg-slate-50/60 space-y-2.5 animate-fade-in">
                      <ul className="space-y-2 pt-2">
                        {item.details.map((detail, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs text-gray-700 leading-relaxed"
                          >
                            <span className="text-primary font-bold mt-0.5">•</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                      {item.relatedStep && onStepSelect && (
                        <button
                          onClick={() => onStepSelect(item.relatedStep)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-primary bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          {t(language, 'openStep')} →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
