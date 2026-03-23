import { useAuth } from '../hooks/useAuth'

interface SignInPromptProps {
  message?: string
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 'calc(100vh - 200px)',
    padding: '48px 24px',
  },
  card: {
    maxWidth: 440,
    width: '100%',
    textAlign: 'center',
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: '56px 40px',
    boxShadow: 'var(--shadow-md)',
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    background: 'var(--color-primary-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
    color: 'var(--color-primary)',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 600,
    letterSpacing: '-0.01em',
    marginBottom: 12,
  },
  desc: {
    fontSize: '0.9375rem',
    color: 'var(--color-text-muted)',
    fontWeight: 300,
    lineHeight: 1.7,
    marginBottom: 32,
  },
  btn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 28px',
    background: 'var(--color-primary)',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9375rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background 0.2s ease, transform 0.15s ease',
    boxShadow: '0 2px 8px rgba(13, 110, 110, 0.2)',
  },
  hint: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    marginTop: 20,
    fontWeight: 300,
  },
}

export default function SignInPrompt({ message }: SignInPromptProps) {
  const { login } = useAuth()

  return (
    <main style={styles.page}>
      <div style={styles.card} className="animate-in animate-in-1">
        <div style={styles.icon}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h1 style={styles.title}>Sign In Required</h1>
        <p style={styles.desc}>
          {message || 'Sign in with your Microsoft account to access this page.'}
        </p>
        <button
          onClick={() => login()}
          style={styles.btn}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'var(--color-primary-hover)'
            e.currentTarget.style.transform = 'translateY(-1px)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'var(--color-primary)'
            e.currentTarget.style.transform = 'translateY(0)'
          }}
        >
          <svg width="18" height="18" viewBox="0 0 21 21" fill="none" aria-hidden="true">
            <rect width="10" height="10" fill="#f25022" />
            <rect x="11" width="10" height="10" fill="#7fba00" />
            <rect y="11" width="10" height="10" fill="#00a4ef" />
            <rect x="11" y="11" width="10" height="10" fill="#ffb900" />
          </svg>
          Sign in with Microsoft
        </button>
        <p style={styles.hint}>
          Your information is protected with enterprise-grade security.
        </p>
      </div>
    </main>
  )
}
