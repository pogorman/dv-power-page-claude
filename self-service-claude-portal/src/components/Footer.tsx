const styles: Record<string, React.CSSProperties> = {
  footer: {
    borderTop: '1px solid var(--color-border)',
    padding: '32px 24px',
    marginTop: 'auto',
    background: 'var(--color-surface)',
  },
  inner: {
    maxWidth: 1080,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
  },
  copy: {
    fontSize: '0.8125rem',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-mono)',
  },
  link: {
    fontSize: '0.8125rem',
    color: 'var(--color-primary)',
    textDecoration: 'none',
  },
}

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.inner}>
        <span style={styles.copy}>
          Self-Service Claude Portal
        </span>
        <a href="mailto:support@example.com" style={styles.link}>
          Contact Support
        </a>
      </div>
    </footer>
  )
}
