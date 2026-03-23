import { useState, useRef } from 'react'
import type { Contact } from '../../types/contact.ts'
import { useContacts } from '../../shared/hooks/useContacts.ts'
import ContactDrawer from './ContactDrawer.tsx'

interface ColumnDef {
  key: string
  header: string
  width: string
  render: (c: Contact) => string
  sortField?: string
}

const columns: ColumnDef[] = [
  {
    key: 'name',
    header: 'Name',
    width: '28%',
    render: (c) => [c.lastName, c.firstName].filter(Boolean).join(', ') || '\u2014',
    sortField: 'lastname',
  },
  {
    key: 'email',
    header: 'Email',
    width: '30%',
    render: (c) => c.email || '\u2014',
    sortField: 'emailaddress1',
  },
  {
    key: 'phone',
    header: 'Phone',
    width: '18%',
    render: (c) => c.phone || '\u2014',
  },
  {
    key: 'location',
    header: 'City / State',
    width: '24%',
    render: (c) => [c.city, c.state].filter(Boolean).join(', ') || '\u2014',
    sortField: 'address1_city',
  },
]

type SortDir = 'asc' | 'desc'

export default function ContactsGrid() {
  const {
    contacts,
    totalCount,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    setOrderBy,
    page,
    pageSize,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    updateContactInList,
  } = useContacts()

  const [sortCol, setSortCol] = useState('lastname')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  function handleSort(field: string | undefined) {
    if (!field) return
    let newDir: SortDir = 'asc'
    if (sortCol === field) {
      newDir = sortDir === 'asc' ? 'desc' : 'asc'
    }
    setSortCol(field)
    setSortDir(newDir)
    setOrderBy(`${field} ${newDir}`)
  }

  function handleSaved(updated: Contact) {
    updateContactInList(updated)
  }

  const rangeStart = page * pageSize + 1
  const rangeEnd = page * pageSize + contacts.length

  return (
    <div style={s.wrapper}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <svg style={s.searchIcon} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" />
            <line x1="11" y1="11" x2="14" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={s.searchInput}
            aria-label="Search contacts"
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
        {totalCount !== undefined && (
          <span style={s.countBadge}>{totalCount} contact{totalCount !== 1 ? 's' : ''}</span>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div style={s.errorBanner} role="alert">
          {error}
        </div>
      )}

      {/* Table */}
      <div style={s.tableWrap} role="region" aria-label="Contacts table">
        <table style={s.table}>
          <thead>
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  style={{
                    ...s.th,
                    width: col.width,
                    cursor: col.sortField ? 'pointer' : 'default',
                    color: sortCol === col.sortField ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  }}
                  onClick={() => handleSort(col.sortField)}
                  aria-sort={sortCol === col.sortField ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  <span style={s.thInner}>
                    {col.header}
                    {col.sortField && sortCol === col.sortField && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                        <path
                          d={sortDir === 'asc' ? 'M3 7l3-3 3 3' : 'M3 5l3 3 3-3'}
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && contacts.length === 0
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`skel-${i}`}>
                    {columns.map(col => (
                      <td key={col.key} style={s.td}>
                        <div style={{ ...s.skeleton, width: `${60 + Math.random() * 30}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              : contacts.map(contact => (
                  <tr
                    key={contact.id}
                    style={{
                      ...s.row,
                      background: hoveredRow === contact.id ? 'var(--color-primary-light)' : 'transparent',
                    }}
                    onClick={() => setSelectedId(contact.id)}
                    onMouseEnter={() => setHoveredRow(contact.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${contact.firstName} ${contact.lastName}`}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedId(contact.id) } }}
                  >
                    {columns.map(col => (
                      <td key={col.key} style={s.td} className={col.key === 'phone' ? 'hide-mobile' : undefined}>
                        {col.render(contact)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>

        {/* Empty state */}
        {!isLoading && contacts.length === 0 && !error && (
          <div style={s.empty}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <circle cx="20" cy="20" r="18" stroke="var(--color-border)" strokeWidth="2" />
              <circle cx="20" cy="16" r="6" stroke="var(--color-text-muted)" strokeWidth="1.5" />
              <path d="M10 34c0-5.5 4.5-10 10-10s10 4.5 10 10" stroke="var(--color-text-muted)" strokeWidth="1.5" />
            </svg>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem', margin: '12px 0 0' }}>
              {searchTerm ? 'No contacts match your search.' : 'No contacts found.'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {(hasPrevPage || hasNextPage || (totalCount !== undefined && totalCount > 0)) && (
        <div style={s.pagination}>
          <span style={s.pageInfo}>
            {totalCount !== undefined
              ? `Showing ${rangeStart}\u2013${rangeEnd} of ${totalCount}`
              : `Page ${page + 1}`}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={prevPage}
              disabled={!hasPrevPage}
              style={{ ...s.pageBtn, opacity: hasPrevPage ? 1 : 0.4, cursor: hasPrevPage ? 'pointer' : 'default' }}
              aria-label="Previous page"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M8.5 3L4.5 7l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Prev
            </button>
            <button
              onClick={nextPage}
              disabled={!hasNextPage}
              style={{ ...s.pageBtn, opacity: hasNextPage ? 1 : 0.4, cursor: hasNextPage ? 'pointer' : 'default' }}
              aria-label="Next page"
            >
              Next
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M5.5 3L9.5 7l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Detail drawer */}
      {selectedId && (
        <ContactDrawer
          contactId={selectedId}
          onClose={() => setSelectedId(null)}
          onSaved={handleSaved}
        />
      )}

      <style>{`
        @media (max-width: 640px) {
          .hide-mobile { display: none !important; }
        }
      `}</style>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  searchWrap: {
    position: 'relative',
    flex: '1 1 260px',
    maxWidth: 360,
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--color-text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    padding: '9px 14px 9px 36px',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.875rem',
    color: 'var(--color-text)',
    background: 'var(--color-surface)',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    outline: 'none',
  },
  countBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    background: 'var(--color-bg)',
    padding: '4px 12px',
    borderRadius: 100,
    border: '1px solid var(--color-border)',
    whiteSpace: 'nowrap',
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
  tableWrap: {
    overflowX: 'auto',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.875rem',
  },
  th: {
    textAlign: 'left',
    padding: '12px 16px',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.6875rem',
    fontWeight: 500,
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
    borderBottom: '1px solid var(--color-border)',
    background: 'var(--color-bg)',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    transition: 'color 0.15s ease',
  },
  thInner: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  },
  td: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--color-border)',
    color: 'var(--color-text)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 0,
  },
  row: {
    cursor: 'pointer',
    transition: 'background 0.12s ease',
  },
  skeleton: {
    height: 14,
    borderRadius: 4,
    background: 'linear-gradient(90deg, var(--color-border) 0%, var(--color-bg) 50%, var(--color-border) 100%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s ease infinite',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    textAlign: 'center',
  },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 0 0',
    flexWrap: 'wrap',
    gap: 12,
  },
  pageInfo: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
  },
  pageBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: '6px 14px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface)',
    color: 'var(--color-text)',
    fontSize: '0.8125rem',
    fontWeight: 500,
    transition: 'background 0.15s ease, border-color 0.15s ease',
  },
}
