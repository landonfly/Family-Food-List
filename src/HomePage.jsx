import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from './data/api'
import { getDeviceId } from './deviceToken'
import { loadRecentLists, rememberList, forgetList } from './storage'
import { APP_NAME, APP_TAGLINE } from './appConfig'
import { Toast } from './components/Toast'
import { useToast } from './useToast'
import SiteHeader from './components/SiteHeader'
import ListPreview from './components/ListPreview'

// A few example prompts spanning different uses, so people see the app works for
// anything — not just food. Tapping one fills the title box. Edit these freely.
const EXAMPLE_PROMPTS = [
  'What do you want from Costco?',
  'What should we bring to the BBQ?',
  'Gift ideas for Mom',
  'Packing list for the trip',
  'Snacks for movie night',
]

function HomePage() {
  // The title typed into the input box.
  const [title, setTitle] = useState('')
  // True while the new list is being saved (disables the button).
  const [creating, setCreating] = useState(false)
  // Lists this device has created or opened before.
  const [recentLists, setRecentLists] = useState(loadRecentLists)
  // navigate() lets us send the user to a different URL in code.
  const navigate = useNavigate()
  const { toast, showToast, dismissToast } = useToast()

  useEffect(() => {
    document.title = APP_NAME + ' — shared lists anyone can add to'
  }, [])

  // Runs when the form is submitted (button click OR pressing Enter).
  async function handleCreate(event) {
    event.preventDefault()

    // Ignore empty or whitespace-only titles, and double submits.
    const cleanTitle = title.trim()
    if (cleanTitle === '' || creating) {
      return
    }

    setCreating(true)
    try {
      // Save this device's public ID as the list's creator, so the creator
      // can later delete any item on this list.
      const list = await api.createList(cleanTitle, await getDeviceId())
      // Remember it on this device so it shows up under "Your lists".
      rememberList({ id: list.id, title: list.title, isCreator: true })
      // Go to the new list's page, using the id the database generated.
      navigate('/list/' + list.id)
    } catch (error) {
      console.error('Could not create list:', error)
      showToast({
        type: 'error',
        message:
          "Couldn't create the list. Check your connection and try again.",
      })
      setCreating(false)
    }
  }

  return (
    <div className="shell">
      <SiteHeader />
      <main className="home">
        {/* ----- Left side: headline and the "create a list" form ----- */}
        <section className="hero">
          <p className="eyebrow">The group-chat shopping list</p>
          <h1>
            One list. <em>Everyone</em> adds to it.
          </h1>
          <p className="tagline">{APP_TAGLINE}</p>

          <form className="composer composer-lg" onSubmit={handleCreate}>
            <label className="visually-hidden" htmlFor="list-title">
              List name
            </label>
            <input
              id="list-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Name your list…"
              maxLength={80}
              autoFocus
            />
            <button
              type="submit"
              className="btn"
              disabled={creating || title.trim() === ''}
            >
              {creating ? 'Creating…' : 'Create list'}
            </button>
          </form>

          <p className="examples-label">Need an idea? Tap one:</p>
          <div className="examples">
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                type="button"
                className="chip"
                key={example}
                onClick={() => setTitle(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </section>

        {/* ----- Right side: your saved lists, or (the first time) a
            picture of what a list looks like ----- */}
        <div className="home-side">
          {recentLists.length === 0 && <ListPreview />}
          {recentLists.length > 0 && (
            <section className="recent" aria-labelledby="recent-heading">
              <h2 id="recent-heading">Your lists</h2>
              <ul className="recent-lists">
                {recentLists.map((list) => (
                  <li key={list.id} className="recent-row">
                    <Link className="recent-link" to={'/list/' + list.id}>
                      <span className="recent-title">{list.title}</span>
                      <span className="recent-meta">
                        {list.isCreator ? 'Created by you' : 'Shared with you'}
                      </span>
                    </Link>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={'Remove ' + list.title + ' from your lists'}
                      title="Remove from this device"
                      onClick={() => setRecentLists(forgetList(list.id))}
                    >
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
                  </li>
                ))}
              </ul>
              <p className="recent-note">
                Saved on this device only. Removing one here doesn't delete the
                list.
              </p>
            </section>
          )}
        </div>

        {/* ----- How it works, in three steps ----- */}
        <section className="steps" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="visually-hidden">
            How it works
          </h2>
          <ol>
            <li>
              <span className="step-number" aria-hidden="true">
                1
              </span>
              <div>
                <h3>Name it</h3>
                <p>Ask a question like “What do you want from Costco?”</p>
              </div>
            </li>
            <li>
              <span className="step-number" aria-hidden="true">
                2
              </span>
              <div>
                <h3>Share the link</h3>
                <p>Text it to the family, the group chat, the whole team.</p>
              </div>
            </li>
            <li>
              <span className="step-number" aria-hidden="true">
                3
              </span>
              <div>
                <h3>Everyone adds</h3>
                <p>No app, no account. You get one tidy list to shop from.</p>
              </div>
            </li>
          </ol>
        </section>

        <Toast toast={toast} onDismiss={dismissToast} />
      </main>
    </div>
  )
}

export default HomePage
