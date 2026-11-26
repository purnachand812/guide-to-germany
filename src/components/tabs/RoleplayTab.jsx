import React, { useState, useEffect, useRef, useCallback } from 'react'
import { t } from '../../i18n/translations'
import { createRoleplayEngine } from '../../agent/roleplayAgent'
import { thinkingDelay } from '../../agent/textUtils'
import { getLanguageColumnLabel } from '../../i18n/locale'
import { startListening, isSttAvailable } from '../../utils/stt'
import { speakGerman } from '../../utils/tts'
import { getCity } from '../../data/cities'

const SCENARIOS = [
  { id: 'standard', labelKey: 'scenarioStandard' },
  { id: 'landlord', labelKey: 'scenarioLandlord' },
  { id: 'no-german', labelKey: 'scenarioNoGerman' },
]

function MessageRow({ msg, language, isUser }) {
  const label = isUser ? t(language, 'you') : t(language, 'civilServant')

  return (
    <div className="grid grid-cols-2 gap-2">
      <div
        className={`rounded-2xl px-3 py-2.5 text-sm ${
          isUser
            ? 'bg-primary text-white rounded-tr-sm shadow-sm'
            : 'bg-white border border-blue-100 rounded-tl-sm shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between gap-1 mb-1">
          <div className={`text-[10px] font-bold ${isUser ? 'text-blue-100' : 'text-blue-600'}`}>
            {isUser ? '🙋' : '👤'} {label}
          </div>
          {!isUser && msg.german && (
            <button
              type="button"
              onClick={() => speakGerman(msg.german)}
              aria-label={t(language, 'listenGerman')}
              title={t(language, 'listenGerman')}
              className="text-xs opacity-70 hover:opacity-100 active:scale-95 transition-transform"
            >
              🔊
            </button>
          )}
        </div>
        <p className={`leading-relaxed ${isUser ? 'text-white' : 'text-gray-900'}`}>{msg.german || '—'}</p>
      </div>
      <div
        className={`rounded-2xl px-3 py-2.5 text-sm ${
          isUser
            ? 'bg-emerald-50 border border-emerald-100 rounded-tl-sm'
            : 'bg-blue-50 border border-blue-100 rounded-tr-sm'
        }`}
      >
        <div className="text-[10px] font-bold mb-1 text-gray-400">{label}</div>
        <p className="text-gray-700 leading-relaxed italic">{msg.local ?? msg.english ?? msg.german}</p>
      </div>
    </div>
  )
}

export default function RoleplayTab({ step, cityId, language }) {
  const engineRef = useRef(null)
  const [scenario, setScenario] = useState('standard')
  const [conversation, setConversation] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [started, setStarted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const scrollRef = useRef(null)

  const phraseSuggestions = (step.roleplayScript || [])
    .filter((m) => m.sender === 'you')
    .map((m) => ({ german: m.german, english: m.english }))

  const initEngine = useCallback(() => {
    const city = cityId && cityId !== 'other' ? getCity(cityId)?.name : null
    engineRef.current = createRoleplayEngine(step.id, scenario, city)
  }, [step.id, scenario, cityId])

  const scrollToBottom = useCallback(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [conversation, loading, scrollToBottom])

  useEffect(() => {
    initEngine()
    setConversation([])
    setStarted(false)
    setCompleted(false)
    setInput('')
  }, [step.id, scenario, language, initEngine])

  const startConversation = () => {
    initEngine()
    const opening = engineRef.current.getOpening(language)
    setStarted(true)
    setCompleted(false)
    setConversation([{ role: 'civil', ...opening }])
  }

  const restartConversation = () => startConversation()

  const sendReply = async (text = input) => {
    const trimmed = text.trim()
    if (!trimmed || loading || completed) return

    if (!engineRef.current) initEngine()
    if (!started) {
      startConversation()
      await thinkingDelay(300)
    }

    const userMsg = { role: 'user', german: trimmed, english: trimmed }
    setConversation((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    await thinkingDelay(350 + Math.random() * 250)

    const reply = engineRef.current.reply(trimmed, language)
    setConversation((prev) => [...prev, { role: 'civil', ...reply }])
    if (reply.done) setCompleted(true)
    setLoading(false)
  }

  const [voiceError, setVoiceError] = useState('')

  const startVoice = async () => {
    if (listening || loading) return
    setVoiceError('')
    await startListening({
      lang: 'de-DE',
      onStart: () => setListening(true),
      onResult: (text) => {
        if (text) {
          setInput(text)
          sendReply(text)
        }
      },
      onError: (err) => {
        setListening(false)
        if (err === 'permission') setVoiceError(t(language, 'voicePermission'))
        else if (err === 'unsupported') setVoiceError(t(language, 'voiceUnsupported'))
        else if (err === 'no-speech') setVoiceError(t(language, 'voiceNoSpeech'))
        else setVoiceError(t(language, 'voiceError'))
      },
      onEnd: () => setListening(false),
    })
  }

  const showScenarios = step.id === 'anmeldung'

  return (
    <div className="space-y-3 flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-gray-600">🎭 {t(language, 'roleplayLive')}</p>
          <p className="text-xs text-emerald-600 font-medium">{t(language, 'offlineBadge')}</p>
        </div>
        {started && (
          <button
            onClick={restartConversation}
            disabled={loading}
            className="text-xs text-primary font-medium hover:underline disabled:opacity-50"
          >
            ↺ {t(language, 'roleplayRestart')}
          </button>
        )}
      </div>

      {showScenarios && !started && (
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">{t(language, 'scenarioLabel')}</p>
          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setScenario(s.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  scenario === s.id
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-700 border-gray-200'
                }`}
              >
                {t(language, s.labelKey)}
              </button>
            ))}
          </div>
        </div>
      )}

      {!started && (
        <div className="text-center py-8 bg-gray-50 rounded-2xl border border-gray-200">
          <div className="text-4xl mb-3">🏛️</div>
          <p className="text-sm text-gray-600 mb-4 px-4 leading-relaxed">{t(language, 'roleplayIntro')}</p>
          <button
            onClick={startConversation}
            className="bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-2xl shadow-md transition-all active:scale-[0.98]"
          >
            {t(language, 'roleplayStart')} →
          </button>
        </div>
      )}

      {started && (
        <>
          <div className="grid grid-cols-2 gap-2 px-1">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wide text-center">
              🇩🇪 {t(language, 'germanCol')}
            </div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wide text-center">
              {getLanguageColumnLabel(language)}
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-3 space-y-3 min-h-[240px] max-h-[340px] overflow-y-auto">
            {conversation.map((msg, i) => (
              <MessageRow key={i} msg={msg} language={language} isUser={msg.role === 'user'} />
            ))}
            {loading && (
              <div className="grid grid-cols-2 gap-2 animate-pulse">
                <div className="bg-white border border-blue-100 rounded-2xl px-3 py-3 h-16" />
                <div className="bg-blue-50 border border-blue-100 rounded-2xl px-3 py-3 h-16" />
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {completed && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center animate-fade-in">
              <div className="text-2xl mb-1">🎉</div>
              <p className="text-emerald-800 font-semibold text-sm">{t(language, 'roleplayComplete')}</p>
            </div>
          )}

          {!completed && phraseSuggestions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">{t(language, 'roleplaySuggestions')}</p>
              <div className="flex flex-wrap gap-2">
                {phraseSuggestions.slice(0, 4).map((s, i) => (
                  <button
                    key={i}
                    onClick={() => sendReply(s.german)}
                    disabled={loading}
                    className="bg-white hover:bg-blue-50 border border-gray-200 text-gray-700 px-3 py-1.5 rounded-full text-xs disabled:opacity-50"
                  >
                    "{s.german}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {!completed && (
            <div className="flex gap-2">
              {isSttAvailable() && (
                <button
                  onClick={startVoice}
                  disabled={loading || listening}
                  title={t(language, 'voiceInput')}
                  className={`shrink-0 w-11 h-11 rounded-xl border flex items-center justify-center text-lg transition-colors ${
                    listening ? 'bg-red-100 border-red-300 animate-pulse' : 'bg-white border-gray-200 hover:bg-blue-50'
                  }`}
                >
                  🎤
                </button>
              )}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendReply()}
                placeholder={listening ? t(language, 'voiceListening') : t(language, 'roleplayPlaceholder')}
                disabled={loading}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                onClick={() => sendReply()}
                disabled={loading || !input.trim()}
                className="bg-primary hover:bg-primary-dark disabled:bg-gray-200 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shrink-0"
              >
                {loading ? '…' : t(language, 'send')}
              </button>
            </div>
          )}

          {voiceError && !completed && (
            <p className="text-xs text-red-500 -mt-1">{voiceError}</p>
          )}
        </>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 leading-relaxed">
        💡 {t(language, 'roleplayTip')}
      </div>
    </div>
  )
}
