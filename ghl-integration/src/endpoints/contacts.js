// Contacts API — create/update/get/search, tags, and workflow enrolment.

/**
 * Create a contact. locationId defaults to the client's.
 * @param {import('../client.js').GHLClient} client
 * @param {object} p e.g. { firstName, lastName, email, phone, tags, customFields, source }
 */
export function createContact(client, p = {}) {
  const body = { locationId: client.locationId, ...p };
  return client.post('/contacts/', { body, throwOnError: true });
}

export function getContact(client, contactId) {
  if (!contactId) throw new Error('getContact: contactId required');
  return client.get(`/contacts/${contactId}`);
}

export function updateContact(client, contactId, patch = {}) {
  if (!contactId) throw new Error('updateContact: contactId required');
  return client.put(`/contacts/${contactId}`, { body: patch, throwOnError: true });
}

/**
 * Upsert by email/phone — creates or updates and returns the contact.
 * (GHL dedupes on email/phone within the location.)
 */
export function upsertContact(client, p = {}) {
  const body = { locationId: client.locationId, ...p };
  return client.post('/contacts/upsert', { body, throwOnError: true });
}

/** Search contacts. Uses the POST search endpoint (richer filters). */
export function searchContacts(client, { query, pageLimit = 20, filters } = {}) {
  const body = { locationId: client.locationId, pageLimit };
  if (query) body.query = query;
  if (filters) body.filters = filters;
  return client.post('/contacts/search', { body });
}

/** Add tags to a contact. */
export function addTags(client, contactId, tags = []) {
  return client.post(`/contacts/${contactId}/tags`, { body: { tags }, throwOnError: true });
}

/** Remove tags from a contact. */
export function removeTags(client, contactId, tags = []) {
  return client.delete(`/contacts/${contactId}/tags`, { body: { tags }, throwOnError: true });
}

/**
 * Enrol a contact into an existing workflow. This is the closest thing the
 * public API offers to "driving" a workflow — you cannot create the workflow
 * via API, but you can add contacts to one that exists in the UI.
 * @param {string} eventStartTime ISO timestamp to schedule enrolment (optional).
 */
export function addToWorkflow(client, contactId, workflowId, eventStartTime) {
  const body = eventStartTime ? { eventStartTime } : {};
  return client.post(`/contacts/${contactId}/workflow/${workflowId}`, { body, throwOnError: true });
}

export function removeFromWorkflow(client, contactId, workflowId) {
  return client.delete(`/contacts/${contactId}/workflow/${workflowId}`, { throwOnError: true });
}
