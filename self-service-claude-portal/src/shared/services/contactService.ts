/**
 * Contact Service — CRUD operations for the Dataverse Contact table.
 *
 * This service provides read and update operations for contacts
 * via the Power Pages Web API (/_api/ endpoint).
 */

import {
  powerPagesFetch,
  buildODataUrl,
  getCurrentContactId,
  type ODataCollectionResponse,
} from '../powerPagesApi.ts';

import {
  type ContactEntity,
  type Contact,
  type ContactUpdateInput,
  mapContactEntityToDomain,
  mapContactUpdateToEntity,
  CONTACT_ENTITY_SET,
  CONTACT_SELECT_COLUMNS,
} from '../../types/contact.ts';

// ---------------------------------------------------------------------------
// Read operations
// ---------------------------------------------------------------------------

/**
 * Fetch a single contact by ID.
 *
 * @param contactId  The contact GUID
 * @returns          The mapped Contact domain object
 * @throws           PowerPagesApiError on failure
 */
export async function getContact(contactId: string): Promise<Contact> {
  const url = buildODataUrl(`${CONTACT_ENTITY_SET}(${contactId})`, {
    $select: CONTACT_SELECT_COLUMNS,
  });

  const entity = await powerPagesFetch<ContactEntity>(url);
  return mapContactEntityToDomain(entity);
}

/**
 * Fetch the currently logged-in user's contact record.
 *
 * Uses getCurrentContactId() to determine the user's contact ID
 * from the Power Pages portal context.
 *
 * @returns  The mapped Contact, or null if the user is not authenticated
 * @throws   PowerPagesApiError on API failure
 */
export async function getMyContact(): Promise<Contact | null> {
  const contactId = getCurrentContactId();
  if (!contactId) return null;
  return getContact(contactId);
}

/**
 * List contacts with pagination.
 *
 * @param options  Query options: top, filter, orderby, nextLink
 * @returns        Paged result with items, totalCount, and nextLink
 */
export async function listContacts(options: {
  top?: number;
  filter?: string;
  orderby?: string;
  nextLink?: string;
} = {}): Promise<{ items: Contact[]; totalCount: number | undefined; nextLink: string | null }> {
  const url = options.nextLink ?? buildODataUrl(CONTACT_ENTITY_SET, {
    $select: CONTACT_SELECT_COLUMNS,
    $top: options.top ?? 25,
    $count: true,
    $filter: options.filter,
    $orderby: options.orderby ?? 'lastname asc,firstname asc',
  });

  const response = await powerPagesFetch<ODataCollectionResponse<ContactEntity>>(url);

  return {
    items: response.value.map(mapContactEntityToDomain),
    totalCount: response['@odata.count'],
    nextLink: response['@odata.nextLink'] ?? null,
  };
}

// ---------------------------------------------------------------------------
// Update operations
// ---------------------------------------------------------------------------

/**
 * Update a contact record.
 *
 * Sends a PATCH request with only the changed fields.
 * After a successful update, fetches and returns the updated contact.
 *
 * @param contactId  The contact GUID to update
 * @param input      The fields to update (domain-level names)
 * @returns          The updated Contact domain object
 * @throws           PowerPagesApiError on failure
 */
export async function updateContact(
  contactId: string,
  input: ContactUpdateInput,
): Promise<Contact> {
  const body = mapContactUpdateToEntity(input);

  const url = `/_api/${CONTACT_ENTITY_SET}(${contactId})`;

  // PATCH returns 204 with no body
  await powerPagesFetch<void>(url, {
    method: 'PATCH',
    body,
  });

  // Fetch the updated record to return fresh data
  return getContact(contactId);
}

/**
 * Update the currently logged-in user's contact record.
 *
 * @param input  The fields to update
 * @returns      The updated Contact, or null if user is not authenticated
 * @throws       PowerPagesApiError on API failure
 */
export async function updateMyContact(
  input: ContactUpdateInput,
): Promise<Contact | null> {
  const contactId = getCurrentContactId();
  if (!contactId) return null;
  return updateContact(contactId, input);
}
