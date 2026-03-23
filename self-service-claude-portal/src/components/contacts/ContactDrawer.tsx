import { useState, useEffect, useCallback, useRef } from 'react'
import type { Contact, ContactUpdateInput } from '../../types/contact.ts'
import { getContact, updateContact } from '../../shared/services/contactService.ts'
import { PowerPagesApiError, isPermissionError } from '../../shared/powerPagesApi.ts'

interface ContactDrawerProps {
  contactId: string
  onClose: () => void
  onSaved: (updated: Contact) => void
}

interface FormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  street: string
  city: string
  state: string
  zip: string
}

const emptyForm: FormData = {
  firstName: '', lastName: '', email: '', phone: '',
  street: '', city: '', state: '', zip: '',
}

function getErrorMessage(err: unknown): string {
  if (err instanceof PowerPagesApiError) {
    if (err.status === 401) return 'Your session has expired. Please sign in again.'
    if (isPermissionError(err)) return 'You do not have permission to perform this action.'
    return err.message
  }
  if (err instanceof Error) return err.message
  return 'An unexpected error occurred.'
}

export default function ContactDrawer({ contactId, onClose, onSaved }: ContactDrawerProps) {
  const [contact, setContact] = useState<Contact | null>(null)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [saved, setSaved] = useState(false)
  const [visible, setVisible] = useState(false)

  const mountedRef = useRef(true)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return () => { mountedRef.current = false }
  }, [])

  // Slide in on mount
  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
  }, [])

  // Lock body scroll
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  // Escape key
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  // Focus trap — keep focus inside the panel
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const focusable = panel.querySelectorAll<HTMLElement>(
      'button, input, [tabindex]:not([tabindex="-1"])'
    )
    if (focusable.length > 0) focusable[0].focus()
  }, [isLoading])

  // Fetch contact
  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)

    getContact(contactId)
      .then(data => {
        if (cancelled || !mountedRef.current) return
        setContact(data)
        setForm({
          firstName: data.firstName, lastName: data.lastName,
          email: data.email, phone: data.phone,
          street: data.street, city: data.city,
          state: data.state, zip: data.zip,
        })
      })
      .catch(err => {
        if (cancelled || !mountedRef.current) return
        setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!cancelled && mountedRef.current) setIsLoading(false)
      })

    return () => { cancelled = true }
  }, [contactId])

  function handleChange(field: keyof FormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
    setDirty(true)
    setSaved(false)
  }

  const handleSave = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mountedRef.current) return
    setIsSaving(true)
    setError(null)

    try {
      const input: ContactUpdateInput = { ...form }
      const updated = await updateContact(contactId, input)
      if (!mountedRef.current) return
      setContact(updated)
      setForm({
        firstName: updated.firstName, lastName: updated.lastName,
        email: updated.email, phone: updated.phone,
        street: updated.street, city: updated.city,
        state: updated.state, zip: updated.zip,
      })
      setDirty(false)
      setSaved(true)
      onSaved(updated)
      setTimeout(() => { if (mountedRef.current) setSaved(false) }, 3000)
    } catch (err) {
      if (!mountedRef.current) return
      setError(getErrorMessage(err))
    } finally {
      if (mountedRef.current) setIsSaving(false)
    }
  }, [contactId, form, onSaved])

  function handleCancel() {
    if (contact) {
      setForm({
        firstName: contact.firstName, lastName: contact.lastName,
        email: contact.email, phone: contact.phone,
        street: contact.street, city: contact.city,
        state: contact.state, zip: contact.zip,
      })
    }
    setDirty(false)
    setSaved(false)
  }

  const displayName = contact
    ? [contact.firstName, contact.lastName].filter(Boolean).join(' ') || 'Contact'
    : 'Contact'

  return (
    <>
      {/* Backdrop */}
      <div
        style={{ ...s.backdrop, opacity: visible ? 1 : 0 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${displayName}`}
        style={{ ...s.panel, transform: visible ? 'translateX(0)' : 'translateX(100%)' }}
      >
        {/* Header */}
        <div style={s.header}>
          <div>
            <h2 style={s.title}>{isLoading ? 'Loading...' : displayName}</h2>
            {contact && <p style={s.subtitle}>{contact.email || 'No email'}</p>}
          </div>
          <button onClick={onClose} style={s.closeBtn} aria-label="Close drawer">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <line x1="5" y1="5" x2="15" y2="15" />
              <line x1="15" y1="5" x2="5" y2="15" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div style={s.body}>
          {error && (
            <div style={s.errorBanner} role="alert">{error}</div>
          )}

          {isLoading ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.9375rem' }}>
              Loading contact details...
            </div>
          ) : (
            <form onSubmit={handleSave} id="drawer-form" style={s.form}>
              {/* Personal */}
              <fieldset style={s.fieldset}>
                <legend style={s.legend}>Personal Information</legend>
                <div style={s.grid}>
                  <Field label="First Name" value={form.firstName} onChange={v => handleChange('firstName', v)} required disabled={isSaving} />
                  <Field label="Last Name" value={form.lastName} onChange={v => handleChange('lastName', v)} required disabled={isSaving} />
                  <Field label="Email Address" value={form.email} onChange={v => handleChange('email', v)} type="email" required disabled={isSaving} />
                  <Field label="Phone Number" value={form.phone} onChange={v => handleChange('phone', v)} type="tel" disabled={isSaving} />
                </div>
              </fieldset>

              {/* Address */}
              <fieldset style={s.fieldset}>
                <legend style={s.legend}>Address</legend>
                <div style={s.grid}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Street Address" value={form.street} onChange={v => handleChange('street', v)} disabled={isSaving} />
                  </div>
                  <Field label="City" value={form.city} onChange={v => handleChange('city', v)} disabled={isSaving} />
                  <Field label="State" value={form.state} onChange={v => handleChange('state', v)} disabled={isSaving} />
                  <Field label="ZIP Code" value={form.zip} onChange={v => handleChange('zip', v)} disabled={isSaving} />
                </div>
              </fieldset>
            </form>
          )}
        </div>

        {/* Footer */}
        {!isLoading && (
          <div style={s.footer}>
            {saved && (
              <span style={s.savedMsg} role="status">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="8" fill="var(--color-success)" opacity="0.12" />
                  <path d="M5 8l2 2 4-4" stroke="var(--color-success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Saved
              </span>
            )}
            <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
              <button type="button" onClick={handleCancel} style={s.cancelBtn} disabled={isSaving || !dirty}>
                Cancel
              </button>
              <button
                type="submit"
                form="drawer-form"
                style={{ ...s.saveBtn, opacity: isSaving ? 0.7 : 1, cursor: isSaving ? 'not-allowed' : 'pointer' }}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function Field({ label, value, onChange, type = 'text', required = false, disabled = false }: {
  label: string; value: string; onChange: (v: string) => void
  type?: string; required?: boolean; disabled?: boolean
}) {
  const id = `drawer-${label.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <div style={s.field}>
      <label htmlFor={id} style={s.label}>
        {label}
        {required && <span style={{ color: 'var(--color-primary)', marginLeft: 3 }} aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        aria-required={required}
        disabled={disabled}
        style={{ ...s.input, opacity: disabled ? 0.6 : 1 }}
        onFocus={e => {
          e.currentTarget.style.borderColor = 'var(--color-border-focus)'
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(13, 110, 110, 0.1)'
        }}
        onBlur={e => {
          e.currentTarget.style.borderColor = 'var(--color-border)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      />
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.25)',
    zIndex: 200,
    transition: 'opacity 0.25s ease',
  },
  panel: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: 'min(480px, 90vw)',
    background: 'var(--color-surface)',
    boxShadow: '-8px 0 24px rgba(0, 0, 0, 0.1)',
    zIndex: 201,
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.25s ease',
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: '24px 24px 16px',
    borderBottom: '1px solid var(--color-border)',
    flexShrink: 0,
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 600,
    letterSpacing: '-0.01em',
    margin: 0,
  },
  subtitle: {
    fontSize: '0.8125rem',
    color: 'var(--color-text-muted)',
    margin: '4px 0 0',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    padding: 6,
    cursor: 'pointer',
    color: 'var(--color-text-muted)',
    borderRadius: 'var(--radius-sm)',
    transition: 'color 0.15s ease, background 0.15s ease',
    marginTop: -2,
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 28,
  },
  fieldset: {
    border: 'none',
    padding: 0,
  },
  legend: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontWeight: 400,
    letterSpacing: '0.05em',
    textTransform: 'uppercase' as const,
    color: 'var(--color-text-muted)',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottom: '1px solid var(--color-border)',
    width: '100%',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 16,
  },
  field: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 5,
  },
  label: {
    fontSize: '0.8125rem',
    fontWeight: 500,
    color: 'var(--color-text)',
  },
  input: {
    padding: '9px 12px',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.875rem',
    color: 'var(--color-text)',
    background: 'var(--color-surface)',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    outline: 'none',
    width: '100%',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '16px 24px',
    borderTop: '1px solid var(--color-border)',
    background: 'var(--color-bg)',
    flexShrink: 0,
  },
  savedMsg: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: '0.8125rem',
    color: 'var(--color-success)',
    fontWeight: 500,
  },
  cancelBtn: {
    padding: '8px 20px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface)',
    color: 'var(--color-text-muted)',
    fontWeight: 500,
    fontSize: '0.8125rem',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
  },
  saveBtn: {
    padding: '8px 20px',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    background: 'var(--color-primary)',
    color: '#FFFFFF',
    fontWeight: 500,
    fontSize: '0.8125rem',
    transition: 'background 0.15s ease',
  },
  errorBanner: {
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(220, 53, 69, 0.08)',
    border: '1px solid rgba(220, 53, 69, 0.25)',
    color: '#dc3545',
    fontSize: '0.875rem',
    lineHeight: 1.5,
    marginBottom: 16,
  },
}
