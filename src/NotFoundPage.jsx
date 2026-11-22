import { Link } from 'react-router-dom'
import SiteHeader from './components/SiteHeader'
import StatusIcon from './components/StatusIcon'

// Shown for a web address that doesn't match any screen, and for a list
// link that doesn't lead to a list.
function NotFoundPage({
  title = 'Page not found',
  message = "That address doesn't lead anywhere.",
}) {
  return (
    <div className="shell">
      <SiteHeader />
      <main className="status-main">
        <div className="status-card">
          <StatusIcon kind="search" />
          <h1>{title}</h1>
          <p className="status-text">{message}</p>
          <Link className="btn" to="/">
            Create a new list
          </Link>
        </div>
      </main>
    </div>
  )
}

export default NotFoundPage
