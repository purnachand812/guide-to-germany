import React, { useState } from 'react'
import { getServiceLinks, hasCommercialProviders, getNearbyOfficeTerm } from '../data/serviceLinks'
import { getCity } from '../data/cities'
import { getCurrentPosition, openNearbySearch } from '../native'
import { t } from '../i18n/translations'

const TYPE_META = {
  appointment: { icon: '📅', labelKey: 'svcTypeAppointment', badge: 'bg-emerald-100 text-emerald-700' },
  online: { icon: '🌐', labelKey: 'svcTypeOnline', badge: 'bg-blue-100 text-blue-700' },
  info: { icon: 'ℹ️', labelKey: 'svcTypeInfo', badge: 'bg-amber-100 text-amber-700' },
}

export default function OfficialLinks({ stepId, cityId, language }) {
  const links = getServiceLinks(stepId, cityId)
  const nearbyTerm = getNearbyOfficeTerm(stepId)
  const [locating, setLocating] = useState(false)

  const findNearby = async () => {
    if (locating) return
    setLocating(true)
    const cityName = getCity(cityId)?.name
    const coords = await getCurrentPosition()
    openNearbySearch(nearbyTerm, coords, coords ? null : cityName)
    setLocating(false)
  }

  if ((!links || links.length === 0) && !nearbyTerm) return null

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
      <div className="flex items-start gap-2 mb-1">
        <span className="text-lg">🔗</span>
        <div>
          <h3 className="text-sm font-bold text-gray-900">{t(language, 'officialLinksTitle')}</h3>
          <p className="text-xs text-gray-500 leading-snug mt-0.5">{t(language, 'officialLinksNote')}</p>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {(links || []).map((link, i) => {
          const meta = TYPE_META[link.type] || TYPE_META.info
          return (
            <a
              key={`${link.url}-${i}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl border border-gray-200 p-3 hover:border-primary hover:bg-blue-50/40 active:scale-[0.99] transition-all"
            >
              <span className="text-xl shrink-0">{meta.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900 truncate">{link.provider}</p>
                {link.hintKey && (
                  <p className="text-xs text-gray-500 leading-snug">{t(language, link.hintKey)}</p>
                )}
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-full shrink-0 ${meta.badge}`}>
                {t(language, meta.labelKey)}
              </span>
              <span className="text-gray-400 shrink-0">↗</span>
            </a>
          )
        })}

        {nearbyTerm && (
          <button
            onClick={findNearby}
            disabled={locating}
            className="w-full flex items-center gap-3 rounded-xl border border-dashed border-primary/40 bg-blue-50/40 p-3 hover:bg-blue-50 active:scale-[0.99] transition-all disabled:opacity-60"
          >
            <span className="text-xl shrink-0">📍</span>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-sm font-semibold text-primary">
                {locating ? t(language, 'locating') : t(language, 'findNearby')}
              </p>
              <p className="text-xs text-gray-500 leading-snug">{t(language, 'findNearbyNote')}</p>
            </div>
          </button>
        )}
      </div>

      {hasCommercialProviders(stepId) && (
        <p className="text-[11px] text-gray-400 mt-3 leading-snug">{t(language, 'svcDisclaimer')}</p>
      )}
    </div>
  )
}
