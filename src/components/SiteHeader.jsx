import { Link } from 'react-router-dom'
import Logo from './Logo'

// The strip at the top of every screen: the logo (a link back to the home
// page) on the left, and a short reassurance on the right.

function SiteHeader() {
  return (
    <header className="site-header">
      <nav className="top-nav" aria-label="Main">
        <Link className="home-link" to="/">
          <Logo />
        </Link>
      </nav>
      <p className="site-header-note">
        {/* tiny padlock-open icon (decorative) */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="11" width="16" height="10" rx="2.5" />
          <path d="M8 11V7.5a4 4 0 0 1 7.6-1.7" />
        </svg>
        No login needed
      </p>
    </header>
  )
}

export default SiteHeader
