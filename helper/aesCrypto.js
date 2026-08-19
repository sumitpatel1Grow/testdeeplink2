const crypto = require('crypto')

const ALGORITHM = 'aes-128-ecb'
const KEY_LENGTH = 16
const BLOCK_SIZE = 16

function resolveKey(secret) {
  secret = String(secret ?? '').trim()
  if (!secret) {
    throw new Error('AES_SECRET_KEY is not configured')
  }

  if (secret.length === 32 && /^[0-9a-fA-F]+$/.test(secret)) {
    return Buffer.from(secret, 'hex')
  }

  if (secret.length === 64 && /^[0-9a-fA-F]+$/.test(secret)) {
    return Buffer.from(secret, 'hex').subarray(0, KEY_LENGTH)
  }

  const base64Key = Buffer.from(secret, 'base64')
  if (base64Key.length === KEY_LENGTH) {
    return base64Key
  }

  const utf8Key = Buffer.from(secret, 'utf8')
  if (utf8Key.length === KEY_LENGTH) {
    return utf8Key
  }

  return crypto.createHash('sha256').update(secret).digest().subarray(0, KEY_LENGTH)
}

function getKey() {
  return resolveKey(process.env.AES_SECRET_KEY)
}

function fromBase64(value) {
  let base64 = String(value).replace(/-/g, '+').replace(/_/g, '/')
  const padding = base64.length % 4
  if (padding) {
    base64 += '='.repeat(4 - padding)
  }
  return Buffer.from(base64, 'base64')
}

function normalizeEncryptedString(value) {
  return decodeURIComponent(String(value).trim()).replace(/ /g, '+')
}

function sanitizeDecryptedString(value) {
  if (typeof value !== 'string') {
    return value
  }

  return value
    .replace(/[\x00-\x1F\x7F]+$/g, '')
    .replace(/^[\x00-\x1F\x7F]+/g, '')
    .trim()
}

function looksLikeBase64Cipher(value) {
  if (!value || typeof value !== 'string') {
    return false
  }

  const normalized = normalizeEncryptedString(value)

  if (normalized.length < 16 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(normalized)) {
    return false
  }

  try {
    const decoded = fromBase64(normalized)
    return decoded.length >= BLOCK_SIZE && decoded.length % BLOCK_SIZE === 0
  } catch {
    return false
  }
}

function toPayloadString(value) {
  const raw = Array.isArray(value) ? value[value.length - 1] : value
  return String(raw ?? '').trim()
}

function assertValidDecryptedPlaintext(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error('Invalid encrypted payload')
  }

  const plaintext = buffer.toString('utf8')
  if (plaintext.includes('\uFFFD') || /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(plaintext)) {
    throw new Error('Invalid encrypted payload')
  }
}

function encrypt(value) {
  const plainText = typeof value === 'string' ? value : JSON.stringify(value)
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), null)
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()])

  return encrypted.toString('base64')
}

function decrypt(encryptedText) {
  if (!encryptedText || typeof encryptedText !== 'string') {
    throw new Error('Invalid encrypted payload')
  }

  if (!looksLikeBase64Cipher(encryptedText)) {
    throw new Error('Invalid encrypted payload')
  }

  const normalized = normalizeEncryptedString(encryptedText)
  const encrypted = fromBase64(normalized)

  if (encrypted.length === 0 || encrypted.length % BLOCK_SIZE !== 0) {
    throw new Error('Invalid encrypted payload')
  }

  let decryptedBuffer
  try {
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), null)
    decryptedBuffer = Buffer.concat([decipher.update(encrypted), decipher.final()])
  } catch {
    throw new Error('Invalid encrypted payload')
  }

  assertValidDecryptedPlaintext(decryptedBuffer)
  const decrypted = sanitizeDecryptedString(decryptedBuffer.toString('utf8'))

  if (!decrypted) {
    throw new Error('Invalid encrypted payload')
  }

  try {
    return JSON.parse(decrypted)
  } catch {
    return decrypted
  }
}

function coerceDecryptedValue(value) {
  if (typeof value !== 'string') {
    return value
  }

  const normalized = sanitizeDecryptedString(value)

  if (normalized === 'true') return true
  if (normalized === 'false') return false

  if (normalized !== '' && !Number.isNaN(Number(normalized))) {
    const asNumber = Number(normalized)
    if (String(asNumber) === normalized) {
      return asNumber
    }
  }

  try {
    const parsed = JSON.parse(normalized)
    if (parsed !== null && typeof parsed === 'object') {
      return parsed
    }
  } catch {
    // keep string
  }

  return normalized
}

function decryptEncryptedField(encryptedText) {
  if (!looksLikeBase64Cipher(encryptedText)) {
    throw new Error('Invalid encrypted payload')
  }

  return coerceDecryptedValue(String(decrypt(encryptedText)))
}

function decryptFieldKey(encryptedKey) {
  if (!looksLikeBase64Cipher(encryptedKey)) {
    throw new Error('Invalid encrypted payload')
  }

  const key = sanitizeDecryptedString(String(decrypt(encryptedKey)))
  if (!key) {
    throw new Error('Invalid encrypted payload')
  }

  return key
}

function normalizePayload(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return {}
  }
  return obj
}

function hasIsJsonRequest(payload) {
  const body = normalizePayload(payload)

  for (const rawKey of Object.keys(body)) {
    const encryptedKey = toPayloadString(rawKey)
    if (!encryptedKey || !looksLikeBase64Cipher(encryptedKey)) {
      continue
    }

    try {
      if (decryptFieldKey(encryptedKey) === 'isJson') {
        return true
      }
    } catch {
      continue
    }
  }

  return false
}

/**
 * Strict fail-fast decrypt: every field must have encrypted key + encrypted value.
 * Stops on the first invalid field — does not continue to other parameters.
 * When skipIsJsonField is true, the isJson marker field is stripped from the payload.
 */
function decryptRequestBody(body, options = {}) {
  const { skipIsJsonField = false } = options
  const payload = normalizePayload(body)

  const entries = Object.entries(payload).filter(
    ([rawKey, rawValue]) =>
      toPayloadString(rawKey) !== '' || toPayloadString(rawValue) !== ''
  )

  if (entries.length === 0) {
    return {}
  }

  const decrypted = {}

  for (const [rawKey, rawValue] of entries) {
    const encryptedKey = toPayloadString(rawKey)
    const encryptedValue = toPayloadString(rawValue)

    if (!encryptedKey) {
      throw new Error('Invalid encrypted payload')
    }

    const key = decryptFieldKey(encryptedKey)

    if (key === 'isJson') {
      if (skipIsJsonField) {
        continue
      }
    }

    if (!encryptedValue) {
      throw new Error('Invalid encrypted payload')
    }

    const value = decryptEncryptedField(encryptedValue)
    decrypted[key] = typeof value === 'string' ? value.trim() : value
  }

  return decrypted
}

module.exports = {
  encrypt,
  decrypt,
  decryptRequestBody,
  hasIsJsonRequest,
  normalizePayload,
  looksLikeBase64Cipher,
  ALGORITHM
}
