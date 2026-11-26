import React, { useState, useEffect, useRef } from 'react'
import { t } from '../../i18n/translations'
import { getAssistantReply } from '../../agent/assistantAgent'
import { thinkingDelay } from '../../agent/textUtils'
import { getCity } from '../../data/cities'
import { localizeCity } from '../../i18n/locale'

export default function ChatbotTab({ step, persona, language, profile }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const suggestions = step.chatSuggestions || [
    "What if I don't have all documents?",
    'Can I walk in without an appointment?',
    "What if I don't speak German?",
  ]

  const placeholder = t(language, 'askPlaceholder', { step: step.titleEnglish })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    setMessages([])
  }, [step.id, language])

  const sendMessage = async (text = input, faqIndex = undefined) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }])
    setInput('')
    setLoading(true)

    await thinkingDelay(400 + Math.random() * 300)

    const cityName = profile?.cityId ? localizeCity(getCity(profile.cityId), language).name : null
    const reply = getAssistantReply(step.id, trimmed, {
      persona,
      language,
      stepTitle: step.titleEnglish || step.titleGerman,
      cityName,
      profile,
      faqIndex,
    })
    setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    setLoading(false)
  }

  return (
    <div className="flex flex-col gap-3" style={{ minHeight: '380px' }}>
      <p className="text-xs text-emerald-600 font-medium">{t(language, 'offlineBadge')}</p>

      <div className="flex-1 overflow-y-auto space-y-3 bg-gray-50 rounded-2xl border border-gray-100 p-3 min-h-[200px] max-h-[280px]">
        {messages.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-10">
            <div className="text-4xl mb-2">🤖</div>
            <p>{t(language, 'startChat')}</p>
            <p className="text-xs mt-2 text-gray-400">{t(language, 'assistantHint')}</p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-br-sm'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm shadow-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
                {t(language, 'loading')}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">{t(language, 'quickQuestions')}</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => sendMessage(s, i)}
              disabled={loading}
              className="bg-white hover:bg-blue-50 border border-gray-200 hover:border-primary/30 text-gray-700 px-3 py-1.5 rounded-full text-xs transition-colors disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder={placeholder}
          disabled={loading}
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-gray-50"
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="bg-primary hover:bg-primary-dark disabled:bg-gray-200 disabled:text-gray-400 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors shrink-0"
        >
          {t(language, 'send')}
        </button>
      </div>
    </div>
  )
}
