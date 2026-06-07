import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from './supabaseClient'

function ListPage() {
  // Read the list id from the URL (the :id part of /list/:id).
  const { id } = useParams()

  // The list's title, shown as the heading.
  const [title, setTitle] = useState('')
  // The current text typed in the input box.
  const [text, setText] = useState('')
  // The list of items, loaded from the database.
  const [items, setItems] = useState([])
  // Whether the link was just copied (to show a little message).
  const [copied, setCopied] = useState(false)

  // Load this list's title from the database.
  async function loadList() {
    const { data, error } = await supabase
      .from('lists')
      .select()
      .eq('id', id)
      .single()

    if (error) {
      console.error('Could not load list:', error)
      return
    }
    setTitle(data.title)
  }

  // Load all items for this list from the database.
  async function loadItems() {
    const { data, error } = await supabase
      .from('items')
      .select()
      .eq('list_id', id)
      // Unchecked items first (false before true), then oldest-to-newest.
      .order('checked')
      .order('created_at')

    if (error) {
      console.error('Could not load items:', error)
      return
    }
    setItems(data)
  }

  // When the page loads (or the id changes), load the list and its items.
  useEffect(() => {
    loadList()
    loadItems()
  }, [id])

  // Runs when the Add button is clicked.
  async function handleAdd() {
    // Ignore empty or whitespace-only input.
    if (text.trim() === '') {
      return
    }

    // Insert the new item into the database, using the id from the URL.
    const { error } = await supabase
      .from('items')
      .insert({ list_id: id, text: text })

    if (error) {
      console.error('Could not add item:', error)
      return
    }

    // Clear the input and reload the list so the screen matches the database.
    setText('')
    loadItems()
  }

  // Runs when an item's checkbox is clicked. Flips checked true/false.
  async function handleToggle(item) {
    const { error } = await supabase
      .from('items')
      .update({ checked: !item.checked })
      .eq('id', item.id)

    if (error) {
      console.error('Could not update item:', error)
      return
    }

    // Reload so the screen (and the sort order) matches the database.
    loadItems()
  }

  // Runs when an item's Delete button is clicked. Removes it from the database.
  async function handleDelete(item) {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', item.id)

    if (error) {
      console.error('Could not delete item:', error)
      return
    }

    loadItems()
  }

  // Copy the current page URL to the clipboard.
  async function handleCopyLink() {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
  }

  return (
    <main>
      <h1>{title}</h1>

      <button type="button" onClick={handleCopyLink}>
        Copy link
      </button>
      {copied && <span> Link copied!</span>}

      <div>
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Add an item..."
        />
        <button type="button" onClick={handleAdd}>
          Add
        </button>
      </div>

      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <input
              type="checkbox"
              checked={item.checked}
              onChange={() => handleToggle(item)}
            />
            <span
              style={
                item.checked
                  ? { textDecoration: 'line-through', opacity: 0.5 }
                  : undefined
              }
            >
              {item.text}
            </span>
            <button type="button" onClick={() => handleDelete(item)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default ListPage
