// A stand-in for the database that keeps everything in this browser's
// localStorage. It has the same functions as supabaseApi.js.
//
// Use it to work on the app without a Supabase project:
//
//   VITE_DATA_MODE=local npm run dev
//
// Lists made this way exist only in this browser — links won't work for
// anyone else. Other tabs in the same browser do update live.

const DB_KEY = 'grublistLocalDb'
const channel =
  typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('grublist-local')
    : null

function readDb() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY)) || { lists: [], items: [] }
  } catch {
    return { lists: [], items: [] }
  }
}

function writeDb(db, listId) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
  channel?.postMessage({ listId })
}

function makeId() {
  return crypto.randomUUID()
}

export async function createList(title, creatorId) {
  const db = readDb()
  const list = {
    id: makeId(),
    title,
    creator_token: creatorId,
    created_at: new Date().toISOString(),
  }
  db.lists.push(list)
  writeDb(db, list.id)
  return list
}

export async function fetchList(id) {
  return readDb().lists.find((list) => list.id === id) || null
}

export async function fetchItems(listId) {
  return readDb().items.filter((item) => item.list_id === listId)
}

export async function addItem(item) {
  const db = readDb()
  const saved = {
    id: makeId(),
    checked: false,
    created_at: new Date().toISOString(),
    ...item,
  }
  db.items.push(saved)
  writeDb(db, saved.list_id)
  return saved
}

export async function updateItem(id, changes) {
  const db = readDb()
  const item = db.items.find((candidate) => candidate.id === id)
  if (!item) throw new Error('Item not found')
  Object.assign(item, changes)
  writeDb(db, item.list_id)
  return item
}

export async function deleteItem(id) {
  const db = readDb()
  const item = db.items.find((candidate) => candidate.id === id)
  if (!item) throw new Error('Item not found')
  db.items = db.items.filter((candidate) => candidate.id !== id)
  writeDb(db, item.list_id)
}

export function subscribeToItems(listId, onChange) {
  if (!channel) return () => {}
  function handleMessage(event) {
    if (event.data?.listId === listId) onChange()
  }
  channel.addEventListener('message', handleMessage)
  return () => channel.removeEventListener('message', handleMessage)
}
