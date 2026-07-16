// Conversations API — send SMS and Email through the Private Integration.
// This is the "creation" surface a PIT CAN drive today: outbound messages.
//
// Docs: POST /conversations/messages
// Every message is attached to a contact (contactId). GHL resolves/creates
// the conversation for you when you post a message to a contact.

/**
 * Send an SMS to a contact.
 * @param {import('../client.js').GHLClient} client
 * @param {object} p
 * @param {string} p.contactId  Target contact id.
 * @param {string} p.message    Text body.
 * @param {string} [p.fromNumber] E.164 number to send from (a number owned by the location).
 * @param {string} [p.toNumber]   Override recipient number (defaults to contact's).
 * @param {string[]} [p.attachments] Public URLs to attach (MMS).
 * @param {number} [p.scheduledTimestamp] UTC epoch **seconds** to schedule the send.
 */
export function sendSMS(client, { contactId, message, fromNumber, toNumber, attachments, scheduledTimestamp } = {}) {
  if (!contactId) throw new Error('sendSMS: contactId is required');
  if (!message) throw new Error('sendSMS: message is required');
  const body = { type: 'SMS', contactId, message };
  if (fromNumber) body.fromNumber = fromNumber;
  if (toNumber) body.toNumber = toNumber;
  if (attachments?.length) body.attachments = attachments;
  if (scheduledTimestamp) body.scheduledTimestamp = scheduledTimestamp;
  return client.post('/conversations/messages', { body, throwOnError: true });
}

/**
 * Send an Email to a contact.
 * @param {import('../client.js').GHLClient} client
 * @param {object} p
 * @param {string} p.contactId
 * @param {string} p.subject
 * @param {string} [p.html]      HTML body (preferred).
 * @param {string} [p.text]      Plain-text body (fallback).
 * @param {string} [p.emailFrom] "Name <address>" — must be a validated sender for the location.
 * @param {string[]} [p.emailTo] Override recipient(s); defaults to contact's email.
 * @param {string[]} [p.emailCc]
 * @param {string[]} [p.emailBcc]
 * @param {string[]} [p.attachments] Public URLs.
 * @param {number} [p.scheduledTimestamp] UTC epoch **seconds** to schedule the send.
 */
export function sendEmail(client, { contactId, subject, html, text, emailFrom, emailTo, emailCc, emailBcc, attachments, scheduledTimestamp } = {}) {
  if (!contactId) throw new Error('sendEmail: contactId is required');
  if (!subject) throw new Error('sendEmail: subject is required');
  if (!html && !text) throw new Error('sendEmail: provide html or text');
  const body = { type: 'Email', contactId, subject };
  if (html) body.html = html;
  if (text) body.message = text;
  if (emailFrom) body.emailFrom = emailFrom;
  if (emailTo) body.emailTo = emailTo;
  if (emailCc) body.emailCc = emailCc;
  if (emailBcc) body.emailBcc = emailBcc;
  if (attachments?.length) body.attachments = attachments;
  if (scheduledTimestamp) body.scheduledTimestamp = scheduledTimestamp;
  return client.post('/conversations/messages', { body, throwOnError: true });
}

/** Search conversations for a location. */
export function searchConversations(client, { locationId = client.locationId, contactId, limit = 20 } = {}) {
  return client.get('/conversations/search', { query: { locationId, contactId, limit } });
}
