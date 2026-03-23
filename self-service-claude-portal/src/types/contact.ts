/**
 * TypeScript types for the Dataverse Contact table.
 *
 * Raw OData entity interface, clean domain type, create/update input types,
 * and entity-to-domain mapper.
 */

// ---------------------------------------------------------------------------
// Raw OData entity (matches Dataverse column logical names exactly)
// ---------------------------------------------------------------------------

/** Raw OData shape returned by /_api/contacts */
export interface ContactEntity {
  contactid: string;
  firstname?: string | null;
  lastname?: string | null;
  emailaddress1?: string | null;
  telephone1?: string | null;
  address1_line1?: string | null;
  address1_city?: string | null;
  address1_stateorprovince?: string | null;
  address1_postalcode?: string | null;
}

// ---------------------------------------------------------------------------
// Clean domain type (UI-friendly property names)
// ---------------------------------------------------------------------------

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}

// ---------------------------------------------------------------------------
// Input types for mutations
// ---------------------------------------------------------------------------

/** Fields that can be updated on a Contact via PATCH */
export interface ContactUpdateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
}

// ---------------------------------------------------------------------------
// Mapper: OData entity -> domain type
// ---------------------------------------------------------------------------

/**
 * Map a raw Dataverse Contact entity to the clean domain type.
 * Provides sensible defaults for every field to guard against
 * column permissions silently omitting values.
 */
export function mapContactEntityToDomain(entity: ContactEntity): Contact {
  return {
    id: entity.contactid,
    firstName: entity.firstname ?? '',
    lastName: entity.lastname ?? '',
    email: entity.emailaddress1 ?? '',
    phone: entity.telephone1 ?? '',
    street: entity.address1_line1 ?? '',
    city: entity.address1_city ?? '',
    state: entity.address1_stateorprovince ?? '',
    zip: entity.address1_postalcode ?? '',
  };
}

// ---------------------------------------------------------------------------
// Mapper: domain update input -> OData PATCH body
// ---------------------------------------------------------------------------

/**
 * Map domain update fields to the Dataverse column logical names
 * expected by the Web API PATCH endpoint.
 */
export function mapContactUpdateToEntity(
  input: ContactUpdateInput,
): Record<string, string | undefined> {
  const body: Record<string, string | undefined> = {};

  if (input.firstName !== undefined) body.firstname = input.firstName;
  if (input.lastName !== undefined) body.lastname = input.lastName;
  if (input.email !== undefined) body.emailaddress1 = input.email;
  if (input.phone !== undefined) body.telephone1 = input.phone;
  if (input.street !== undefined) body.address1_line1 = input.street;
  if (input.city !== undefined) body.address1_city = input.city;
  if (input.state !== undefined) body.address1_stateorprovince = input.state;
  if (input.zip !== undefined) body.address1_postalcode = input.zip;

  return body;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** The OData entity set name for the Contact table */
export const CONTACT_ENTITY_SET = 'contacts';

/** Columns to $select on read operations */
export const CONTACT_SELECT_COLUMNS = [
  'contactid',
  'firstname',
  'lastname',
  'emailaddress1',
  'telephone1',
  'address1_line1',
  'address1_city',
  'address1_stateorprovince',
  'address1_postalcode',
].join(',');
