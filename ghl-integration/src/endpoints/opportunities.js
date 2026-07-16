// Opportunities & Pipelines API.

/** List pipelines (and their stages) for the location. */
export function listPipelines(client, { locationId = client.locationId } = {}) {
  return client.get('/opportunities/pipelines', { query: { locationId } });
}

/**
 * Create an opportunity.
 * @param {object} p { pipelineId, pipelineStageId, name, status, contactId, monetaryValue }
 *   status is one of: open | won | lost | abandoned
 */
export function createOpportunity(client, p = {}) {
  const body = { locationId: client.locationId, status: 'open', ...p };
  return client.post('/opportunities/', { body, throwOnError: true });
}

export function updateOpportunity(client, opportunityId, patch = {}) {
  return client.put(`/opportunities/${opportunityId}`, { body: patch, throwOnError: true });
}

/** Update just the status: open | won | lost | abandoned. */
export function updateOpportunityStatus(client, opportunityId, status) {
  return client.put(`/opportunities/${opportunityId}/status`, { body: { status }, throwOnError: true });
}

export function getOpportunity(client, opportunityId) {
  return client.get(`/opportunities/${opportunityId}`);
}
