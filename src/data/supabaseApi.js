// All the database calls the app makes, in one place.
// Every function either returns data or throws an Error.

import { supabase } from '../supabaseClient'

// Postgres error code for "that isn't a valid id" (e.g. a mangled link).
const INVALID_ID = '22P02'

export async function createList(title, creatorId) {
  const { data, error } = await supabase
    .from('lists')
    .insert({ title, creator_token: creatorId })
    .select()
    .single()
  if (error) throw error
  return data
}

// Returns the list, or null if no list has this id.
export async function fetchList(id) {
  const { data, error } = await supabase
    .from('lists')
    .select()
    .eq('id', id)
    .maybeSingle()
  if (error) {
    if (error.code === INVALID_ID) return null
    throw error
  }
  return data
}

export async function fetchItems(listId) {
  const { data, error } = await supabase
    .from('items')
    .select()
    .eq('list_id', listId)
    .order('created_at')
  if (error) throw error
  return data
}

// `item` holds the columns to save: list_id, text, name, owner_token, and
// (when undoing a delete) checked and created_at.
export async function addItem(item) {
  const { data, error } = await supabase
    .from('items')
    .insert(item)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateItem(id, changes) {
  const { data, error } = await supabase
    .from('items')
    .update(changes)
    .eq('id', id)
    .select()
  if (error) throw error
  // No rows back means the database rules refused the change.
  if (data.length === 0) throw new Error('Not allowed to change this item')
  return data[0]
}

export async function deleteItem(id) {
  const { data, error } = await supabase
    .from('items')
    .delete()
    .eq('id', id)
    .select()
  if (error) throw error
  // No rows back means the database rules refused the delete.
  if (data.length === 0) throw new Error('Not allowed to delete this item')
}

// Calls onChange whenever anyone adds, changes, or deletes an item on this
// list. Returns a function that stops listening.
export function subscribeToItems(listId, onChange) {
  const channel = supabase
    .channel('items-' + listId)
    .on(
      'postgres_changes',
      {
        event: '*', // insert, update, and delete
        schema: 'public',
        table: 'items',
        filter: 'list_id=eq.' + listId, // only this list's items
      },
      () => onChange()
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}
