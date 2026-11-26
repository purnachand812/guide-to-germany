const DB_NAME = 'gtg_secure_vault'
const DB_VERSION = 1
const META_STORE = 'vault_meta'
const DOC_STORE = 'documents'

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
    req.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(DOC_STORE)) {
        db.createObjectStore(DOC_STORE, { keyPath: 'id' })
      }
    }
  })
}

async function tx(storeName, mode, fn) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode)
    const store = transaction.objectStore(storeName)
    const result = fn(store)
    transaction.oncomplete = () => resolve(result)
    transaction.onerror = () => reject(transaction.error)
  })
}

export async function getVaultMeta() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const req = db.transaction(META_STORE, 'readonly').objectStore(META_STORE).get('config')
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
  })
}

export async function saveVaultMeta(meta) {
  await tx(META_STORE, 'readwrite', (store) => {
    store.put({ id: 'config', ...meta })
  })
}

export async function putDocument(record) {
  await tx(DOC_STORE, 'readwrite', (store) => {
    store.put(record)
  })
}

export async function listDocumentRecords() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const req = db.transaction(DOC_STORE, 'readonly').objectStore(DOC_STORE).getAll()
    req.onsuccess = () => resolve(req.result || [])
    req.onerror = () => reject(req.error)
  })
}

export async function getDocumentRecord(id) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const req = db.transaction(DOC_STORE, 'readonly').objectStore(DOC_STORE).get(id)
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
  })
}

export async function deleteDocumentRecord(id) {
  await tx(DOC_STORE, 'readwrite', (store) => {
    store.delete(id)
  })
}

export async function clearVaultDb() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([META_STORE, DOC_STORE], 'readwrite')
    transaction.objectStore(META_STORE).clear()
    transaction.objectStore(DOC_STORE).clear()
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}
