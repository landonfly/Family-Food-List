// Device identity — how we tell who created a list and who added each item,
// WITHOUT logins or accounts.
//
// Each browser gets two values:
//
//   1. A secret TOKEN (random, saved in localStorage). It never goes into the
//      database. It is only sent along with requests in the "x-device-token"
//      header (see supabaseClient.js).
//
//   2. A public ID, which is the SHA-256 hash of the token. This is what gets
//      saved on lists (creator_token) and items (owner_token).
//
// Because only the hash is stored, reading the database never reveals anyone's
// secret token. The database rules in supabase/schema.sql hash the header and
// compare it to the stored ID, so only the person who added an item (or the
// list's creator) can delete it — real enforcement, not just a hidden button.

const TOKEN_KEY = 'grublistDeviceToken'
const ID_KEY = 'grublistDeviceId'

// Used if localStorage is blocked (some private-browsing modes), so the app
// still works for this visit.
let memoryToken = null

function makeRandomToken() {
  if (globalThis.crypto?.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback for old browsers or non-HTTPS pages.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

// The secret token for this device (created the first time it is needed).
export function getDeviceToken() {
  try {
    let token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      token = makeRandomToken()
      localStorage.setItem(TOKEN_KEY, token)
    }
    return token
  } catch {
    if (!memoryToken) {
      memoryToken = makeRandomToken()
    }
    return memoryToken
  }
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

// The public ID for this device: the SHA-256 hash of the secret token.
export async function getDeviceId() {
  const token = getDeviceToken()

  // Reuse the cached hash if it belongs to the current token.
  try {
    const cached = JSON.parse(localStorage.getItem(ID_KEY) || 'null')
    if (cached && cached.token === token && cached.id) {
      return cached.id
    }
  } catch {
    // Ignore a missing or unreadable cache and recompute below.
  }

  // crypto.subtle only exists on HTTPS (and localhost). Without it we fall
  // back to the raw token, which is how older versions of the app behaved.
  if (!globalThis.crypto?.subtle) {
    return token
  }

  const id = await sha256Hex(token)
  try {
    localStorage.setItem(ID_KEY, JSON.stringify({ token, id }))
  } catch {
    // Not being able to cache is fine.
  }
  return id
}
