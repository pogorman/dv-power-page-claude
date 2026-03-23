import { useState } from 'react'

interface FaqItem {
  question: string
  answer: string
}

const faqs: FaqItem[] = [
  {
    question: 'How do I update my profile?',
    answer: 'Navigate to the Profile page using the top navigation bar. From there, you can edit any of your personal information fields and click "Save Changes" when you are done.',
  },
  {
    question: 'Is my personal data secure?',
    answer: 'Yes. This portal is built on Microsoft Dataverse, which provides enterprise-grade security, role-based access control, and data encryption at rest and in transit. Only you can view and edit your own information.',
  },
  {
    question: 'What information can I change?',
    answer: 'You can update your first name, last name, email address, phone number, and mailing address (street, city, state, and ZIP code).',
  },
  {
    question: 'How quickly do changes take effect?',
    answer: 'Changes are saved immediately when you click "Save Changes." Your updated information will be reflected across all connected systems.',
  },
  {
    question: 'Who do I contact for help?',
    answer: 'If you experience any issues or have questions not covered here, please reach out to our support team at support@example.com.',
  },
]

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '48px 24px 80px',
    maxWidth: 720,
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
  list: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 12,
  },
  item: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    transition: 'box-shadow 0.2s ease',
  },
  button: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    padding: '18px 22px',
    background: 'none',
    border: 'none',
    textAlign: 'left' as const,
    fontSize: '0.9375rem',
    fontWeight: 500,
    color: 'var(--color-text)',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
  },
  chevron: {
    flexShrink: 0,
    transition: 'transform 0.25s ease',
    color: 'var(--color-text-muted)',
  },
  answer: {
    padding: '0 22px 20px',
    fontSize: '0.875rem',
    lineHeight: 1.7,
    color: 'var(--color-text-muted)',
    fontWeight: 300,
  },
}

export default function Help() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <main style={styles.page}>
      <header style={styles.header} className="animate-in animate-in-1">
        <h1 style={styles.title}>Help & FAQ</h1>
        <p style={styles.desc}>Find answers to common questions about managing your profile.</p>
      </header>

      <div style={styles.list} role="list">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i
          const headingId = `faq-heading-${i}`
          const panelId = `faq-panel-${i}`
          return (
            <div
              key={i}
              style={{
                ...styles.item,
                ...(isOpen ? { boxShadow: 'var(--shadow-sm)' } : {}),
              }}
              className={`animate-in animate-in-${Math.min(i + 2, 5)}`}
              role="listitem"
            >
              <h2 style={{ margin: 0, fontSize: 'inherit' }}>
                <button
                  id={headingId}
                  style={styles.button}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                >
                  <span>{faq.question}</span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    style={{
                      ...styles.chevron,
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                    aria-hidden="true"
                  >
                    <polyline points="4 7 9 12 14 7" />
                  </svg>
                </button>
              </h2>
              <div
                id={panelId}
                role="region"
                aria-labelledby={headingId}
                style={{
                  maxHeight: isOpen ? 300 : 0,
                  overflow: 'hidden',
                  transition: 'max-height 0.3s ease',
                }}
              >
                {isOpen && <p style={styles.answer}>{faq.answer}</p>}
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}
