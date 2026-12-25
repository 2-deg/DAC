import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SHOW_AUTH_NAV } from '../config/auth'

const FOOTER_ARROW = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M5 19 19 5M8 5h11v11" />
  </svg>
)

/** Site footer with an auth-aware link: Sign in when logged out, Admin when
 *  logged in as an admin. Waits for the initial session check to avoid flicker. */
export function SiteFooter() {
  const { session, isAdmin, loading: authLoading } = useAuth()

  return (
    <footer className="field-footer">
      <span>DAU / DATA ANALYTICS UNIVERSE</span>
      <span className="field-footer-links">
        {SHOW_AUTH_NAV && !authLoading && (
          session ? (
            isAdmin && (
              <Link to="/admin">Admin {FOOTER_ARROW}</Link>
            )
          ) : (
            <Link to="/login">Sign in {FOOTER_ARROW}</Link>
          )
        )}
        <Link to="/reference">Sources &amp; datasets {FOOTER_ARROW}</Link>
      </span>
    </footer>
  )
}

export default SiteFooter
