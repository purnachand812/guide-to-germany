import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import PersonaSelection from './components/PersonaSelection'
import SetupWizard from './components/SetupWizard'
import JourneyMap from './components/JourneyMap'
import StepDetail from './components/StepDetail'
import EmergencyBar from './components/EmergencyBar'
import LanguageToggle from './components/LanguageToggle'
import BottomNav from './components/BottomNav'
import DeadlinePanel, { DeadlineBanner } from './components/DeadlinePanel'
import DocumentVault from './components/DocumentVault'
import SurvivalHub from './components/SurvivalHub'
import Disclaimer from './components/Disclaimer'
import Tour from './components/Tour'
import Mascot from './components/Mascot'
import JourneyComplete from './components/JourneyComplete'
import { CityBadge } from './components/CityOfficeCard'
import { getStepsForPersona, getStepById } from './data/stepsData'
import { computeDeadlines } from './utils/deadlines'
import { getTodayInTimezone, resolveTimezone } from './utils/timezone'
import { localizeSteps, localizeStep, localizeDeadlines } from './i18n/locale'
import {
  loadProfile,
  saveProfile,
  loadChecklist,
  saveChecklist,
  loadCompletedSteps,
  saveCompletedSteps,
  syncChecklistFromDocs,
  isDisclaimerAccepted,
  acceptDisclaimer,
  isTourDone,
  markTourDone,
  isMascotEnabled,
  setMascotEnabled,
  isJourneyCelebrated,
  markJourneyCelebrated,
  loadLanguage,
  saveLanguage,
} from './utils/storage'
import { t } from './i18n/translations'
import { isNativeApp, setBackButtonHandler } from './native'

