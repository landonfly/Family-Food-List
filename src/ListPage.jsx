import { useState, useEffect, useRef, useCallback } from 'react'
import { api } from './data/api'
import { getDeviceToken, getDeviceId } from './deviceToken'
import { loadName, saveName, rememberList } from './storage'
import { APP_NAME } from './appConfig'
import { Toast } from './components/Toast'
import { useToast } from './useToast'
import NameField from './components/NameField'
import ItemRow from './components/ItemRow'
import NotFoundPage from './NotFoundPage'
import SiteHeader from './components/SiteHeader'
import StatusIcon from './components/StatusIcon'

// Unchecked items first, then oldest-to-newest.
function sortItems(items) {
  return [...items].sort((a, b) => {
    if (a.checked !== b.checked) {
      return a.checked ? 1 : -1
    }
    return a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0
  })
}

// `id` is the list's id from the URL (see ListRoute in App.jsx).
function ListPage({ id }) {
  // This device's secret token, and its public ID (the token's hash).
  // Lists and items store the public ID of whoever made them.
  const deviceToken = getDeviceToken()
  const [deviceId, setDeviceId] = useState(null)

  // Which screen to show: 'loading', 'ready', 'notfound', or 'error'.
  const [status, setStatus] = useState('loading')
  // Bumped by the "Try again" button to re-run the loading effect.
  const [attempt, setAttempt] = useState(0)
  // The list row from the database (title, creator_token, ...).
  const [list, setList] = useState(null)
  // The list's items.
  const [items, setItems] = useState([])
  // The current text typed in the "add an item" box.
  const [text, setText] = useState('')
  // True while a new item is being saved.
  const [adding, setAdding] = useState(false)
  // Whether the link was just copied (shows "Copied!" for a moment).
  const [copied, setCopied] = useState(false)
  // This person's name, remembered on this device.
  const [name, setName] = useState(loadName)

  const { toast, showToast, dismissToast } = useToast()
  const addInputRef = useRef(null)
  const copiedTimer = useRef(null)

  // Work out this device's public ID once.
  useEffect(() => {
    let cancelled = false
    getDeviceId().then((value) => {
      if (!cancelled) setDeviceId(value)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Load the list and its items when the page opens (or on "Try again").
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const foundList = await api.fetchList(id)
        if (cancelled) return
        if (!foundList) {
          setStatus('notfound')
          return
        }
        const foundItems = await api.fetchItems(id)
        if (cancelled) return
        setList(foundList)
        setItems(sortItems(foundItems))
        setStatus('ready')
        // Remember this list on this device so it shows on the home page.
        rememberList({ id: foundList.id, title: foundList.title })
      } catch (error) {
        console.error('Could not load list:', error)
        if (!cancelled) setStatus('error')
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id, attempt])

  // Re-read the items so the screen matches the database.
  const refreshItems = useCallback(async () => {
    try {
      const latest = await api.fetchItems(id)
      setItems(sortItems(latest))
    } catch (error) {
      // A failed background refresh isn't worth interrupting anyone for.
      console.error('Could not refresh items:', error)
    }
  }, [id])

  // Once the list is showing, keep it live: update when anyone adds, checks,
  // edits, or deletes an item, and when this tab comes back into view (phones
  // drop the live connection while the browser is in the background).
  useEffect(() => {
    if (status !== 'ready') return

    const unsubscribe = api.subscribeToItems(id, refreshItems)

    function handleVisibility() {
      if (document.visibilityState === 'visible') refreshItems()
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      unsubscribe()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [id, status, refreshItems])

  // Show the list's title in the browser tab.
  useEffect(() => {
    if (list) document.title = list.title + ' — ' + APP_NAME
  }, [list])

  // Clear the "Copied!" timer if the page goes away first.
  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  // Does a stored creator/owner value belong to this device? (Rows made by
  // older versions of the app stored the raw token instead of its hash.)
  function isMine(storedId) {
    return Boolean(storedId) && (storedId === deviceId || storedId === deviceToken)
  }

  function showError(message) {
    showToast({ type: 'error', message })
  }

  function handleSaveName(newName) {
    saveName(newName)
    setName(newName)
  }

  // Runs when the add form is submitted (button click OR pressing Enter).
  async function handleAdd(event) {
    event.preventDefault()

    // Ignore empty or whitespace-only input, and double submits.
    const cleanText = text.trim()
    if (cleanText === '' || adding) {
      return
    }

    setAdding(true)
    try {
      const saved = await api.addItem({
        list_id: id,
        text: cleanText,
        // Store null (not an empty string) if we don't have a name.
        name: name || null,
        owner_token: await getDeviceId(),
      })
      // Show it right away. (The live update may have added it already.)
      setItems((current) =>
        current.some((item) => item.id === saved.id)
          ? current
          : sortItems([...current, saved])
      )
      setText('')
    } catch (error) {
      console.error('Could not add item:', error)
      showError("Couldn't add that item. Check your connection and try again.")
    } finally {
      setAdding(false)
      // Keep the cursor in the box so several items can be added in a row.
      addInputRef.current?.focus()
    }
  }

  // Runs when an item's checkbox is clicked. Flips checked true/false.
  async function handleToggle(item) {
    const checked = !item.checked
    // Update the screen immediately, then save.
    setItems((current) =>
      sortItems(
        current.map((other) =>
          other.id === item.id ? { ...other, checked } : other
        )
      )
    )
    try {
      await api.updateItem(item.id, { checked })
    } catch (error) {
      console.error('Could not update item:', error)
      showError("Couldn't save that change. Try again.")
      refreshItems()
    }
  }

  // Runs when an item's text is edited and saved.
  async function handleEdit(item, newText) {
    setItems((current) =>
      current.map((other) =>
        other.id === item.id ? { ...other, text: newText } : other
      )
    )
    try {
      await api.updateItem(item.id, { text: newText })
    } catch (error) {
      console.error('Could not edit item:', error)
      showError("Couldn't save that edit. Try again.")
      refreshItems()
    }
  }

  // Puts a deleted item back (the "Undo" button).
  async function handleUndoDelete(item) {
    try {
      const restored = await api.addItem({
        list_id: item.list_id,
        text: item.text,
        name: item.name,
        owner_token: item.owner_token,
        checked: item.checked,
        created_at: item.created_at,
      })
      setItems((current) =>
        current.some((other) => other.id === restored.id)
          ? current
          : sortItems([...current, restored])
      )
    } catch (error) {
      console.error('Could not restore item:', error)
      showError("Couldn't bring that item back.")
    }
  }

  // Runs when an item's delete button is clicked.
  async function handleDelete(item) {
    // Remove it from the screen immediately, then delete it for real.
    setItems((current) => current.filter((other) => other.id !== item.id))
    try {
      await api.deleteItem(item.id)
      showToast({
        type: 'info',
        message: 'Deleted “' + item.text + '”',
        action: { label: 'Undo', onClick: () => handleUndoDelete(item) },
        duration: 7000,
      })
    } catch (error) {
      console.error('Could not delete item:', error)
      showError("Couldn't delete that item.")
      refreshItems()
    }
  }

  // Copy the current page URL to the clipboard.
  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      clearTimeout(copiedTimer.current)
      copiedTimer.current = setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Could not copy link:', error)
      showError("Couldn't copy the link. Copy it from the address bar instead.")
    }
  }

  // Share the list. On phones this opens the native share sheet (Messages,
  // WhatsApp, etc.). On browsers without the Web Share API (most desktops),
  // it falls back to copying the link.
  async function handleShare() {
    if (!navigator.share) {
      handleCopyLink()
      return
    }
    try {
      await navigator.share({
        title: list.title,
        text: `Add your items to "${list.title}":`,
        url: window.location.href,
      })
    } catch {
      // The user closed the share sheet — nothing to do.
    }
  }

  if (status === 'loading') {
    // Gray placeholder shapes laid out like the real page, so nothing jumps
    // around when the list arrives.
    return (
      <div className="shell">
        <SiteHeader />
        <main className="list-layout" aria-busy="true">
          <p className="visually-hidden" role="status">
            Loading list…
          </p>
          <div className="list-side">
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-actions" />
            <div className="skeleton skeleton-input" />
          </div>
          <div className="list-items">
            <div className="skeleton-sheet">
              <div className="skeleton skeleton-row" />
              <div className="skeleton skeleton-row" />
              <div className="skeleton skeleton-row" />
              <div className="skeleton skeleton-row" />
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (status === 'notfound') {
    return (
      <NotFoundPage
        title="List not found"
        message="This link doesn't lead to a list. It may have been mistyped or cut off — ask whoever sent it to share it again."
      />
    )
  }

  if (status === 'error') {
    return (
      <div className="shell">
        <SiteHeader />
        <main className="status-main">
          <div className="status-card">
            <StatusIcon kind="offline" />
            <h1>Couldn't load this list</h1>
            <p className="status-text">
              Check your internet connection and try again.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setStatus('loading')
                setAttempt((count) => count + 1)
              }}
            >
              Try again
            </button>
          </div>
        </main>
      </div>
    )
  }

  const doneCount = items.filter((item) => item.checked).length
  const isCreator = isMine(list.creator_token)
  // How far along the list is, as a percentage (drives the progress bar).
  const donePercent =
    items.length === 0 ? 0 : Math.round((doneCount / items.length) * 100)

  const shareIcon = (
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
  )

  return (
    <div className="shell">
      <SiteHeader />
      <main className="list-layout">
        {/* ----- Left side (top on a phone): title, sharing, your name,
            and the box for adding items ----- */}
        <div className="list-side">
          <div className="list-header">
            <h1>{list.title}</h1>

            {items.length > 0 && (
              <div className="list-progress">
                <p className="list-count">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                  {doneCount > 0 && ' · ' + doneCount + ' checked off'}
                </p>
                {/* The bar repeats what the words above say, so it is
                    hidden from screen readers. */}
                <div className="progress-track" aria-hidden="true">
                  <div
                    className="progress-fill"
                    style={{ width: donePercent + '%' }}
                  />
                </div>
              </div>
            )}

            <div className="header-actions">
              <button
                type="button"
                className="btn btn-tonal"
                onClick={handleShare}
              >
                {/* share icon (decorative — label says "Share") */}
                {shareIcon}
                Share
              </button>
              <button
                type="button"
                className={
                  copied ? 'btn btn-secondary copied' : 'btn btn-secondary'
                }
                onClick={handleCopyLink}
              >
                {copied ? (
                  // check icon (decorative — label says "Copied!")
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  // copy icon (decorative — label says "Copy link")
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
                )}
                <span aria-live="polite">{copied ? 'Copied!' : 'Copy link'}</span>
              </button>
            </div>
          </div>

          <div className="add-panel">
            <NameField name={name} onSave={handleSaveName} />

            <form className="composer" onSubmit={handleAdd}>
              <label className="visually-hidden" htmlFor="add-item">
                Add an item
              </label>
              <input
                id="add-item"
                ref={addInputRef}
                type="text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Add an item…"
                maxLength={200}
                autoComplete="off"
                enterKeyHint="done"
              />
              <button
                type="submit"
                className="btn"
                disabled={adding || text.trim() === ''}
              >
                {adding ? 'Adding…' : 'Add'}
              </button>
            </form>
          </div>
        </div>

        {/* ----- Right side (below on a phone): the items ----- */}
        <div className="list-items">
          {items.length === 0 ? (
            <div className="empty">
              <StatusIcon kind="empty" />
              <p className="empty-title">Nothing here yet</p>
              <p className="empty-text">
                Add the first item, or share the link and let everyone chip
                in.
              </p>
            </div>
          ) : (
            <ul className="item-list">
              {items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  // You can edit what you added. You can delete what you
                  // added, and the list's creator can delete anything. The
                  // database enforces the same rules (see
                  // supabase/schema.sql).
                  canEdit={isMine(item.owner_token)}
                  canDelete={isMine(item.owner_token) || isCreator}
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </div>

        <Toast toast={toast} onDismiss={dismissToast} />
      </main>
    </div>
  )
}

export default ListPage
