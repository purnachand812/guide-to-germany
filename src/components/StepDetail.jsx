import React, { useState, useEffect } from 'react'
import ChecklistTab from './tabs/ChecklistTab'
import VocabularyTab from './tabs/VocabularyTab'
import RoleplayTab from './tabs/RoleplayTab'
import ChatbotTab from './tabs/ChatbotTab'
import CityOfficeCard from './CityOfficeCard'
import { t } from '../i18n/translations'

const tabs = [
  { id: 'checklist', labelKey: 'checklist', icon: '📄' },
  { id: 'vocabulary', labelKey: 'vocabulary', icon: '🗣' },
  { id: 'roleplay', labelKey: 'roleplay', icon: '🎭' },
  { id: 'chat', labelKey: 'chat', icon: '🤖' },
]

export default function StepDetail({
  step,
  persona,
  cityId,
  checklist,
  onToggleChecklistItem,
  onMarkComplete,
  onGoToVault,
  initialTab = 'checklist',
  language,
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [tabAnimKey, setTabAnimKey] = useState(0)

  useEffect(() => {
    setActiveTab(initialTab)
  }, [step.id, initialTab])

  const switchTab = (tabId) => {
    setActiveTab(tabId)
    setTabAnimKey((k) => k + 1)
  }

  return (
    <div className="animate-fade-in">
      {cityId && <CityOfficeCard cityId={cityId} stepId={step.id} language={language} />}

      {/* Step header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-100 mb-4">
        <h1 className="text-xl font-bold text-gray-900">{step.titleGerman}</h1>
        <p className="text-sm text-primary font-medium mt-0.5">{step.titleEnglish}</p>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">{step.description}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-4 overflow-x-auto scrollbar-hide -mx-1 px-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => switchTab(tab.id)}
            className={`flex-shrink-0 pb-2.5 px-2.5 font-semibold border-b-2 transition-all duration-200 whitespace-nowrap text-xs sm:text-sm ${
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab.icon} {t(language, tab.labelKey)}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      <div key={tabAnimKey} className="animate-tab-in min-h-[320px]">
        {activeTab === 'checklist' && (
          <ChecklistTab
            step={step}
            checklist={checklist}
            onToggleChecklistItem={onToggleChecklistItem}
            onMarkComplete={onMarkComplete}
            onGoToVault={onGoToVault}
            language={language}
          />
        )}
        {activeTab === 'vocabulary' && <VocabularyTab step={step} language={language} />}
        {activeTab === 'roleplay' && (
          <RoleplayTab step={step} persona={persona} language={language} />
        )}
        {activeTab === 'chat' && (
          <ChatbotTab step={step} persona={persona} language={language} />
        )}
      </div>
    </div>
  )
}
