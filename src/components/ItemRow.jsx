import { useState } from 'react'
import { getNameColor } from '../nameColors'

// One row in the list: checkbox, text, who added it, and (if allowed)
// edit and delete buttons.

function ItemRow({ item, canEdit, canDelete, onToggle, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)

  function startEditing() {
    setDraft(item.text)
    setEditing(true)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const cleanText = draft.trim()
    // Only save if the text is non-empty and actually changed.
    if (cleanText !== '' && cleanText !== item.text) {
      onEdit(item, cleanText)
    }
    setEditing(false)
  }

  if (editing) {
    return (
      <li className="item-row editing">
        <form className="item-edit-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="text-input"
            aria-label="Edit item"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setEditing(false)
            }}
            maxLength={200}
            autoFocus
          />
          <button type="submit" className="btn btn-secondary">
            Save
          </button>
          <button
            type="button"
            className="link-btn"
            onClick={() => setEditing(false)}
          >
            Cancel
          </button>
        </form>
      </li>
    )
  }

  const nameColor = getNameColor(item.name)

  return (
    <li className={item.checked ? 'item-row checked' : 'item-row'}>
      {/* Left side: the checkbox + text, with the name tag beside it (or
          underneath it on a narrow phone). */}
      <div className="item-body">
        <label className="item-main">
          <input
            type="checkbox"
            className="item-check"
            checked={item.checked}
            onChange={() => onToggle(item)}
          />
          <span className={item.checked ? 'item-text done' : 'item-text'}>
            {item.text}
          </span>
        </label>
        {item.name && (
          <span
            className="item-name"
            style={{ background: nameColor.bg, color: nameColor.text }}
          >
            {item.name}
          </span>
        )}
      </div>
      {canEdit && (
        <button
          type="button"
          className="icon-btn"
          aria-label={'Edit ' + item.text}
          onClick={startEditing}
        >
          {/* pencil icon */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          className="icon-btn delete-btn"
          aria-label={'Delete ' + item.text}
          onClick={() => onDelete(item)}
        >
          {/* x icon */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </li>
  )
}

export default ItemRow
