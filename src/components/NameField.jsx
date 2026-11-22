import { useState } from 'react'
import { getNameColor } from '../nameColors'

// Shows who you're adding items as, and lets you set or change that name.
//
// - No name yet: shows a small form asking for one (optional).
// - Name saved: shows "Adding as Sam" with a Change button.

function NameField({ name, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(name)

  function handleSubmit(event) {
    event.preventDefault()
    onSave(draft.trim())
    setEditing(false)
  }

  if (name && !editing) {
    // Show the name in the same colored tag it gets on the list's items.
    const nameColor = getNameColor(name)
    return (
      <p className="name-display">
        Adding as{' '}
        <strong
          className="item-name"
          style={{ background: nameColor.bg, color: nameColor.text }}
        >
          {name}
        </strong>
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setDraft(name)
            setEditing(true)
          }}
        >
          Change
        </button>
      </p>
    )
  }

  return (
    <form className="name-form" onSubmit={handleSubmit}>
      <label htmlFor="name-input">
        Your name <span className="hint">— so others see who added what</span>
      </label>
      <div className="name-form-row">
        <input
          id="name-input"
          type="text"
          className="text-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="e.g. Sam"
          maxLength={30}
          autoComplete="given-name"
          autoFocus={editing}
        />
        <button type="submit" className="btn btn-secondary">
          Save
        </button>
        {editing && (
          <button
            type="button"
            className="link-btn"
            onClick={() => setEditing(false)}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default NameField
