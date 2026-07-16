// Custom Values & Custom Fields — reusable "creation" primitives a PIT can drive.
// Custom Values are location-wide merge tokens ({{custom_values.x}}) usable in
// emails, SMS and (crucially) inside workflows built in the UI. Custom Fields
// attach structured data to contacts.

/** List custom values for the location. */
export function listCustomValues(client, { locationId = client.locationId } = {}) {
  return client.get(`/locations/${locationId}/customValues`);
}

/** Create a custom value: { name, value }. */
export function createCustomValue(client, { name, value, locationId = client.locationId } = {}) {
  return client.post(`/locations/${locationId}/customValues`, { body: { name, value }, throwOnError: true });
}

export function updateCustomValue(client, id, { name, value, locationId = client.locationId } = {}) {
  return client.put(`/locations/${locationId}/customValues/${id}`, { body: { name, value }, throwOnError: true });
}

/** List custom fields for the location. */
export function listCustomFields(client, { locationId = client.locationId } = {}) {
  return client.get(`/locations/${locationId}/customFields`);
}

/**
 * Create a custom field.
 * @param {object} p { name, dataType, placeholder?, model?, options? }
 *   dataType examples: TEXT, LARGE_TEXT, NUMERICAL, PHONE, MONETORY, CHECKBOX,
 *   SINGLE_OPTIONS, MULTIPLE_OPTIONS, DATE, TEXTBOX_LIST, FILE_UPLOAD, RADIO.
 */
export function createCustomField(client, p = {}) {
  const { locationId = client.locationId, ...rest } = p;
  return client.post(`/locations/${locationId}/customFields`, { body: rest, throwOnError: true });
}
