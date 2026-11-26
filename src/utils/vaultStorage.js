import {
  compressBytes,
  decompressBytes,
  deriveVaultKey,
  encryptBytes,
  decryptBytes,
  createVerifier,
  checkVerifier,
  savingsPercent,
} from './vaultCrypto'
import {
  getVaultMeta,
  saveVaultMeta,
  putDocument,
  listDocumentRecords,
  getDocumentRecord,
  deleteDocumentRecord,
  clearVaultDb,
} from './vaultDb'
import { loadJson } from './storage'

const LEGACY_DOCS_KEY = 'gtg_documents'
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_MS = 30_000
const BACKGROUND_LOCK_MS = 2 * 60 * 1000 // Auto-lock only after 2 minutes in background

let sessionKey = null
let failedAttempts = 0
let lockedUntil = 0
let filePickerActive = false
let backgroundedAt = null
let backgroundTimer = null

export function setFilePickerActive(active) {
  filePickerActive = Boolean(active)
  if (filePickerActive && backgroundTimer) {
    clearTimeout(backgroundTimer)
    backgroundTimer = null
  }
}

export function handleAppBackground(onAutoLock) {
  if (!sessionKey || filePickerActive) return
  backgroundedAt = Date.now()
  if (backgroundTimer) clearTimeout(backgroundTimer)
  backgroundTimer = setTimeout(() => {
    if (!filePickerActive && sessionKey) {
      lockVault()
      onAutoLock?.()
    }
  }, BACKGROUND_LOCK_MS)
}

export function handleAppForeground(onAutoLock) {
  if (backgroundTimer) {
    clearTimeout(backgroundTimer)
    backgroundTimer = null
  }
  if (!filePickerActive && backgroundedAt && Date.now() - backgroundedAt >= BACKGROUND_LOCK_MS) {
    if (sessionKey) {
      lockVault()
      onAutoLock?.()
    }
  }
  backgroundedAt = null
}

function toUint8Array(val) {
  if (val instanceof Uint8Array) return val
  if (val instanceof ArrayBuffer) return new Uint8Array(val)
  return new Uint8Array(val)
}

export function getUnlockLockoutSeconds() {
  const remaining = lockedUntil - Date.now()
  return remaining > 0 ? Math.ceil(remaining / 1000) : 0
}

export function isVaultUnlocked() {
  return sessionKey !== null
}

export function lockVault() {
  sessionKey = null
}

export async function resetVault() {
  sessionKey = null
  failedAttempts = 0
  lockedUntil = 0
  await clearVaultDb()
}

export async function isVaultConfigured() {
  const meta = await getVaultMeta()
  return Boolean(meta?.salt && meta?.verifierIv && meta?.verifierCipher)
}

export async function setupVault(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await deriveVaultKey(pin, salt)
  const verifier = await createVerifier(key)
  await saveVaultMeta({
    salt,
    verifierIv: verifier.iv,
    verifierCipher: verifier.ciphertext,
    createdAt: Date.now(),
  })
  sessionKey = key
  failedAttempts = 0
  lockedUntil = 0
  await migrateLegacyDocuments()
  return true
}

export async function unlockVault(pin) {
  if (Date.now() < lockedUntil) return false
  const meta = await getVaultMeta()
  if (!meta) return false
  const salt = toUint8Array(meta.salt)
  const key = await deriveVaultKey(pin, salt)
  const ok = await checkVerifier(
    key,
    toUint8Array(meta.verifierIv),
    toUint8Array(meta.verifierCipher)
  )
  if (!ok) {
    failedAttempts += 1
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      lockedUntil = Date.now() + LOCKOUT_MS
      failedAttempts = 0
    }
    return false
  }
  failedAttempts = 0
  lockedUntil = 0
  sessionKey = key
  await migrateLegacyDocuments()
  return true
}

async function encryptMeta(key, meta) {
  const bytes = new TextEncoder().encode(JSON.stringify(meta))
  return encryptBytes(key, bytes)
}

async function decryptMeta(key, iv, cipher) {
  const plain = await decryptBytes(key, iv, cipher)
  return JSON.parse(new TextDecoder().decode(plain))
}

