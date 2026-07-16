// Calendars & appointments. Booking an appointment is a real "creation"
// primitive a PIT can drive; calendars themselves are usually configured in UI.

/** List calendars for the location. */
export function listCalendars(client, { locationId = client.locationId } = {}) {
  return client.get('/calendars/', { query: { locationId } });
}

/**
 * Free slots for a calendar in a date window.
 * @param {string} startDate,endDate  epoch millis or ISO — GHL accepts epoch ms.
 */
export function getFreeSlots(client, calendarId, { startDate, endDate, timezone } = {}) {
  return client.get(`/calendars/${calendarId}/free-slots`, { query: { startDate, endDate, timezone } });
}

/**
 * Create an appointment.
 * NOTE: path is /calendars/events/appointments (some community clients shorten
 * it to /calendars/events — use the full path).
 * @param {object} p { calendarId, contactId, startTime, endTime, title?, appointmentStatus?, assignedUserId? }
 *   startTime/endTime are ISO 8601 strings.
 */
export function createAppointment(client, p = {}) {
  const body = { locationId: client.locationId, ...p };
  return client.post('/calendars/events/appointments', { body, throwOnError: true });
}
