import { useState, useEffect } from 'react'
import { useContact } from '../shared/hooks/useContact.ts'
import type { ContactUpdateInput } from '../types/contact.ts'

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
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  zip: '',
}

export default function ProfileForm() {
  const { contact, isLoading, isSaving, error, save } = useContact()

  const [form, setForm] = useState<FormData>(emptyForm)
  const [saved, setSaved] = useState(false)
  const [dirty, setDirty] = useState(false)

  // Populate form when contact data arrives
  useEffect(() => {
    if (contact) {
      setForm({
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
        phone: contact.phone,
        street: contact.street,
        city: contact.city,
        state: contact.state,
        zip: contact.zip,
      })
      setDirty(false)
    }
  }, [contact])

  function handleChange(field: keyof FormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
    setSaved(false)
    setDirty(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()

    const input: ContactUpdateInput = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      street: form.street,
      city: form.city,
      state: form.state,
      zip: form.zip,
    }

    const success = await save(input)
    if (success) {
      setSaved(true)
      setDirty(false)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  function handleCancel() {
    if (contact) {
      setForm({
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
        phone: contact.phone,
        street: contact.street,
        city: contact.city,
        state: contact.state,
        zip: contact.zip,
      })
    }
    setSaved(false)
    setDirty(false)
  }

  // Loading state
  if (isLoading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
        <p style={{ fontSize: '0.9375rem' }}>Loading your profile...</p>
      </div>
    )
  }

  // Error state (no contact data at all)
  if (error && !contact) {
    return (
      <div style={{ padding: 40 }}>
        <div style={formStyles.errorBanner} role="alert">
          <strong>Unable to load profile</strong>
          <p style={{ margin: '4px 0 0', fontSize: '0.8125rem' }}>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSave} style={formStyles.form}>
      {/* Inline error banner for save failures */}
      {error && (
        <div style={formStyles.errorBanner} role="alert">
          {error}
        </div>
      )}

      {/* Personal Information */}
      <fieldset style={formStyles.fieldset}>
        <legend style={formStyles.legend}>Personal Information</legend>
        <div style={formStyles.grid}>
          <Field label="First Name" value={form.firstName} onChange={v => handleChange('firstName', v)} required disabled={isSaving} />
          <Field label="Last Name" value={form.lastName} onChange={v => handleChange('lastName', v)} required disabled={isSaving} />
          <Field label="Email Address" value={form.email} onChange={v => handleChange('email', v)} type="email" required disabled={isSaving} />
          <Field label="Phone Number" value={form.phone} onChange={v => handleChange('phone', v)} type="tel" disabled={isSaving} />
        </div>
      </fieldset>

      {/* Address */}
      <fieldset style={formStyles.fieldset}>
        <legend style={formStyles.legend}>Address</legend>
        <div style={formStyles.grid}>
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Street Address" value={form.street} onChange={v => handleChange('street', v)} disabled={isSaving} />
          </div>
          <Field label="City" value={form.city} onChange={v => handleChange('city', v)} disabled={isSaving} />
          <Field label="State" value={form.state} onChange={v => handleChange('state', v)} disabled={isSaving} />
          <Field label="ZIP Code" value={form.zip} onChange={v => handleChange('zip', v)} disabled={isSaving} />
        </div>
      </fieldset>

      {/* Actions */}
      <div style={formStyles.actions}>
        {saved && (
          <span style={formStyles.savedMsg} role="status">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="8" fill="var(--color-success)" opacity="0.12" />
              <path d="M5 8l2 2 4-4" stroke="var(--color-success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Changes saved successfully
          </span>
        )}
        <div style={{ display: 'flex', gap: 12, marginLeft: 'auto' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={formStyles.cancelBtn}
            disabled={isSaving || !dirty}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              ...formStyles.saveBtn,
              opacity: isSaving ? 0.7 : 1,
              cursor: isSaving ? 'not-allowed' : 'pointer',
            }}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </form>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  disabled = false,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
  disabled?: boolean
}) {
  const id = label.toLowerCase().replace(/\s+/g, '-')
  return (
    <div style={formStyles.field}>
      <label htmlFor={id} style={formStyles.label}>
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
        style={{
          ...formStyles.input,
          opacity: disabled ? 0.6 : 1,
        }}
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

const formStyles: Record<string, React.CSSProperties> = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 32,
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
    marginBottom: 20,
    paddingBottom: 10,
    borderBottom: '1px solid var(--color-border)',
    width: '100%',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 20,
  },
  field: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 6,
  },
  label: {
    fontSize: '0.8125rem',
    fontWeight: 500,
    color: 'var(--color-text)',
  },
  input: {
    padding: '10px 14px',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9375rem',
    color: 'var(--color-text)',
    background: 'var(--color-surface)',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    outline: 'none',
    width: '100%',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap' as const,
    paddingTop: 8,
  },
  savedMsg: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: '0.875rem',
    color: 'var(--color-success)',
    fontWeight: 500,
  },
  cancelBtn: {
    padding: '10px 24px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface)',
    color: 'var(--color-text-muted)',
    fontWeight: 500,
    fontSize: '0.875rem',
    transition: 'background 0.2s ease, color 0.2s ease',
  },
  saveBtn: {
    padding: '10px 24px',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    background: 'var(--color-primary)',
    color: '#FFFFFF',
    fontWeight: 500,
    fontSize: '0.875rem',
    transition: 'background 0.2s ease',
  },
  errorBanner: {
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(220, 53, 69, 0.08)',
    border: '1px solid rgba(220, 53, 69, 0.25)',
    color: '#dc3545',
    fontSize: '0.875rem',
    lineHeight: 1.5,
  },
}
