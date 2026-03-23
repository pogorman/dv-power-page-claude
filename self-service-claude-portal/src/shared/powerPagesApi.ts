/**
 * Power Pages Web API Client
 *
 * Centralized fetch wrapper for the Power Pages /_api/ OData endpoint.
 * Handles anti-forgery tokens, retry logic, response parsing, pagination,
 * and OData URL building. Shared by all table-specific service modules.
 */

// ---------------------------------------------------------------------------
// Error codes returned by Power Pages Web API
// ---------------------------------------------------------------------------

export const WebApiErrorCode = {
  /** Table permissions block read */
  READ_DENIED: '90040120',
  /** Table permissions block write */
  WRITE_DENIED: '90040102',
  /** Table permissions block create */
  CREATE_DENIED: '90040103',
  /** Table permissions block delete */
  DELETE_DENIED: '90040104',
  /** Anti-forgery token invalid or missing */
  ANTIFORGERY_FAILED: '90040107',
  /** Resource not found */
  NOT_FOUND: '9004010c',
} as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ODataCollectionResponse<T> {
  value: T[];
  '@odata.count'?: number;
  '@odata.nextLink'?: string;
}

export interface ODataErrorResponse {
  error?: {
    code?: string;
    message?: string;
    innererror?: {
      message?: string;
      type?: string;
      stacktrace?: string;
    };
  };
}

export interface PowerPagesFetchOptions {
  /** HTTP method (default GET) */
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** JSON-serialisable body for mutations */
  body?: unknown;
  /** Extra headers merged on top of defaults */
  headers?: Record<string, string>;
  /** If true, return the raw Response instead of parsed JSON */
  rawResponse?: boolean;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number | undefined;
  nextLink: string | null;
}

export class PowerPagesApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errorCode?: string,
    public readonly innerMessage?: string,
  ) {
    super(message);
    this.name = 'PowerPagesApiError';
  }
}

// ---------------------------------------------------------------------------
// Anti-forgery token cache (8-min TTL)
// ---------------------------------------------------------------------------

const TOKEN_TTL_MS = 8 * 60 * 1000;

let cachedToken: string | null = null;
let tokenFetchedAt = 0;
let tokenFetchPromise: Promise<string> | null = null;

function isTokenExpired(): boolean {
  return !cachedToken || Date.now() - tokenFetchedAt > TOKEN_TTL_MS;
}

function invalidateToken(): void {
  cachedToken = null;
  tokenFetchedAt = 0;
  tokenFetchPromise = null;
}

async function fetchAntiForgeryToken(): Promise<string> {
  if (!isTokenExpired() && cachedToken) return cachedToken;

  // Deduplicate concurrent fetches
  if (tokenFetchPromise) return tokenFetchPromise;

  tokenFetchPromise = (async () => {
    const res = await fetch('/_layout/tokenhtml', { method: 'GET', credentials: 'same-origin' });
    if (!res.ok) throw new Error(`Failed to fetch anti-forgery token: ${res.status}`);
    const html = await res.text();
    const match = html.match(/value\s*=\s*"([^"]+)"/);
    if (!match?.[1]) throw new Error('Anti-forgery token not found in /_layout/tokenhtml response');
    cachedToken = match[1];
    tokenFetchedAt = Date.now();
    tokenFetchPromise = null;
    return cachedToken;
  })();

  return tokenFetchPromise;
}

// ---------------------------------------------------------------------------
// OData helpers
// ---------------------------------------------------------------------------

