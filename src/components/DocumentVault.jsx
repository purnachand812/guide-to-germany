import React, { useState, useEffect, useRef, useCallback } from 'react'
import { getDocTypes } from '../i18n/locale'
import { t } from '../i18n/translations'
import { formatBytes } from '../utils/vaultCrypto'
import {
  isVaultConfigured,
  isVaultUnlocked,
  setupVault,
  unlockVault,
  lockVault,
  resetVault,
  getUnlockLockoutSeconds,
  setFilePickerActive,
  handleAppBackground,
  handleAppForeground,
  listDocuments,
  saveDocument,
  retrieveDocumentBlob,
  deleteDocument,
  MAX_UPLOAD_BYTES,
} from '../utils/vaultStorage'

function PinForm({ mode, onSubmit, onCancel, language, error, loading }) {
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (mode === 'setup' && pin !== confirm) return
    if (pin.length < 4) return
    onSubmit(pin)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-gray-600 leading-relaxed">
        {mode === 'setup' ? t(language, 'vaultPinSetupDesc') : t(language, 'vaultPinUnlockDesc')}
      </p>
      <input
        type="password"
        inputMode="numeric"
        autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
        placeholder={t(language, 'vaultPinPlaceholder')}
        value={pin}
        onChange={(e) => setPin(e.target.value)}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center text-lg tracking-widest focus:ring-2 focus:ring-primary/30 focus:outline-none"
        minLength={4}
        maxLength={32}
      />
      {mode === 'setup' && (
        <input
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          placeholder={t(language, 'vaultPinConfirm')}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center text-lg tracking-widest focus:ring-2 focus:ring-primary/30 focus:outline-none"
          minLength={4}
          maxLength={32}
        />
      )}
      {error && <p className="text-xs text-red-600 text-center">{error}</p>}
      <button
        type="submit"
        disabled={loading || pin.length < 4 || (mode === 'setup' && pin !== confirm)}
        className="w-full bg-primary disabled:bg-gray-300 text-white font-bold py-3 rounded-xl"
      >
        {loading ? '…' : mode === 'setup' ? t(language, 'vaultCreate') : t(language, 'vaultUnlock')}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="w-full text-gray-500 text-sm py-2">
          {t(language, 'vaultLock')}
        </button>
      )}
    </form>
  )
}

