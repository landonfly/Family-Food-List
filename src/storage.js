// Small helpers for things this device remembers in localStorage: the
// person's name and the lists they have created or opened.
//
// Every read and write is wrapped in try/catch because localStorage can be
// blocked (some private-browsing modes). The app still works without it —
// it just won't remember things between visits.

const NAME_KEY = 'grublistName'
const RECENT_KEY = 'grublistRecentLists'
const MAX_RECENT = 20

export function loadName() {
  try {
    return localStorage.getItem(NAME_KEY) || ''
  } catch {
    return ''
  }
}

export function saveName(name) {
  try {
    if (name) {
      localStorage.setItem(NAME_KEY, name)
    } else {
      localStorage.removeItem(NAME_KEY)
    }
  } catch {
    // Not being able to remember the name is fine.
  }
}

// Lists this device has created or opened, most recent first.
// Each entry: { id, title, isCreator, visitedAt }
export function loadRecentLists() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function saveRecentLists(lists) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(lists))
  } catch {
    // Not being able to remember lists is fine.
  }
}

// Add a list to the top of the remembered lists (or move it there).
export function rememberList({ id, title, isCreator = false }) {
  const others = loadRecentLists()
  const existing = others.find((list) => list.id === id)
  const entry = {
    id,
    title,
    // Once a list is known to be yours, keep it marked that way.
    isCreator: isCreator || Boolean(existing?.isCreator),
    visitedAt: new Date().toISOString(),
  }
  const next = [entry, ...others.filter((list) => list.id !== id)]
  saveRecentLists(next.slice(0, MAX_RECENT))
}

// Remove a list from this device's remembered lists. (The list itself still
// exists for anyone who has the link.) Returns the updated lists.
export function forgetList(id) {
  const next = loadRecentLists().filter((list) => list.id !== id)
  saveRecentLists(next)
  return next
}
