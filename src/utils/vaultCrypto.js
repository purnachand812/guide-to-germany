/** Gzip compress / decompress (native CompressionStream) */
export async function compressBytes(data) {
  if (typeof CompressionStream === 'undefined') return data
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

export async function decompressBytes(data) {
  if (typeof DecompressionStream === 'undefined') return data
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

export function randomBytes(n) {
  return crypto.getRandomValues(new Uint8Array(n))
}

export async function deriveVaultKey(pin, salt) {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 210_000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

export async function encryptBytes(key, data) {
  const iv = randomBytes(12)
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data)
  return { iv, ciphertext: new Uint8Array(cipher) }
}

export async function decryptBytes(key, iv, ciphertext) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  return new Uint8Array(plain)
}

const VERIFIER_PLAINTEXT = new TextEncoder().encode('gtg-vault-v1')

export async function createVerifier(key) {
  return encryptBytes(key, VERIFIER_PLAINTEXT)
}

export async function checkVerifier(key, iv, ciphertext) {
  try {
    const plain = await decryptBytes(key, iv, ciphertext)
    if (plain.length !== VERIFIER_PLAINTEXT.length) return false
    return plain.every((b, i) => b === VERIFIER_PLAINTEXT[i])
  } catch {
    return false
  }
}

export function formatBytes(n) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

export function savingsPercent(original, stored) {
  if (!original) return 0
  return Math.max(0, Math.round((1 - stored / original) * 100))
}
