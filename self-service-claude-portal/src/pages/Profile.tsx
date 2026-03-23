import ProfileForm from '../components/ProfileForm'

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '48px 24px 80px',
    maxWidth: 780,
    margin: '0 auto',
    width: '100%',
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: 600,
    letterSpacing: '-0.01em',
    marginBottom: 8,
  },
  desc: {
    fontSize: '0.9375rem',
    color: 'var(--color-text-muted)',
    fontWeight: 300,
    lineHeight: 1.6,
  },
  card: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: '36px 32px',
    boxShadow: 'var(--shadow-sm)',
  },
}

export default function Profile() {
  return (
    <main style={styles.page}>
      <header style={styles.header} className="animate-in animate-in-1">
        <h1 style={styles.title}>My Profile</h1>
        <p style={styles.desc}>Review and update your personal information below. Changes take effect immediately.</p>
      </header>

      <div style={styles.card} className="animate-in animate-in-2">
        <ProfileForm />
      </div>
    </main>
  )
}
