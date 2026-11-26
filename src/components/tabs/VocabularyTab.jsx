import React, { useState } from 'react'
import { t } from '../../i18n/translations'
import { getMeaningLabel } from '../../i18n/locale'
import { speakGerman } from '../../utils/tts'

export default function VocabularyTab({ step, language }) {
  const [activeIndex, setActiveIndex] = useState(null)
  const words = step.vocabulary || []

  const playWord = (index, text) => {
    setActiveIndex(index)
    speakGerman(text, { onDone: () => setActiveIndex(null) })
    // Safety reset in case no audio engine responds.
    setTimeout(() => setActiveIndex((cur) => (cur === index ? null : cur)), 6500)
  }

  return (
    <div className="space-y-3">
      <div className="bg-blue-50 p-3 rounded-xl text-sm text-blue-800 border border-blue-100">
        💡 {t(language, 'tapSpeaker')}
      </div>

      {words.map((word, index) => (
        <div
          key={index}
          className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between gap-2">
            <button
              onClick={() => playWord(index, word.german)}
              className="flex-1 min-w-0 text-left"
              aria-label={`Play pronunciation of ${word.german}`}
            >
              <h3 className="text-xl font-bold text-gray-900">{word.german}</h3>
              <p className="text-sm text-gray-400 mt-0.5">[{word.pronunciation}]</p>
            </button>
            <button
              onClick={() => playWord(index, word.german)}
              className={`text-2xl px-1 shrink-0 transition-transform ${
                activeIndex === index ? 'animate-pulse scale-110' : 'hover:scale-110'
              }`}
              aria-label="Play pronunciation"
            >
              🔊
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-sm">
              <span className="font-semibold text-gray-500">{getMeaningLabel(language)}: </span>
              <span className="text-gray-800">{word.english}</span>
            </p>
          </div>

          <div className="mt-2 pt-2 border-t border-gray-50">
            <p className="text-xs font-semibold text-gray-500 mb-1">{t(language, 'exampleLabel')}:</p>
            <p className="text-sm text-gray-800 italic">"{word.exampleGerman}"</p>
            <p className="text-xs text-gray-500 mt-1">"{word.exampleEnglish}"</p>
          </div>
        </div>
      ))}
    </div>
  )
}
