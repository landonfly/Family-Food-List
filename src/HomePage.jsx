import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from './supabaseClient'
import { getDeviceToken } from './deviceToken'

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
  // navigate() lets us send the user to a different URL in code.
  const navigate = useNavigate()

  // Runs when the "Create list" button is clicked.
  async function handleCreate() {
    // Ignore empty or whitespace-only titles.
    if (title.trim() === '') {
      return
    }

    // Insert a new list and ask Supabase to return the new row.
    // .select().single() gives us back that one row, including its new id.
    // Save this device's token as the list's creator, so the creator can
    // later delete any item on this list.
    const { data, error } = await supabase
      .from('lists')
      .insert({ title: title, creator_token: getDeviceToken() })
      .select()
      .single()

    if (error) {
      console.error('Could not create list:', error)
      return
    }

    // Go to the new list's page, using the id Supabase generated.
    navigate('/list/' + data.id)
  }

  return (
    <main>
      <h1>📋 GrubList</h1>
      <p className="tagline">
        Create a list, share the link, and let anyone add to it — no login.
      </p>

      <div className="add-row">
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Name your list…"
        />
        <button type="button" onClick={handleCreate}>
          Create list
        </button>
      </div>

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
    </main>
  )
}

export default HomePage
