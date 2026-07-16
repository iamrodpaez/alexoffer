// Workflows API.
//
// IMPORTANT REVERSE-ENGINEERING FINDING:
// The public API v2 exposes workflows as READ-ONLY. You can LIST them and
// enrol/remove contacts (see contacts.addToWorkflow), but there is NO public
// endpoint to CREATE, EDIT, or DELETE a workflow, or to add actions/steps.
// Workflow authoring happens only through the GHL app UI (which talks to the
// undocumented backend.leadconnectorhq.com with a Firebase session — a PIT is
// rejected there). See CAPABILITIES.md for the full explanation and the
// realistic alternatives (Snapshots, Inbound-Webhook triggers).

/** List all workflows in the location. */
export function listWorkflows(client, { locationId = client.locationId } = {}) {
  return client.get('/workflows/', { query: { locationId } });
}
