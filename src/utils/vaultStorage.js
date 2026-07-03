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
} from './vaultDb'
import { loadJson } from './storage'

const LEGACY_DOCS_KEY = 'gtg_documents'
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

let sessionKey = null

export function isVaultUnlocked() {
  return sessionKey !== null
}

export function lockVault() {
  sessionKey = null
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
    salt: Array.from(salt),
    verifierIv: Array.from(verifier.iv),
    verifierCipher: Array.from(verifier.ciphertext),
    createdAt: Date.now(),
  })
  sessionKey = key
  await migrateLegacyDocuments()
  return true
}

export async function unlockVault(pin) {
  const meta = await getVaultMeta()
  if (!meta) return false
  const salt = new Uint8Array(meta.salt)
  const key = await deriveVaultKey(pin, salt)
  const ok = await checkVerifier(
    key,
    new Uint8Array(meta.verifierIv),
    new Uint8Array(meta.verifierCipher)
  )
  if (!ok) return false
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
        new Uint8Array(rec.metaIv),
        new Uint8Array(rec.metaCipher)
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
  const compressed = await compressBytes(raw)
  const fileEnc = await encryptBytes(sessionKey, compressed)

  const meta = {
    typeId,
    name: file.name,
    mime: file.type || 'application/octet-stream',
    originalSize: file.size,
    uploadedAt: new Date().toISOString(),
  }
  const metaEnc = await encryptMeta(sessionKey, meta)

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  const storedSize =
    fileEnc.ciphertext.length + metaEnc.ciphertext.length + fileEnc.iv.length + metaEnc.iv.length

  await putDocument({
    id,
    metaIv: Array.from(metaEnc.iv),
    metaCipher: Array.from(metaEnc.ciphertext),
    fileIv: Array.from(fileEnc.iv),
    fileCipher: Array.from(fileEnc.ciphertext),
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
    new Uint8Array(rec.metaIv),
    new Uint8Array(rec.metaCipher)
  )
  const compressed = await decryptBytes(
    sessionKey,
    new Uint8Array(rec.fileIv),
    new Uint8Array(rec.fileCipher)
  )
  const raw = await decompressBytes(compressed)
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
