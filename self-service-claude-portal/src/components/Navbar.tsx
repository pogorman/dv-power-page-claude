import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'rgba(255, 255, 255, 0.92)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--color-border)',
    padding: '0 24px',
  },
  inner: {
    maxWidth: 1080,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
  },
  brand: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
    fontSize: '1.125rem',
    color: 'var(--color-text)',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '0.875rem',
    fontFamily: 'var(--font-mono)',
    fontWeight: 400,
  },
  links: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  link: {
    fontFamily: 'var(--font-body)',
    fontWeight: 400,
    fontSize: '0.875rem',
    color: 'var(--color-text-muted)',
    textDecoration: 'none',
    padding: '6px 14px',
    borderRadius: 'var(--radius-sm)',
    transition: 'color 0.2s ease, background 0.2s ease',
  },
  linkActive: {
    color: 'var(--color-primary)',
    background: 'var(--color-primary-light)',
    fontWeight: 500,
  },
  mobileBtn: {
    display: 'none',
    background: 'none',
    border: 'none',
    padding: 8,
    cursor: 'pointer',
    color: 'var(--color-text)',
  },
  divider: {
    width: 1,
    height: 24,
    background: 'var(--color-border)',
    margin: '0 4px',
  },
  authArea: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: '50%',
    background: 'var(--color-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '0.6875rem',
    fontWeight: 600,
    fontFamily: 'var(--font-mono)',
    flexShrink: 0,
  },
  userName: {
    fontSize: '0.8125rem',
    fontWeight: 500,
    color: 'var(--color-text)',
    maxWidth: 120,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  signOutBtn: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    background: 'none',
    border: 'none',
    padding: '4px 8px',
    cursor: 'pointer',
    borderRadius: 'var(--radius-sm)',
    transition: 'color 0.15s ease',
  },
  signInBtn: {
    fontSize: '0.8125rem',
    fontWeight: 500,
    color: 'var(--color-primary)',
    background: 'var(--color-primary-light)',
    border: 'none',
    padding: '7px 16px',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
  },
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, isLoading, displayName, initials, login, logout } = useAuth()

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/contacts', label: 'Contacts' },
    { to: '/profile', label: 'Profile' },
    { to: '/help', label: 'Help' },
  ]

  return (
    <nav style={styles.nav} aria-label="Main navigation">
      <div style={styles.inner}>
        <NavLink to="/" style={styles.brand} aria-label="Self-Service Claude Portal home">
          <span style={styles.brandIcon} aria-hidden="true">SS</span>
          <span>Self-Service Portal</span>
        </NavLink>

        <button
          className="mobile-nav-btn"
          style={styles.mobileBtn}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="nav-links"
          aria-label="Toggle navigation menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {mobileOpen ? (
              <>
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="6" y1="18" x2="18" y2="6" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
        </button>

        <div id="nav-links" className={`nav-links ${mobileOpen ? 'open' : ''}`} style={styles.links}>
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              style={({ isActive }) => ({
                ...styles.link,
                ...(isActive ? styles.linkActive : {}),
              })}
            >
              {label}
            </NavLink>
          ))}

          {/* Auth divider + button */}
          <div style={styles.divider} className="hide-mobile-divider" aria-hidden="true" />

          {isLoading ? null : isAuthenticated ? (
            <div style={styles.authArea}>
              <span style={styles.avatar} aria-hidden="true">{initials}</span>
              <span style={styles.userName}>{displayName}</span>
              <button
                onClick={() => logout()}
                style={styles.signOutBtn}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)' }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              onClick={() => login()}
              style={styles.signInBtn}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(13, 110, 110, 0.14)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-primary-light)' }}
            >
              Sign in
            </button>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .mobile-nav-btn { display: block !important; }
          .nav-links {
            display: none !important;
            position: absolute;
            top: 64px;
            left: 0;
            right: 0;
            background: rgba(255,255,255,0.98);
            backdrop-filter: blur(12px);
            flex-direction: column;
            padding: 12px 24px 20px;
            border-bottom: 1px solid var(--color-border);
            box-shadow: var(--shadow-md);
          }
          .nav-links.open { display: flex !important; }
          .hide-mobile-divider { display: none !important; }
        }
      `}</style>
    </nav>
  )
}
