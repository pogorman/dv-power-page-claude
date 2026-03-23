/**
 * React hook for fetching and updating the current user's Contact record.
 *
 * Provides loading/error states, auto-fetch on mount, and an update function
 * that calls the Contact service layer.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Contact, ContactUpdateInput } from '../../types/contact.ts';
import { getMyContact, updateMyContact } from '../services/contactService.ts';
import { PowerPagesApiError, isPermissionError } from '../powerPagesApi.ts';

export interface UseContactReturn {
  /** The current user's contact data, or null if not loaded */
  contact: Contact | null;
  /** True while the initial fetch is in progress */
  isLoading: boolean;
  /** True while an update operation is in progress */
  isSaving: boolean;
  /** Error message if the last operation failed, null otherwise */
  error: string | null;
  /** Re-fetch the contact from the API */
  refetch: () => Promise<void>;
  /** Update the contact with the given fields. Returns true on success. */
  save: (input: ContactUpdateInput) => Promise<boolean>;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof PowerPagesApiError) {
    if (err.status === 401) return 'Your session has expired. Please sign in again.';
    if (isPermissionError(err)) return 'You do not have permission to perform this action. Please contact your administrator.';
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred.';
}

export function useContact(): UseContactReturn {
  const [contact, setContact] = useState<Contact | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guard against state updates after unmount
  const mountedRef = useRef(true);
  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  const refetch = useCallback(async () => {
    if (!mountedRef.current) return;
    setIsLoading(true);
    setError(null);

    try {
      const data = await getMyContact();
      if (!mountedRef.current) return;

      if (!data) {
        setError('Unable to determine your contact record. Please ensure you are signed in.');
        setContact(null);
      } else {
        setContact(data);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setError(getErrorMessage(err));
      setContact(null);
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    refetch();
  }, [refetch]);

  const save = useCallback(async (input: ContactUpdateInput): Promise<boolean> => {
    if (!mountedRef.current) return false;
    setIsSaving(true);
    setError(null);

    try {
      const updated = await updateMyContact(input);
      if (!mountedRef.current) return false;

      if (!updated) {
        setError('Unable to save changes. Please ensure you are signed in.');
        return false;
      }

      setContact(updated);
      return true;
    } catch (err) {
      if (!mountedRef.current) return false;
      setError(getErrorMessage(err));
      return false;
    } finally {
      if (mountedRef.current) setIsSaving(false);
    }
  }, []);

  return { contact, isLoading, isSaving, error, refetch, save };
}
