import ContactsGrid from '../components/contacts/ContactsGrid'

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '48px 24px 80px',
    maxWidth: 1080,
    margin: '0 auto',
    width: '100%',
  },
  header: {
    marginBottom: 32,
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
    padding: '24px 20px',
    boxShadow: 'var(--shadow-sm)',
  },
}

export default function Contacts() {
  return (
    <main style={styles.page}>
      <header style={styles.header} className="animate-in animate-in-1">
        <h1 style={styles.title}>Contacts</h1>
        <p style={styles.desc}>Browse and manage contact records. Click a row to view details and edit.</p>
      </header>

      <div style={styles.card} className="animate-in animate-in-2">
        <ContactsGrid />
      </div>
    </main>
  )
}
