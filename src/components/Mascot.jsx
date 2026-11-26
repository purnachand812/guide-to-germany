import React, { useState, useEffect, useMemo, useRef } from 'react'
import MascotAvatar from './MascotAvatar'
import { MASCOT_NAME, getMascotTips } from '../i18n/mascotContent'
import { t } from '../i18n/translations'

function deriveContextKey({ screen, tab }) {
  if (screen === 'step') return 'step'
  if (tab === 'deadlines') return 'deadlines'
  if (tab === 'docs') return 'docs'
  return 'journey'
}

export default function Mascot({ language, screen, tab, stepId, stepTitle, onDisable }) {
  // mode: 'welcome' | 'tip' | 'closed'
  const [mode, setMode] = useState('welcome')
  const [tipIndex, setTipIndex] = useState(0)
  const firstRun = useRef(true)
  const seenContexts = useRef(new Set(['journey']))

  const contextKey = useMemo(() => deriveContextKey({ screen, tab }), [screen, tab])

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false
      return // keep the welcome message on first load
    }
    setTipIndex(0)
    // Auto-open Otto's bubble only the first time the user visits a new section,
    // so it stays helpful without interrupting every tab switch.
    if (!seenContexts.current.has(contextKey)) {
      seenContexts.current.add(contextKey)
      setMode('tip')
    } else {
      setMode('closed')
    }
  }, [contextKey, stepId])

  const tips = getMascotTips(mode === 'welcome' ? 'welcome' : contextKey, language)
  const text = tips[tipIndex % tips.length]

  const toggleAvatar = () => setMode((m) => (m === 'closed' ? 'tip' : 'closed'))

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center pointer-events-none">
      <div className="relative w-full max-w-[430px]">
        <div className="absolute right-3 bottom-24 flex flex-col items-end gap-2">
          {mode !== 'closed' && (
            <div className="pointer-events-auto max-w-[250px] bg-white rounded-2xl rounded-br-sm shadow-xl border border-gray-100 p-3 animate-fade-in">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-xs font-bold text-primary">
                  {MASCOT_NAME}{' '}
                  <span className="font-normal text-gray-400">· {t(language, 'mascotRole')}</span>
                </p>
                <button
                  onClick={() => setMode('closed')}
                  aria-label={t(language, 'mascotClose')}
                  className="text-gray-400 hover:text-gray-600 text-sm leading-none"
                >
                  ✕
                </button>
              </div>

              {mode !== 'welcome' && stepTitle && screen === 'step' && (
                <p className="text-xs font-semibold text-gray-900 mb-0.5">📋 {stepTitle}</p>
              )}

              <p className="text-sm text-gray-700 leading-snug">{text}</p>

              <div className="flex items-center gap-3 mt-2">
                {mode === 'welcome' ? (
                  <button onClick={() => setMode('closed')} className="text-xs font-bold text-primary">
                    {t(language, 'mascotGotIt')}
                  </button>
                ) : (
                  <button
                    onClick={() => setTipIndex((i) => i + 1)}
                    className="text-xs font-bold text-primary"
                  >
                    {t(language, 'mascotNextTip')}
                  </button>
                )}
                <button onClick={onDisable} className="text-xs text-gray-400 hover:text-gray-600">
                  {t(language, 'mascotHide')}
                </button>
              </div>
            </div>
          )}

          <button
            onClick={toggleAvatar}
            aria-label={MASCOT_NAME}
            className="pointer-events-auto relative rounded-full bg-white shadow-lg border border-gray-100 p-1 active:scale-95 transition-transform hover:scale-105"
          >
            <MascotAvatar size={52} />
            {mode === 'closed' && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