/** Escape a string value for use inside OData $filter expressions. */
export function escapeODataString(value: string): string {
  return value.replace(/'/g, "''");
}

/**
 * Build an OData query URL.
 *
 * @param entitySet  The entity set name (e.g. "contacts")
 * @param params     OData query parameters ($select, $filter, $top, etc.)
 * @returns          Full /_api/ URL with query string
 */
export function buildODataUrl(
  entitySet: string,
  params?: Record<string, string | number | boolean | undefined>,
): string {
  let url = `/_api/${entitySet}`;
  if (params) {
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
      .join('&');
    if (qs) url += `?${qs}`;
  }
  return url;
}

/**
 * Build an `@odata.bind` value for setting a lookup on POST/PATCH.
 *
 * @param entitySet  Target entity set (e.g. "accounts")
 * @param id         Target record GUID
 * @returns          e.g. "/accounts(00000000-0000-0000-0000-000000000001)"
 */
export function odataBind(entitySet: string, id: string): string {
  return `/${entitySet}(${id})`;
}

/**
 * Extract a record GUID from a Location or OData-EntityId header.
 * Handles formats like:
 *   - https://.../_api/contacts(GUID)
 *   - /contacts(GUID)
 */
export function extractRecordId(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const match = headerValue.match(/\(([0-9a-fA-F-]{36})\)/);
  return match?.[1] ?? null;
}

// ---------------------------------------------------------------------------
// Core fetch wrapper
// ---------------------------------------------------------------------------

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 500;

/**
 * Core fetch wrapper for Power Pages Web API.
 *
 * - Adds anti-forgery token header on all requests
 * - Adds OData headers (Accept, Content-Type, Prefer)
 * - Retries on 429 and 5xx with exponential backoff
 * - On 403: invalidates token cache and retries once
 * - On 401: throws immediately (session expired)
 * - Parses JSON or returns empty for 204
 */
export async function powerPagesFetch<T = unknown>(
  url: string,
  options: PowerPagesFetchOptions = {},
): Promise<T> {
  const { method = 'GET', body, headers: extraHeaders, rawResponse } = options;

  let lastError: PowerPagesApiError | Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const token = await fetchAntiForgeryToken();

      const headers: Record<string, string> = {
        Accept: 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0',
        __RequestVerificationToken: token,
        Prefer: 'odata.include-annotations="OData.Community.Display.V1.FormattedValue"',
        ...extraHeaders,
      };

      if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }

      // For POST (create), request the created entity back
      if (method === 'POST') {
        headers['Prefer'] = [
          'return=representation',
          'odata.include-annotations="OData.Community.Display.V1.FormattedValue"',
        ].join(',');
      }

      // For PATCH (update), add If-Match
      if (method === 'PATCH') {
        headers['If-Match'] = '*';
      }

      const res = await fetch(url, {
        method,
        headers,
        credentials: 'same-origin',
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });

      // 401 - session expired, do not retry
      if (res.status === 401) {
        throw new PowerPagesApiError(
          'Session expired. Please sign in again.',
          401,
        );
      }

      // 403 - possibly stale token; invalidate and retry once
      if (res.status === 403 && attempt === 0) {
        invalidateToken();
        continue;
      }

      // 429 / 5xx - retry with backoff
      if ((res.status === 429 || res.status >= 500) && attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }

      // Parse error responses
      if (!res.ok) {
        let errorCode: string | undefined;
        let errorMessage = `Web API request failed: ${res.status} ${res.statusText}`;
        let innerMessage: string | undefined;

        try {
          const errBody = (await res.json()) as ODataErrorResponse;
          if (errBody.error) {
            errorCode = errBody.error.code;
            errorMessage = errBody.error.message ?? errorMessage;
            innerMessage = errBody.error.innererror?.message;
          }
        } catch {
          // Body wasn't JSON, use default message
        }

        throw new PowerPagesApiError(errorMessage, res.status, errorCode, innerMessage);
      }

      // Return raw Response if requested (for file downloads, etc.)
      if (rawResponse) {
        return res as unknown as T;
      }

      // 204 No Content (PATCH, DELETE)
      if (res.status === 204) {
        return undefined as unknown as T;
      }

      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof PowerPagesApiError) {
        // Don't retry on client errors (4xx) other than 403 (handled above)
        throw err;
      }
      lastError = err as Error;
      if (attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }
    }
  }

  throw lastError ?? new Error('Web API request failed after retries');
}

// ---------------------------------------------------------------------------
// Permission check helpers
// ---------------------------------------------------------------------------

export function isPermissionError(error: unknown): boolean {
  if (!(error instanceof PowerPagesApiError) || !error.errorCode) return false;
  const permissionCodes: string[] = [
    WebApiErrorCode.READ_DENIED,
    WebApiErrorCode.WRITE_DENIED,
    WebApiErrorCode.CREATE_DENIED,
    WebApiErrorCode.DELETE_DENIED,
  ];
  return permissionCodes.includes(error.errorCode);
}

// ---------------------------------------------------------------------------
// Pagination helper
// ---------------------------------------------------------------------------

/**
 * Fetch all pages of an OData collection. Follows @odata.nextLink cursors
 * with a safety cap on iterations.
 *
 * Use sparingly -- only when all records are truly needed (dropdowns, lookups, exports).
 */
export async function fetchAllPages<T>(
  initialUrl: string,
  maxIterations = 100,
): Promise<T[]> {
  const allItems: T[] = [];
  let url: string | null = initialUrl;
  let iterations = 0;

  while (url && iterations < maxIterations) {
    const response: ODataCollectionResponse<T> = await powerPagesFetch<ODataCollectionResponse<T>>(url);
    allItems.push(...response.value);
    url = response['@odata.nextLink'] ?? null;
    iterations++;
  }

  return allItems;
}

// ---------------------------------------------------------------------------
// Portal user context
// ---------------------------------------------------------------------------

export interface PortalUser {
  contactId?: string;
  userName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  webRoles?: Array<{ name?: string } | string>;
}

/**
 * Get the current portal user from the Power Pages runtime context.
 * Returns null if not authenticated or running outside Power Pages.
 */
export function getPortalUser(): PortalUser | null {
  if (typeof window === 'undefined') return null;

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const raw = (window as any).Microsoft?.Dynamic365?.Portal?.User;
  if (!raw?.userName) {
    // Fallback: check __portalContext (custom portal context pattern)
    const ctx = (window as any).__portalContext;
    if (ctx?.contactId) {
      return { contactId: ctx.contactId };
    }
    return null;
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return {
    contactId: raw.contactId ?? raw.userId,
    userName: raw.userName,
    firstName: raw.firstName,
    lastName: raw.lastName,
    email: raw.email ?? raw.emailAddress,
    webRoles: raw.webRoles,
  };
}

/**
 * Get the current authenticated user's contact ID.
 * Returns undefined if not available.
 */
export function getCurrentContactId(): string | undefined {
  return getPortalUser()?.contactId;
}
