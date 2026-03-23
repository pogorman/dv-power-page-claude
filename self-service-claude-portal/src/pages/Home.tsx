import { Link } from 'react-router-dom'

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  hero: {
    position: 'relative',
    padding: '80px 24px 96px',
    background: 'linear-gradient(160deg, #FAFBFC 0%, #F0FDFA 40%, #F0F9FF 100%)',
    overflow: 'hidden',
  },
  heroInner: {
    maxWidth: 1080,
    margin: '0 auto',
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: 24,
  },
  heroTag: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontWeight: 400,
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
    color: 'var(--color-primary)',
    background: 'var(--color-primary-light)',
    padding: '6px 16px',
    borderRadius: 100,
  },
  heroTitle: {
    fontSize: '3rem',
    fontWeight: 600,
    lineHeight: 1.15,
    letterSpacing: '-0.03em',
    color: 'var(--color-text)',
    maxWidth: 600,
  },
  heroDesc: {
    fontSize: '1.125rem',
    fontWeight: 300,
    lineHeight: 1.7,
    color: 'var(--color-text-muted)',
    maxWidth: 520,
  },
  heroCta: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    padding: '14px 32px',
    background: 'var(--color-primary)',
    color: '#FFFFFF',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9375rem',
    fontWeight: 500,
    textDecoration: 'none',
    transition: 'background 0.2s ease, transform 0.15s ease',
    boxShadow: '0 2px 8px rgba(13, 110, 110, 0.2)',
  },
  heroGradient: {
    position: 'absolute',
    top: -200,
    right: -200,
    width: 600,
    height: 600,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(13, 110, 110, 0.04) 0%, transparent 70%)',
    pointerEvents: 'none',
  },

  features: {
    padding: '80px 24px',
    background: 'var(--color-surface)',
  },
  featuresInner: {
    maxWidth: 1080,
    margin: '0 auto',
  },
  featuresTitle: {
    textAlign: 'center',
    marginBottom: 12,
    fontSize: '1.75rem',
    fontWeight: 600,
    letterSpacing: '-0.01em',
  },
  featuresDesc: {
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '1rem',
    fontWeight: 300,
    marginBottom: 48,
    maxWidth: 480,
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 24,
  },
  card: {
    background: 'var(--color-bg)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: '28px 24px',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-primary-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    color: 'var(--color-primary)',
  },
  cardTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    marginBottom: 8,
    color: 'var(--color-text)',
  },
  cardDesc: {
    fontSize: '0.875rem',
    lineHeight: 1.65,
    color: 'var(--color-text-muted)',
    fontWeight: 300,
  },
}

const features = [
  {
    title: 'Update Your Profile',
    desc: 'Edit your name, email, phone number, and mailing address anytime through a simple, intuitive form.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    title: 'Secure & Private',
    desc: 'Your personal information is protected with enterprise-grade security built on Microsoft Dataverse.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    title: 'Always Available',
    desc: 'Access your profile 24/7 from any device. No phone calls, no emails, no waiting.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
]

export default function Home() {
  return (
    <main style={styles.page}>
      {/* Hero */}
      <section style={styles.hero} aria-labelledby="hero-heading">
        <div style={styles.heroGradient} aria-hidden="true" />
        <div style={styles.heroInner}>
          <span className="animate-in animate-in-1" style={styles.heroTag}>Self-Service Portal</span>
          <h1 id="hero-heading" className="animate-in animate-in-2" style={styles.heroTitle}>
            Manage Your Contact Information
          </h1>
          <p className="animate-in animate-in-3" style={styles.heroDesc}>
            Keep your personal details up to date. Update your name, address, phone,
            and email in one secure place.
          </p>
          <Link
            to="/profile"
            className="animate-in animate-in-4"
            style={styles.heroCta}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'var(--color-primary-hover)'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'var(--color-primary)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            Go to My Profile
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section style={styles.features} aria-labelledby="features-heading">
        <div style={styles.featuresInner}>
          <h2 id="features-heading" className="animate-in animate-in-1" style={styles.featuresTitle as React.CSSProperties}>
            Why Use This Portal
          </h2>
          <p className="animate-in animate-in-2" style={styles.featuresDesc as React.CSSProperties}>
            A faster, simpler way to keep your records accurate.
          </p>
          <div style={styles.grid}>
            {features.map((f, i) => (
              <article
                key={f.title}
                className={`animate-in animate-in-${i + 3}`}
                style={styles.card}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={styles.cardIcon}>{f.icon}</div>
                <h3 style={styles.cardTitle}>{f.title}</h3>
                <p style={styles.cardDesc}>{f.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
