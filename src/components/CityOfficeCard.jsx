import React from 'react'
import { getCity } from '../data/cities'
import { localizeCity } from '../i18n/locale'
import { t } from '../i18n/translations'

export default function CityOfficeCard({ cityId, stepId, language }) {
  const city = localizeCity(getCity(cityId), language)
  const officeKey = stepId === 'anmeldung' ? 'anmeldung' : null
  const office = officeKey ? city.offices?.[officeKey] : null

  if (!office) return null

  return (
    <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm overflow-hidden mb-4">
      <div className="bg-indigo-600 text-white px-4 py-2 flex items-center gap-2">
        <span>{city.emoji}</span>
        <span className="text-sm font-bold">{t(language, 'cityOffice')} — {city.name}</span>
      </div>
      <div className="p-4 space-y-2 text-sm">
        <p className="font-bold text-gray-900">{office.name}</p>
        <p className="text-gray-600">📍 {office.address}</p>
        {office.phone && <p className="text-gray-600">📞 {office.phone}</p>}
        {office.hours && <p className="text-gray-600">🕐 {office.hours}</p>}
        <p className="text-xs text-indigo-700 bg-indigo-50 rounded-lg p-2 mt-2">{city.tip}</p>
        {office.bookUrl && (
          <a
            href={office.bookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-2 bg-primary text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-primary-dark transition-colors"
          >
            {t(language, 'bookAppointment')} ↗
          </a>
        )}
      </div>
    </div>
  )
}

export function CityBadge({ cityId, language }) {
  const city = localizeCity(getCity(cityId), language)
  return (
    <div className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-medium px-2.5 py-1 rounded-full">
      <span>{city.emoji}</span>
      <span>{city.name}</span>
    </div>
  )
}
