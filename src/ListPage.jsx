import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from './supabaseClient'
import { getDeviceToken } from './deviceToken'
import { getNameColor } from './nameColors'

function ListPage() {
  // Read the list id from the URL (the :id part of /list/:id).
  const { id } = useParams()

  // This device's identity token (created once, saved in localStorage).
  const deviceToken = getDeviceToken()

  // The list's title, shown as the heading.
  const [title, setTitle] = useState('')
  // The token of whoever created this list (so the creator can delete anything).
  const [creatorToken, setCreatorToken] = useState('')
  // The current text typed in the input box.
  const [text, setText] = useState('')
  // The list of items, loaded from the database.
  const [items, setItems] = useState([])
  // Whether the link was just copied (to show a little message).
  const [copied, setCopied] = useState(false)
  // This person's name, remembered on this device via localStorage.
  // Starts as whatever was saved before, or empty if nothing is saved yet.
  const [name, setName] = useState(() => localStorage.getItem('grublistName') || '')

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
    setCreatorToken(data.creator_token)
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

  // Subscribe to live changes on this list's items, so the screen updates
  // automatically when anyone adds, checks, or deletes an item.
  useEffect(() => {
    const channel = supabase
      .channel('items-' + id)
      .on(
        'postgres_changes',
        {
          event: '*', // insert, update, and delete
          schema: 'public',
          table: 'items',
          filter: 'list_id=eq.' + id, // only this list's items
        },
        () => {
          // Something changed — reload so the screen matches the database
          // (this also keeps the checked-items-at-the-bottom sorting correct).
          loadItems()
        }
      )
      .subscribe()

    // Clean up: close this connection when leaving the page or changing lists.
    return () => {
      supabase.removeChannel(channel)
    }
  }, [id])

  // The first time this device opens a list, ask for a name once and remember it.
  useEffect(() => {
    // Read localStorage as the single source of truth. If a name is already
    // stored, do nothing. If the effect runs twice, the first run saves the
    // name and the second run sees it here and skips the prompt.
    const stored = localStorage.getItem('grublistName')
    if (stored) {
      return
    }

    const entered = window.prompt(
      'What is your name? (so others can see who added each item)'
    )
    if (entered && entered.trim() !== '') {
      const cleanName = entered.trim()
      localStorage.setItem('grublistName', cleanName)
      setName(cleanName)
    }
  }, [])

  // Runs when the Add button is clicked.
  async function handleAdd() {
    // Ignore empty or whitespace-only input.
    if (text.trim() === '') {
      return
    }

    // Insert the new item into the database, using the id from the URL.
    // Store null (not an empty string) if we don't have a name.
    const { error } = await supabase
      .from('items')
      .insert({
        list_id: id,
        text: text,
        name: name || null,
        owner_token: deviceToken,
      })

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

  // Share the list. On phones this opens the native share sheet (Messages,
  // WhatsApp, etc.). On browsers without the Web Share API (most desktops),
  // it falls back to copying the link.
  async function handleShare() {
    const shareData = {
      title: title,
      text: `Add your items to "${title}":`,
      url: window.location.href,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (err) {
        // The user closed the share sheet (or it failed) — nothing to do.
      }
    } else {
      // No share sheet available — copy the link instead.
      handleCopyLink()
    }
  }

  return (
    <main>
      <div className="list-header">
        <h1>{title}</h1>
        <div className="header-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleShare}
          >
            {/* share icon (decorative — label says "Share") */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleCopyLink}
          >
            {/* copy icon (decorative — label says "Copy link") */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            Copy link
          </button>
          {copied && <span className="copied-msg">Link copied!</span>}
        </div>
      </div>

      <div className="add-row">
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

      {items.length === 0 ? (
        <p className="empty">Nothing here yet — add the first item above! 📝</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id} className="item-row">
              <input
                type="checkbox"
                className="item-check"
                checked={item.checked}
                onChange={() => handleToggle(item)}
              />
              <span className={item.checked ? 'item-text done' : 'item-text'}>
                {item.text}
              </span>
              {item.name && (
                <span
                  className="item-name"
                  style={{
                    background: getNameColor(item.name).bg,
                    color: getNameColor(item.name).text,
                  }}
                >
                  {item.name}
                </span>
              )}
              {/* Show Delete only if this device added the item, OR this device
                  created the list. (UI-level only — see deviceToken.js.) */}
              {(item.owner_token === deviceToken ||
                creatorToken === deviceToken) && (
                <button
                  type="button"
                  className="delete-btn"
                  aria-label="Delete item"
                  onClick={() => handleDelete(item)}
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default ListPage
