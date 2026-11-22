// A toast is a short message that pops up at the bottom of the screen and
// goes away on its own. We use it for errors ("Couldn't add that item") and
// confirmations ("Deleted — Undo").
//
// Usage:
//   const { toast, showToast, dismissToast } = useToast()   (see useToast.js)
//   showToast({ type: 'error', message: 'Something went wrong' })
//   <Toast toast={toast} onDismiss={dismissToast} />

export function Toast({ toast, onDismiss }) {
  return (
    // The wrapper is always on the page so screen readers announce new
    // messages as they appear.
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className={'toast toast-' + (toast.type || 'info')}>
          {/* A small icon so errors differ by shape, not only by color.
              Decorative — the message itself is what gets read out. */}
          <svg
            className="toast-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {toast.type === 'error' ? (
              <>
                {/* warning triangle */}
                <path d="M12 3.5L2.5 20h19L12 3.5z" />
                <path d="M12 10v4.5M12 17.4v.1" />
              </>
            ) : (
              <>
                {/* check mark in a circle */}
                <circle cx="12" cy="12" r="9" />
                <path d="M8 12.3l2.7 2.7L16 9.5" />
              </>
            )}
          </svg>
          <span className="toast-message">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.action.onClick()
                onDismiss()
              }}
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss message"
            onClick={onDismiss}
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
        </div>
      )}
    </div>
  )
}
