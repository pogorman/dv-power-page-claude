/**
 * React hook for fetching and managing a paginated list of contacts.
 *
 * Provides search (debounced OData contains filter), column sorting,
 * cursor-based pagination, and in-place update after drawer save.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Contact } from '../../types/contact.ts';
import { listContacts } from '../services/contactService.ts';
import { PowerPagesApiError, isPermissionError, escapeODataString } from '../powerPagesApi.ts';

const PAGE_SIZE = 25;
const SEARCH_DEBOUNCE_MS = 300;

export interface UseContactsReturn {
  contacts: Contact[];
  totalCount: number | undefined;
  isLoading: boolean;
  error: string | null;

  searchTerm: string;
  setSearchTerm: (term: string) => void;

  orderBy: string;
  setOrderBy: (orderBy: string) => void;

  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  nextPage: () => void;
  prevPage: () => void;

  refetch: () => Promise<void>;
  updateContactInList: (updated: Contact) => void;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof PowerPagesApiError) {
    if (err.status === 401) return 'Your session has expired. Please sign in again.';
    if (isPermissionError(err)) return 'You do not have permission to view contacts. Please contact your administrator.';
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred.';
}

function buildSearchFilter(term: string): string | undefined {
  const trimmed = term.trim();
  if (!trimmed) return undefined;
  const escaped = escapeODataString(trimmed);
  return `contains(firstname,'${escaped}') or contains(lastname,'${escaped}') or contains(emailaddress1,'${escaped}')`;
}

export function useContacts(): UseContactsReturn {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [totalCount, setTotalCount] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTermState] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [orderBy, setOrderBy] = useState('lastname asc,firstname asc');

  // Cursor-based pagination: stack of nextLink values for back-navigation
  const [page, setPage] = useState(0);
  const nextLinkRef = useRef<string | null>(null);
  const linkStackRef = useRef<(string | null)[]>([null]); // index 0 = first page (no nextLink)

  const mountedRef = useRef(true);
  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  // Debounce search
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setSearchTerm = useCallback((term: string) => {
    setSearchTermState(term);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(term);
      // Reset pagination on new search
      setPage(0);
      nextLinkRef.current = null;
      linkStackRef.current = [null];
    }, SEARCH_DEBOUNCE_MS);
  }, []);

  const fetchPage = useCallback(async (pageNextLink: string | null) => {
    if (!mountedRef.current) return;
    setIsLoading(true);
    setError(null);

    try {
      const filter = buildSearchFilter(debouncedSearch);
      const result = pageNextLink
        ? await listContacts({ nextLink: pageNextLink })
        : await listContacts({ top: PAGE_SIZE, filter, orderby: orderBy });

      if (!mountedRef.current) return;
      setContacts(result.items);
      setTotalCount(result.totalCount);
      nextLinkRef.current = result.nextLink;
    } catch (err) {
      if (!mountedRef.current) return;
      setError(getErrorMessage(err));
      setContacts([]);
      setTotalCount(undefined);
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [debouncedSearch, orderBy]);

  // Fetch when search, sort, or page changes
  useEffect(() => {
    const link = linkStackRef.current[page] ?? null;
    fetchPage(page === 0 ? null : link);
  }, [page, debouncedSearch, orderBy, fetchPage]);

  // Reset pagination when sort changes
  const setOrderByAndReset = useCallback((newOrderBy: string) => {
    setOrderBy(newOrderBy);
    setPage(0);
    nextLinkRef.current = null;
    linkStackRef.current = [null];
  }, []);

  const nextPage = useCallback(() => {
    if (!nextLinkRef.current) return;
    const newPage = page + 1;
    // Store the nextLink for this new page
    if (linkStackRef.current.length <= newPage) {
      linkStackRef.current.push(nextLinkRef.current);
    }
    setPage(newPage);
  }, [page]);

  const prevPage = useCallback(() => {
    if (page <= 0) return;
    setPage(page - 1);
  }, [page]);

  const refetch = useCallback(async () => {
    const link = linkStackRef.current[page] ?? null;
    await fetchPage(page === 0 ? null : link);
  }, [page, fetchPage]);

  const updateContactInList = useCallback((updated: Contact) => {
    setContacts(prev => prev.map(c => c.id === updated.id ? updated : c));
  }, []);

  return {
    contacts,
    totalCount,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    orderBy,
    setOrderBy: setOrderByAndReset,
    page,
    pageSize: PAGE_SIZE,
    hasNextPage: !!nextLinkRef.current,
    hasPrevPage: page > 0,
    nextPage,
    prevPage,
    refetch,
    updateContactInList,
  };
}