/** List documents (decrypted metadata only — file bytes stay encrypted in DB) */
export async function listDocuments() {
  if (!sessionKey) return []
  const records = await listDocumentRecords()
  const docs = []
  for (const rec of records) {
    try {
      const meta = await decryptMeta(
        sessionKey,
        toUint8Array(rec.metaIv),
        toUint8Array(rec.metaCipher)
      )
      docs.push({
        id: rec.id,
        typeId: meta.typeId,
        name: meta.name,
        mime: meta.mime,
        size: meta.originalSize,
        storedSize: rec.storedSize,
        savings: savingsPercent(meta.originalSize, rec.storedSize),
        uploadedAt: meta.uploadedAt,
      })
    } catch {
      /* skip corrupted */
    }
  }
  return docs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
}

export async function saveDocument(file, typeId) {
  if (!sessionKey) throw new Error('Vault locked')
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('FILE_TOO_LARGE')

  const raw = new Uint8Array(await file.arrayBuffer())
  let payload = raw
  let isCompressed = false
  try {
    const compressed = await compressBytes(raw)
    if (compressed && compressed.length > 0 && compressed !== raw) {
      payload = compressed
      isCompressed = true
    }
  } catch {
    payload = raw
    isCompressed = false
  }
  const fileEnc = await encryptBytes(sessionKey, payload)

  const meta = {
    typeId,
    name: file.name || 'document',
    mime: file.type || 'application/octet-stream',
    originalSize: file.size || raw.length,
    compressed: isCompressed,
    uploadedAt: new Date().toISOString(),
  }
  const metaEnc = await encryptMeta(sessionKey, meta)

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  const storedSize =
    fileEnc.ciphertext.length + metaEnc.ciphertext.length + fileEnc.iv.length + metaEnc.iv.length

  await putDocument({
    id,
    metaIv: metaEnc.iv,
    metaCipher: metaEnc.ciphertext,
    fileIv: fileEnc.iv,
    fileCipher: fileEnc.ciphertext,
    storedSize,
  })

  return {
    id,
    typeId,
    name: meta.name,
    mime: meta.mime,
    size: meta.originalSize,
    storedSize,
    savings: savingsPercent(meta.originalSize, storedSize),
    uploadedAt: meta.uploadedAt,
  }
}

/** Decrypt + decompress → original file Blob for view/download */
export async function retrieveDocumentBlob(id) {
  if (!sessionKey) throw new Error('Vault locked')
  const rec = await getDocumentRecord(id)
  if (!rec) throw new Error('NOT_FOUND')

  const meta = await decryptMeta(
    sessionKey,
    toUint8Array(rec.metaIv),
    toUint8Array(rec.metaCipher)
  )
  const decrypted = await decryptBytes(
    sessionKey,
    toUint8Array(rec.fileIv),
    toUint8Array(rec.fileCipher)
  )
  // Legacy records before `meta.compressed` existed were always gzip-compressed.
  let raw = decrypted
  if (meta.compressed !== false) {
    try {
      raw = await decompressBytes(decrypted)
    } catch {
      raw = decrypted
    }
  }
  return {
    blob: new Blob([raw], { type: meta.mime }),
    name: meta.name,
    mime: meta.mime,
  }
}

export async function deleteDocument(id) {
  await deleteDocumentRecord(id)
}

/** Move old localStorage base64 docs into encrypted vault */
async function migrateLegacyDocuments() {
  if (!sessionKey) return
  const legacy = loadJson(LEGACY_DOCS_KEY, [])
  if (!legacy.length) return
  localStorage.removeItem(LEGACY_DOCS_KEY)

  for (const doc of legacy) {
    if (!doc.dataUrl) continue
    try {
      const res = await fetch(doc.dataUrl)
      const blob = await res.blob()
      const file = new File([blob], doc.name || 'document', { type: doc.mime || blob.type })
      await saveDocument(file, doc.typeId || 'other')
    } catch {
      /* skip */
    }
  }
}

export { MAX_UPLOAD_BYTES }
