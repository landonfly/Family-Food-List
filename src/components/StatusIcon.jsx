// The round picture at the top of the "empty", "not found", and "couldn't
// load" screens. Pick one with the `kind` prop. They are decorative, so
// they're hidden from screen readers — the heading below says what happened.

function StatusIcon({ kind }) {
  return (
    <div className={'status-icon status-icon-' + kind} aria-hidden="true">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === 'search' && (
          <>
            {/* magnifying glass with a question mark */}
            <circle cx="21" cy="21" r="12" />
            <path d="M30 30l9 9" />
            <path d="M17.8 18.2a3.4 3.4 0 1 1 4.6 3.2c-.9.4-1.4 1-1.4 2" />
            <path d="M21 27.2v.1" />
          </>
        )}
        {kind === 'offline' && (
          <>
            {/* wifi waves with a slash through them */}
            <path d="M8 19a23 23 0 0 1 32 0" />
            <path d="M14 26a14.5 14.5 0 0 1 20 0" />
            <path d="M20 33a6 6 0 0 1 8 0" />
            <path d="M24 39v.1" />
            <path d="M9 7l30 34" />
          </>
        )}
        {kind === 'empty' && (
          <>
            {/* a sheet of paper with a plus sign */}
            <rect x="10" y="6" width="28" height="36" rx="5" />
            <path d="M17 16h14" />
            <path d="M17 23h8" />
            <path d="M24 30v8M20 34h8" />
          </>
        )}
      </svg>
    </div>
  )
}

export default StatusIcon
