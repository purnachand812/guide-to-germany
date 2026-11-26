import React, { useState, useEffect } from 'react'
import ChecklistTab from './tabs/ChecklistTab'
import VocabularyTab from './tabs/VocabularyTab'
import RoleplayTab from './tabs/RoleplayTab'
import ChatbotTab from './tabs/ChatbotTab'
import CityOfficeCard from './CityOfficeCard'
import OfficialLinks from './OfficialLinks'
import { getServiceLinks, getNearbyOfficeTerm } from '../data/serviceLinks'
import { t } from '../i18n/translations'

const tabs = [
  { id: 'checklist', labelKey: 'checklist', icon: '📄' },
  { id: 'vocabulary', labelKey: 'vocabularyShort', icon: '🗣' },
  { id: 'roleplay', labelKey: 'roleplayShort', icon: '🎭' },
  { id: 'chat', labelKey: 'chatShort', icon: '🤖' },
]

export default function StepDetail({
  step,
  persona,
  cityId,
  profile,
  checklist,
  isStepComplete = false,
  onToggleChecklistItem,
  onMarkComplete,
  onGoToVault,
  initialTab = 'checklist',
  language,
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [tabAnimKey, setTabAnimKey] = useState(0)
  const [linksOpen, setLinksOpen] = useState(false)

  const links = getServiceLinks(step.id, cityId)
  const hasLinksOrOffice = links.length > 0 || Boolean(getNearbyOfficeTerm(step.id))

  useEffect(() => {
    setActiveTab(initialTab)
    setLinksOpen(false)
  }, [step.id, initialTab])

  const switchTab = (tabId) => {
    setActiveTab(tabId)
    setTabAnimKey((k) => k + 1)
  }

  return (
    <div className="animate-fade-in">
      {/* Compact step header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-100 mb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold text-gray-900 leading-snug">{step.titleGerman}</h1>
            <p className="text-xs text-primary font-semibold mt-0.5">{step.titleEnglish}</p>
          </div>
          {isStepComplete && (
            <span className="shrink-0 bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
              ✓ {t(language, 'done')}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-600 mt-2 leading-relaxed">{step.description}</p>

        {/* Collapsible official links trigger keeps tabs immediately visible above the fold */}
        {hasLinksOrOffice && (
          <button
            onClick={() => setLinksOpen((o) => !o)}
            aria-expanded={linksOpen}
            className="mt-3 w-full flex items-center justify-between gap-2 bg-white/90 hover:bg-white border border-blue-200/80 rounded-xl px-3 py-2 text-xs font-bold text-primary transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <span>🔗</span>
              <span>{t(language, 'officialLinksTitle')}</span>
              {links.length > 0 && (
                <span className="bg-blue-100 text-primary text-[10px] px-1.5 py-0.5 rounded-full">
                  {links.length}
                </span>
              )}
            </span>
            <span className={`transition-transform duration-200 ${linksOpen ? 'rotate-180' : ''}`}>
              ▾
            </span>
          </button>
        )}
      </div>

      {linksOpen && (
        <div className="animate-fade-in mb-3">
          <OfficialLinks stepId={step.id} cityId={cityId} language={language} />
          {cityId && <CityOfficeCard cityId={cityId} stepId={step.id} language={language} />}
        </div>
      )}

      {/* 4-column segmented pill tab bar — all 4 tabs visible at once with zero horizontal scrolling */}
      <div
        role="tablist"
        className="grid grid-cols-4 gap-1 bg-gray-100 p-1 rounded-2xl mb-4"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(tab.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all duration-200 ${
                active
                  ? 'bg-white text-primary shadow-sm font-bold'
                  : 'text-gray-500 hover:text-gray-800 font-medium'
              }`}
            >
              <span className="text-base leading-none">{tab.icon}</span>
              <span className="text-[11px] mt-1 truncate max-w-full">
                {t(language, tab.labelKey)}
              </span>
            </button>
          )
        })}
      </div>

      {/* Tab panels */}
      <div key={tabAnimKey} className="animate-tab-in min-h-[320px]">
        {activeTab === 'checklist' && (
          <ChecklistTab
            step={step}
            checklist={checklist}
            isStepComplete={isStepComplete}
            onToggleChecklistItem={onToggleChecklistItem}
            onMarkComplete={onMarkComplete}
            onGoToVault={onGoToVault}
            language={language}
          />
        )}
        {activeTab === 'vocabulary' && <VocabularyTab step={step} language={language} />}
        {activeTab === 'roleplay' && (
          <RoleplayTab step={step} persona={persona} cityId={cityId} language={language} />
        )}
        {activeTab === 'chat' && (
          <ChatbotTab step={step} persona={persona} language={language} profile={profile} />
        )}
      </div>
    </div>
  )
}