export default function App() {
  const [screen, setScreen] = useState('persona') // persona | setup | main | step
  const [tab, setTab] = useState('journey')
  const [persona, setPersona] = useState(() => loadProfile()?.persona ?? null)
  const [profile, setProfile] = useState(() => loadProfile())
  const [selectedStepId, setSelectedStepId] = useState(null)
  const [language, setLanguageState] = useState(() => loadLanguage())
  const setLanguage = useCallback((lang) => {
    setLanguageState(lang)
    saveLanguage(lang)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])
  const [checklist, setChecklist] = useState(() => loadChecklist())
  const [completedSteps, setCompletedSteps] = useState(() => new Set(loadCompletedSteps()))
  const [disclaimerOk, setDisclaimerOk] = useState(() => isDisclaimerAccepted())
  const [menuOpen, setMenuOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const [mascotOn, setMascotOn] = useState(() => isMascotEnabled())
  const [celebrateOpen, setCelebrateOpen] = useState(false)

  const toggleMascot = () => {
    const next = !mascotOn
    setMascotOn(next)
    setMascotEnabled(next)
    setMenuOpen(false)
  }

  const handleAcceptDisclaimer = useCallback(() => {
    acceptDisclaimer()
    setDisclaimerOk(true)
  }, [])

  const handleCloseTour = useCallback(() => {
    markTourDone()
    setTourOpen(false)
  }, [])

  const handleStartTour = () => {
    setMenuOpen(false)
    setTourOpen(true)
  }

  // Show the guided tour once, the first time the user reaches the main app.
  useEffect(() => {
    if (disclaimerOk && screen === 'main' && profile?.setupComplete && !isTourDone()) {
      setTourOpen(true)
    }
  }, [disclaimerOk, screen, profile])

  // Restore session if profile exists
  useEffect(() => {
    if (profile?.setupComplete && profile.persona) {
      setPersona(profile.persona)
      setScreen('main')
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const rawSteps = useMemo(
    () => (persona ? getStepsForPersona(persona) : []),
    [persona]
  )

  const steps = useMemo(
    () => localizeSteps(rawSteps, language),
    [rawSteps, language]
  )

  const todayKey = profile ? getTodayInTimezone(resolveTimezone(profile)) : getTodayInTimezone(resolveTimezone(null))

  const effectiveCompletedIds = useMemo(() => {
    const ids = new Set(completedSteps)
    for (const step of rawSteps) {
      const items = step.checklistItems || []
      if (items.length > 0 && items.every((_, i) => checklist[`${step.id}-${i}`])) {
        ids.add(step.id)
      }
    }
    return ids
  }, [rawSteps, completedSteps, checklist])

  const deadlines = useMemo(
    () => (profile ? localizeDeadlines(computeDeadlines(profile, persona, effectiveCompletedIds), language) : []),
    [profile, persona, effectiveCompletedIds, language, todayKey]
  )

  const urgentCount = deadlines.filter((d) => d.status === 'overdue' || d.status === 'urgent').length

  const selectedStep = selectedStepId ? localizeStep(getStepById(selectedStepId), language) : null

  const doneCount = useMemo(
    () => steps.filter((step) => effectiveCompletedIds.has(step.id)).length,
    [steps, effectiveCompletedIds]
  )

  const progressPercent = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0

  const allComplete = steps.length > 0 && doneCount === steps.length

  useEffect(() => {
    if (allComplete && profile?.setupComplete && !isJourneyCelebrated()) {
      markJourneyCelebrated()
      setCelebrateOpen(true)
    }
  }, [allComplete, profile?.setupComplete])

  const persistChecklist = useCallback((next) => {
    setChecklist(next)
    saveChecklist(next)
  }, [])

  const handlePersonaSelect = (personaType) => {
    setPersona(personaType)
    // If the user already completed setup, switching persona should be instant —
    // keep their city/country/date and jump straight back into the app.
    if (profile?.setupComplete) {
      const updated = { ...profile, persona: personaType }
      setProfile(updated)
      saveProfile(updated)
      setScreen('main')
      setTab('journey')
    } else {
      setScreen('setup')
    }
  }

  const handleSetupComplete = (newProfile) => {
    setProfile(newProfile)
    saveProfile(newProfile)
    setScreen('main')
    setTab('journey')
  }

  const handleStepSelect = (stepId) => {
    setSelectedStepId(stepId)
    setScreen('step')
  }

  const handleBackToJourney = () => {
    setSelectedStepId(null)
    setScreen('main')
  }

  const handleChangePersona = () => {
    setMenuOpen(false)
    setSelectedStepId(null)
    setScreen('persona')
  }

  const handleChangeCity = () => {
    setMenuOpen(false)
    setSelectedStepId(null)
    setScreen('setup')
  }

  const handleSetupBack = () => {
    // If a profile already exists, editing returns to the app; otherwise to persona pick.
    if (profile?.setupComplete) {
      setScreen('main')
      setTab('journey')
    } else {
      setScreen('persona')
    }
  }

  // Keep latest navigation state available to the Android back-button handler.
  const navStateRef = useRef({})
  navStateRef.current = {
    screen,
    tab,
    menuOpen,
    tourOpen,
    celebrateOpen,
    disclaimerOk,
    hasProfile: !!profile?.setupComplete,
  }

  useEffect(() => {
    setBackButtonHandler(() => {
      const s = navStateRef.current
      if (s.celebrateOpen) {
        setCelebrateOpen(false)
        return true
      }
      if (s.tourOpen) {
        handleCloseTour()
        return true
      }
      if (s.menuOpen) {
        setMenuOpen(false)
        return true
      }
      if (!s.disclaimerOk) return false
      if (s.screen === 'step') {
        handleBackToJourney()
        return true
      }
      if (s.screen === 'setup') {
        if (s.hasProfile) {
          setScreen('main')
          setTab('journey')
        } else {
          setScreen('persona')
        }
        return true
      }
      if (s.screen === 'persona') {
        if (s.hasProfile) {
          setScreen('main')
          setTab('journey')
          return true
        }
        return false
      }
      if (s.screen === 'main') {
        if (s.tab !== 'journey') {
          setTab('journey')
          return true
        }
        return false
      }
      return false
    })
    return () => setBackButtonHandler(null)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleChecklistItem = (stepId, itemIndex) => {
    const key = `${stepId}-${itemIndex}`
    persistChecklist({ ...checklist, [key]: !checklist[key] })
  }

  const markStepComplete = (stepId) => {
    const next = new Set([...completedSteps, stepId])
    setCompletedSteps(next)
    saveCompletedSteps([...next])
  }

  const handleVaultDocsChange = useCallback(
    (docs) => {
      const synced = syncChecklistFromDocs(docs, rawSteps, checklist)
      persistChecklist(synced)
    },
    [rawSteps, checklist, persistChecklist]
  )

  const getStepStatus = (step, index) => {
    const stepDone =
      completedSteps.has(step.id) ||
      (step.checklistItems?.length > 0 &&
        step.checklistItems.every((_, i) => checklist[`${step.id}-${i}`]))

    if (stepDone) return 'done'

    const firstIncomplete = steps.findIndex((s) => {
      const done =
        completedSteps.has(s.id) ||
        (s.checklistItems?.length > 0 &&
          s.checklistItems.every((_, i) => checklist[`${s.id}-${i}`]))
      return !done
    })

    if (index === firstIncomplete) return 'current'
    if (index < firstIncomplete) return 'done'
    return 'locked'
  }

  const showNav = screen === 'main'
  const showEmergency = screen === 'main' && tab === 'journey'
  const showProgress = screen === 'main' || screen === 'step'

  if (!disclaimerOk) {
    return (
      <div className={`min-h-screen flex justify-center ${isNativeApp ? 'bg-white' : 'bg-slate-100'}`}>
        <div className="mobile-container relative flex flex-col min-h-screen shadow-2xl bg-white">
          <header className="bg-primary text-white sticky top-0 z-50 shadow-md">
            <div className="px-4 py-3 flex justify-between items-center">
              <h1 className="text-lg font-bold truncate">🇩🇪 {t(language, 'appName')}</h1>
              <LanguageToggle language={language} onChange={setLanguage} />
            </div>
          </header>
          <main className="flex-1 px-4 py-5 overflow-y-auto pb-8">
            <Disclaimer language={language} onAccept={handleAcceptDisclaimer} />
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen flex justify-center ${isNativeApp ? 'bg-white' : 'bg-slate-100'}`}>
      <div className="mobile-container relative flex flex-col min-h-screen shadow-2xl bg-white">
        <header className="bg-primary text-white sticky top-0 z-50 shadow-md">
          <div className="px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2 min-w-0">
              {screen === 'step' ? (
                <button
                  onClick={handleBackToJourney}
                  className="flex items-center gap-1 text-white/90 hover:text-white text-sm font-medium shrink-0"
                >
                  ← {t(language, 'back')}
                </button>
              ) : (
                <div className="min-w-0">
                  <h1 className="text-lg font-bold truncate">🇩🇪 {t(language, 'appName')}</h1>
                  {screen === 'persona' && (
                    <p className="text-xs text-blue-100 truncate">{t(language, 'appTagline')}</p>
                  )}
                  {profile?.cityId && screen !== 'persona' && (
                    <div className="mt-1">
                      <CityBadge cityId={profile.cityId} language={language} />
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {profile?.setupComplete && (screen === 'main' || screen === 'step') && (
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-label={t(language, 'menu')}
                    className="p-2 rounded-lg hover:bg-white/10 active:bg-white/20 transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white"
                    >
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                  </button>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl z-50 overflow-hidden text-gray-800 animate-fade-in">
                        <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                          {t(language, 'exploreApp')}
                        </p>
                        <button
                          onClick={handleChangePersona}
                          className="w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-3 text-sm"
                        >
                          <span className="text-lg">🧭</span>
                          <span className="font-medium">{t(language, 'changeSituation')}</span>
                        </button>
                        <div className="h-px bg-gray-100" />
                        <button
                          onClick={handleChangeCity}
                          className="w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-3 text-sm"
                        >
                          <span className="text-lg">📍</span>
                          <span className="font-medium">{t(language, 'changeCity')}</span>
                        </button>
                        <div className="h-px bg-gray-100" />
                        <button
                          onClick={handleStartTour}
                          className="w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-3 text-sm"
                        >
                          <span className="text-lg">🧭</span>
                          <span className="font-medium">{t(language, 'takeTour')}</span>
                        </button>
                        <div className="h-px bg-gray-100" />
                        <button
                          onClick={toggleMascot}
                          className="w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-3 text-sm"
                        >
                          <span className="text-lg">🦉</span>
                          <span className="font-medium">
                            {t(language, mascotOn ? 'mascotHide' : 'mascotShow')}
                          </span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
              <LanguageToggle language={language} onChange={setLanguage} />
            </div>
          </div>

          {showProgress && (
            <div className="px-4 pb-3">
              <p className="text-xs text-blue-100 mb-1.5">
                {t(language, 'stepOf', { done: doneCount, total: steps.length })}
              </p>
              <div className="w-full bg-primary-dark/50 rounded-full h-1.5">
                <div
                  className="bg-emerald-400 h-1.5 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </header>

        <main className={`flex-1 px-4 py-5 overflow-y-auto ${showNav ? 'pb-4' : 'pb-24'}`}>
          {screen === 'persona' && (
            <PersonaSelection onSelect={handlePersonaSelect} language={language} />
          )}

          {screen === 'setup' && persona && (
            <SetupWizard
              persona={persona}
              language={language}
              initialProfile={profile?.setupComplete ? profile : null}
              onComplete={handleSetupComplete}
              onBack={handleSetupBack}
            />
          )}

          {screen === 'main' && tab === 'journey' && persona && (
            <>
              <DeadlineBanner
                deadlines={deadlines}
                language={language}
                onPress={() => setTab('deadlines')}
              />
              <JourneyMap
                persona={persona}
                steps={steps}
                checklist={checklist}
                getStepStatus={getStepStatus}
                onStepSelect={handleStepSelect}
                onOpenHelp={() => setTab('help')}
                language={language}
                profile={profile}
              />
            </>
          )}

          {screen === 'main' && tab === 'help' && (
            <SurvivalHub language={language} onStepSelect={handleStepSelect} />
          )}

          {screen === 'main' && tab === 'deadlines' && (
            <DeadlinePanel
              deadlines={deadlines}
              language={language}
              onStepSelect={handleStepSelect}
              profile={profile}
            />
          )}

          {screen === 'main' && tab === 'docs' && (
            <DocumentVault language={language} onDocumentsChange={handleVaultDocsChange} />
          )}

          {screen === 'step' && selectedStep && (
            <StepDetail
              step={selectedStep}
              persona={persona}
              cityId={profile?.cityId}
              profile={profile}
              checklist={checklist}
              isStepComplete={completedSteps.has(selectedStep.id)}
              onToggleChecklistItem={(itemIndex) =>
                toggleChecklistItem(selectedStep.id, itemIndex)
              }
              onMarkComplete={() => markStepComplete(selectedStep.id)}
              onGoToVault={() => {
                setScreen('main')
                setTab('docs')
              }}
              language={language}
            />
          )}
        </main>

        {showEmergency && <EmergencyBar language={language} cityId={profile?.cityId} />}
        {showNav && (
          <BottomNav
            active={tab}
            onChange={setTab}
            language={language}
            urgentCount={urgentCount}
          />
        )}

        {tourOpen && <Tour language={language} onClose={handleCloseTour} />}

        {mascotOn && !tourOpen && (screen === 'main' || screen === 'step') && (
          <Mascot
            language={language}
            screen={screen}
            tab={tab}
            stepId={selectedStep?.id}
            stepTitle={selectedStep?.title}
            onDisable={() => {
              setMascotOn(false)
              setMascotEnabled(false)
            }}
          />
        )}

        {celebrateOpen && (
          <JourneyComplete language={language} onClose={() => setCelebrateOpen(false)} />
        )}
      </div>
    </div>
  )
}