export default function DocumentVault({ language, onDocumentsChange }) {
  const inputRef = useRef(null)
  const [configured, setConfigured] = useState(null)
  const [unlocked, setUnlocked] = useState(false)
  const [documents, setDocuments] = useState([])
  const [typeId, setTypeId] = useState('passport')
  const [error, setError] = useState('')
  const [pinError, setPinError] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [viewer, setViewer] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const docTypes = getDocTypes(language)

  const refreshDocs = useCallback(async () => {
    if (!isVaultUnlocked()) return
    const docs = await listDocuments()
    setDocuments(docs)
    onDocumentsChange?.(docs)
  }, [onDocumentsChange])

  useEffect(() => {
    isVaultConfigured().then((c) => {
      setConfigured(c)
      setUnlocked(isVaultUnlocked())
      if (isVaultUnlocked()) refreshDocs()
    })
  }, [refreshDocs])

  useEffect(() => {
    const syncLockedUi = () => {
      setUnlocked(false)
      setDocuments([])
      setViewer((v) => {
        if (v?.url) URL.revokeObjectURL(v.url)
        return null
      })
    }
    const onVisibility = () => {
      if (document.hidden) {
        handleAppBackground(syncLockedUi)
      } else {
        handleAppForeground(syncLockedUi)
        if (!isVaultUnlocked()) syncLockedUi()
      }
    }
    const onWindowFocus = () => {
      // If user cancelled the file picker without choosing a file, release the guard shortly after focus returns
      setTimeout(() => setFilePickerActive(false), 1000)
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setViewer((v) => {
          if (v?.url) URL.revokeObjectURL(v.url)
          return null
        })
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onWindowFocus)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      setFilePickerActive(false)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onWindowFocus)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const handleSetup = async (pin) => {
    setLoading(true)
    setPinError('')
    try {
      await setupVault(pin)
      setConfigured(true)
      setUnlocked(true)
      await refreshDocs()
    } catch {
      setPinError(t(language, 'vaultError'))
    }
    setLoading(false)
  }

  const handleUnlock = async (pin) => {
    const lockoutSec = getUnlockLockoutSeconds()
    if (lockoutSec > 0) {
      setPinError(t(language, 'vaultPinLocked', { n: lockoutSec }))
      return
    }
    setLoading(true)
    setPinError('')
    const ok = await unlockVault(pin)
    if (!ok) {
      const nextLock = getUnlockLockoutSeconds()
      setPinError(
        nextLock > 0
          ? t(language, 'vaultPinLocked', { n: nextLock })
          : t(language, 'vaultPinWrong')
      )
      setLoading(false)
      return
    }
    setUnlocked(true)
    await refreshDocs()
    setLoading(false)
  }

  const handleResetVault = async () => {
    setLoading(true)
    await resetVault()
    setConfigured(false)
    setUnlocked(false)
    setDocuments([])
    setViewer(null)
    setPinError('')
    setConfirmReset(false)
    onDocumentsChange?.([])
    setLoading(false)
  }

  const handleLock = () => {
    lockVault()
    setUnlocked(false)
    setDocuments([])
    setViewer(null)
    onDocumentsChange?.([])
  }

  const handleFile = async (e) => {
    setFilePickerActive(false)
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    e.target.value = ''

    if (file.size > MAX_UPLOAD_BYTES) {
      setError(t(language, 'fileTooLarge'))
      return
    }

    setUploading(true)
    try {
      await saveDocument(file, typeId)
      await refreshDocs()
    } catch (err) {
      console.error('Document upload failed:', err)
      setError(err?.message === 'FILE_TOO_LARGE' ? t(language, 'fileTooLarge') : t(language, 'vaultError'))
    }
    setUploading(false)
  }

  const handleView = async (doc) => {
    setLoading(true)
    try {
      const { blob, name, mime } = await retrieveDocumentBlob(doc.id)
      const url = URL.createObjectURL(blob)
      setViewer({ url, name, mime, isImage: mime.startsWith('image/'), isPdf: mime === 'application/pdf' })
    } catch {
      setError(t(language, 'vaultError'))
    }
    setLoading(false)
  }

  const handleDownload = async (doc) => {
    try {
      const { blob, name } = await retrieveDocumentBlob(doc.id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      setError(t(language, 'vaultError'))
    }
  }

  const handleDelete = async (id) => {
    await deleteDocument(id)
    setConfirmDeleteId(null)
    await refreshDocs()
    if (viewer) closeViewer()
  }

  const closeViewer = () => {
    if (viewer?.url) URL.revokeObjectURL(viewer.url)
    setViewer(null)
  }

  if (configured === null) {
    return <div className="text-center py-12 text-gray-400 text-sm">{t(language, 'loading')}</div>
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl p-4 border border-violet-100">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              🔐 {t(language, 'vaultTitle')}
            </h2>
            <p className="text-sm text-gray-600 mt-1">{t(language, 'vaultSecureDesc')}</p>
          </div>
          {unlocked && (
            <button onClick={handleLock} className="text-xs text-violet-700 font-semibold shrink-0 px-2 py-1 bg-white rounded-lg border border-violet-200">
              {t(language, 'vaultLock')}
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[10px]">
          <span className="bg-white/80 text-violet-800 px-2 py-1 rounded-full font-medium">🗜 {t(language, 'vaultCompressed')}</span>
          <span className="bg-white/80 text-violet-800 px-2 py-1 rounded-full font-medium">🔒 {t(language, 'vaultEncrypted')}</span>
          <span className="bg-white/80 text-violet-800 px-2 py-1 rounded-full font-medium">💾 {t(language, 'vaultOnDevice')}</span>
        </div>
      </div>

      {!unlocked && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <PinForm
            mode={configured ? 'unlock' : 'setup'}
            onSubmit={configured ? handleUnlock : handleSetup}
            language={language}
            error={pinError}
            loading={loading}
          />
          <p className="text-[10px] text-gray-400 mt-4 leading-relaxed">{t(language, 'vaultZeroKnowledge')}</p>
          {configured && (
            <div className="mt-4 pt-3 border-t border-gray-100 text-center">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs text-gray-400 hover:text-red-600 underline"
                >
                  {t(language, 'vaultReset')}
                </button>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-left space-y-2">
                  <p className="text-xs text-red-800 leading-snug">{t(language, 'vaultResetConfirm')}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleResetVault}
                      disabled={loading}
                      className="flex-1 bg-red-600 text-white text-xs font-bold py-2 rounded-lg"
                    >
                      {t(language, 'vaultResetConfirmBtn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 bg-white border border-gray-200 text-gray-700 text-xs font-semibold py-2 rounded-lg"
                    >
                      {t(language, 'cancel')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {unlocked && (
        <>
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
            <label className="block text-sm font-medium text-gray-700">{t(language, 'docType')}</label>
            <select
              value={typeId}
              onChange={(e) => setTypeId(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
            >
              {docTypes.map((dt) => (
                <option key={dt.id} value={dt.id}>
                  {dt.emoji} {dt.label}
                </option>
              ))}
            </select>
            <input ref={inputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleFile} />
            <button
              onClick={() => {
                setFilePickerActive(true)
                inputRef.current?.click()
              }}
              disabled={uploading}
              className="w-full bg-primary hover:bg-primary-dark disabled:bg-gray-300 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {uploading ? t(language, 'vaultEncrypting') : `📷 ${t(language, 'uploadDoc')}`}
            </button>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <p className="text-[10px] text-gray-400">{t(language, 'vaultPrivacy')}</p>
          </div>

          {documents.length === 0 ? (
            <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl">
              <p className="text-sm">{t(language, 'vaultEmpty')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {t(language, 'vaultCount', { n: documents.length })}
              </p>
              {documents.map((doc) => {
                const type = docTypes.find((d) => d.id === doc.typeId) || docTypes[6]
                return (
                  <div key={doc.id} className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-violet-50 flex items-center justify-center text-2xl shrink-0">
                        {type.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 truncate">{type.label}</p>
                        <p className="text-xs text-gray-500 truncate">{doc.name}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {formatBytes(doc.size)} → {formatBytes(doc.storedSize)}
                          {doc.savings > 0 && (
                            <span className="text-emerald-600 font-medium"> · −{doc.savings}%</span>
                          )}
                        </p>
                        <p className="text-[10px] text-emerald-600 font-medium mt-0.5">✓ {t(language, 'checklistSynced')}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      {confirmDeleteId === doc.id ? (
                        <div className="w-full flex items-center justify-between gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                          <span className="text-xs text-red-800 font-medium">{t(language, 'vaultDeleteConfirm')}</span>
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => handleDelete(doc.id)}
                              className="text-xs font-bold bg-red-600 text-white px-2.5 py-1 rounded-md"
                            >
                              {t(language, 'delete')}
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs font-semibold bg-white border border-gray-200 text-gray-700 px-2.5 py-1 rounded-md"
                            >
                              {t(language, 'cancel')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleView(doc)}
                            className="flex-1 text-xs font-semibold py-2 rounded-lg bg-violet-50 text-violet-800 border border-violet-100"
                          >
                            👁 {t(language, 'vaultView')}
                          </button>
                          <button
                            onClick={() => handleDownload(doc)}
                            className="flex-1 text-xs font-semibold py-2 rounded-lg bg-blue-50 text-primary border border-blue-100"
                          >
                            ⬇ {t(language, 'vaultDownload')}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(doc.id)}
                            className="px-3 text-gray-400 hover:text-red-500 text-sm"
                            aria-label="Delete"
                          >
                            🗑
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {viewer && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-end sm:items-center justify-center p-4" onClick={closeViewer}>
          <div
            className="bg-white rounded-2xl w-full max-w-md max-h-[85vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <p className="font-semibold text-sm truncate pr-2">{viewer.name}</p>
              <button onClick={closeViewer} className="text-gray-500 text-lg leading-none px-2">×</button>
            </div>
            <div className="p-4 overflow-auto max-h-[70vh] flex items-center justify-center bg-gray-50">
              {viewer.isImage && (
                <img src={viewer.url} alt={viewer.name} className="max-w-full max-h-[60vh] rounded-lg" />
              )}
              {viewer.isPdf && (
                <iframe src={viewer.url} title={viewer.name} className="w-full h-[60vh] rounded-lg border-0" />
              )}
              {!viewer.isImage && !viewer.isPdf && (
                <p className="text-sm text-gray-600 text-center py-8">{t(language, 'vaultPreviewUnavailable')}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
