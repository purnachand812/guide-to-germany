import React, { useState } from 'react'
import { COUNTRIES, getCountry } from '../data/countries'
import { detectBrowserCountryCode, getTodayInTimezone, timezoneForCountry } from '../utils/timezone'
import { getLocalTodayString } from '../utils/deadlines'
import { CITY_LIST, CITIES } from '../data/cities'
import { localizeCity } from '../i18n/locale'
import { t } from '../i18n/translations'

function CountryPicker({ homeCountry, onSelect, language }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">{t(language, 'countryDesc')}</p>
      <div className="grid grid-cols-2 gap-2 max-h-[320px] overflow-y-auto pr-1">
        {COUNTRIES.map((c) => (
          <button
            key={c.code}
            type="button"
            onClick={() => onSelect(c.code)}
            className={`p-3 rounded-xl border-2 text-left transition-all active:scale-[0.98] ${
              homeCountry === c.code ? 'border-primary bg-blue-50 ring-2 ring-primary/20' : 'border-gray-200 bg-white'
            }`}
          >
            <span className="text-xl">{c.flag}</span>
            <p className="font-semibold text-sm text-gray-900 mt-1 leading-snug">{c.name}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function SetupWizard({ persona, language, initialProfile = null, onComplete, onBack }) {
  const [step, setStep] = useState(0)
  const [homeCountry, setHomeCountry] = useState(
    () => initialProfile?.homeCountry || detectBrowserCountryCode()
  )
  const [cityId, setCityId] = useState(() => initialProfile?.cityId || 'berlin')
  const [moveInDate, setMoveInDate] = useState(
    () =>
      initialProfile?.moveInDate ||
      getTodayInTimezone(timezoneForCountry(initialProfile?.homeCountry || detectBrowserCountryCode()))
  )
  const [hasHousing, setHasHousing] = useState(
    () => (typeof initialProfile?.hasHousing === 'boolean' ? initialProfile.hasHousing : null)
  )

  const isLongStay = persona === 'student' || persona === 'work'

  const selectCountry = (code) => {
    setHomeCountry(code)
    setMoveInDate(getTodayInTimezone(timezoneForCountry(code)))
  }

  const finish = () => {
    const tz = timezoneForCountry(homeCountry)
    onComplete({
      persona,
      cityId,
      homeCountry,
      timezone: tz,
      moveInDate: isLongStay ? moveInDate : getTodayInTimezone(tz),
      hasHousing: isLongStay ? hasHousing : null,
      setupComplete: true,
      createdAt: Date.now(),
    })
  }

  if (!isLongStay) {
    return (
      <div className="animate-fade-in space-y-6">
        <div className="text-center pt-2">
          <span className="inline-block bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full mb-3">
            ✨ {t(language, 'premiumSetup')}
          </span>
          <h2 className="text-2xl font-bold text-gray-900">{t(language, 'visitorCityTitle')}</h2>
          <p className="text-gray-500 text-sm mt-2">{t(language, 'visitorCityDesc')}</p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-gray-800 mb-2">{t(language, 'pickCountry')}</h3>
          <CountryPicker homeCountry={homeCountry} onSelect={selectCountry} language={language} />
        </div>

        <div>
          <h3 className="text-sm font-bold text-gray-800 mb-2">{t(language, 'pickCity')}</h3>
          <div className="grid grid-cols-2 gap-2">
            {CITY_LIST.map((id) => {
              const c = localizeCity(CITIES[id], language)
              return (
                <button
                  key={id}
                  onClick={() => setCityId(id)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    cityId === id ? 'border-primary bg-blue-50 shadow-sm' : 'border-gray-200 bg-white'
                  }`}
                >
                  <span className="text-2xl">{c.emoji}</span>
                  <p className="font-semibold text-sm text-gray-900 mt-1">{c.name}</p>
                </button>
              )
            })}
          </div>
        </div>

        <button
          onClick={finish}
          className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-2xl shadow-md"
        >
          {t(language, 'startJourney')} →
        </button>
        <button onClick={onBack} className="w-full text-gray-500 text-sm py-2">
          ← {t(language, 'back')}
        </button>
      </div>
    )
  }

  const stepTitles = [
    t(language, 'pickCountry'),
    t(language, 'pickCity'),
    t(language, 'moveInDate'),
    t(language, 'housingQuestion'),
  ]

  return (
    <div className="animate-fade-in space-y-5">
      <div className="text-center">
        <span className="inline-block bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full mb-2">
          ✨ {t(language, 'premiumSetup')}
        </span>
        <h2 className="text-xl font-bold text-gray-900">{stepTitles[step]}</h2>
        <div className="flex gap-1.5 justify-center mt-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-8 bg-primary' : 'w-4 bg-gray-200'}`} />
          ))}
        </div>
      </div>

      {step === 0 && (
        <CountryPicker homeCountry={homeCountry} onSelect={selectCountry} language={language} />
      )}

      {step === 1 && (
        <div className="grid grid-cols-2 gap-2">
          {CITY_LIST.map((id) => {
            const c = localizeCity(CITIES[id], language)
            return (
              <button
                key={id}
                onClick={() => setCityId(id)}
                className={`p-3 rounded-xl border-2 text-left transition-all active:scale-[0.98] ${
                  cityId === id ? 'border-primary bg-blue-50 ring-2 ring-primary/20' : 'border-gray-200 bg-white'
                }`}
              >
                <span className="text-2xl">{c.emoji}</span>
                <p className="font-semibold text-sm text-gray-900 mt-1">{c.name}</p>
                {!c.walkIn && c.id !== 'other' && (
                  <p className="text-[10px] text-gray-500 mt-0.5">{t(language, 'appointmentRequired')}</p>
                )}
              </button>
            )
          })}
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">{t(language, 'moveInLabel')}</span>
            <input
              type="date"
              value={moveInDate}
              onChange={(e) => setMoveInDate(e.target.value)}
              className="mt-2 w-full px-4 py-3 border border-gray-200 rounded-xl text-lg focus:ring-2 focus:ring-primary/30 focus:outline-none"
            />
          </label>
          <p className="text-xs text-gray-500">
            🕐 {t(language, 'datesUseTimezone', { country: getCountry(homeCountry).flag + ' ' + getCountry(homeCountry).name })}
          </p>
          <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-800">
            ⚠️ {t(language, 'anmeldungDeadlineNote')}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          {[
            { val: true, emoji: '🏠', label: t(language, 'hasHousingYes'), desc: t(language, 'hasHousingYesDesc') },
            { val: false, emoji: '🔍', label: t(language, 'hasHousingNo'), desc: t(language, 'hasHousingNoDesc') },
          ].map((opt) => (
            <button
              key={String(opt.val)}
              onClick={() => setHasHousing(opt.val)}
              className={`w-full flex gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
                hasHousing === opt.val ? 'border-primary bg-blue-50' : 'border-gray-200 bg-white'
              }`}
            >
              <span className="text-3xl">{opt.emoji}</span>
              <div>
                <p className="font-bold text-gray-900">{opt.label}</p>
                <p className="text-sm text-gray-500 mt-0.5">{opt.desc}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2 pt-2">
        {step > 0 ? (
          <button onClick={() => setStep(step - 1)} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium">
            ← {t(language, 'back')}
          </button>
        ) : (
          <button onClick={onBack} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium">
            ← {t(language, 'back')}
          </button>
        )}
        {step < 3 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-bold"
          >
            {t(language, 'continue')} →
          </button>
        ) : (
          <button
            onClick={finish}
            disabled={hasHousing === null}
            className="flex-1 py-3 rounded-xl bg-primary disabled:bg-gray-300 text-white font-bold"
          >
            {t(language, 'startJourney')} →
          </button>
        )}
      </div>
    </div>
  )
}
