#!/usr/bin/env node
// Thin CLI over the GHL client. Run `node bin/ghl.js <command> [--flags]`.
import { makeClient } from '../src/client.js';
import { listWorkflows } from '../src/endpoints/workflows.js';
import { sendSMS, sendEmail, searchConversations } from '../src/endpoints/conversations.js';
import { createContact, getContact, searchContacts, addToWorkflow } from '../src/endpoints/contacts.js';
import { listPipelines, createOpportunity } from '../src/endpoints/opportunities.js';
import { listCustomValues, createCustomValue } from '../src/endpoints/customValues.js';
import { listCalendars } from '../src/endpoints/calendars.js';

function parseFlags(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) { flags[key] = true; }
      else { flags[key] = next; i++; }
    }
  }
  return flags;
}

function out(res) {
  const payload = res?.data ?? res;
  console.log(JSON.stringify(payload, null, 2));
  if (res && res.ok === false) process.exitCode = 1;
}

const COMMANDS = {
  async 'workflows:list'(c) { out(await listWorkflows(c)); },
  async 'pipelines:list'(c) { out(await listPipelines(c)); },
  async 'customvalues:list'(c) { out(await listCustomValues(c)); },
  async 'calendars:list'(c) { out(await listCalendars(c)); },

  async 'sms:send'(c, f) {
    out(await sendSMS(c, { contactId: f.contact, message: f.message, fromNumber: f.from }));
  },
  async 'email:send'(c, f) {
    out(await sendEmail(c, { contactId: f.contact, subject: f.subject, html: f.html, text: f.text, emailFrom: f.from }));
  },
  async 'conversations:search'(c, f) {
    out(await searchConversations(c, { contactId: f.contact }));
  },

  async 'contact:create'(c, f) {
    out(await createContact(c, { firstName: f.firstName, lastName: f.lastName, email: f.email, phone: f.phone }));
  },
  async 'contact:get'(c, f) { out(await getContact(c, f.id)); },
  async 'contact:search'(c, f) { out(await searchContacts(c, { query: f.query })); },
  async 'contact:enrol'(c, f) { out(await addToWorkflow(c, f.contact, f.workflow)); },

  async 'opportunity:create'(c, f) {
    out(await createOpportunity(c, {
      pipelineId: f.pipeline, pipelineStageId: f.stage, name: f.name,
      contactId: f.contact, monetaryValue: f.value ? Number(f.value) : undefined,
    }));
  },
  async 'customvalue:create'(c, f) {
    out(await createCustomValue(c, { name: f.name, value: f.value }));
  },
};

function usage() {
  console.log(`GHL CLI — Private Integration client

Setup:  cp .env.example .env  &&  fill in GHL_PIT + GHL_LOCATION_ID

Discovery:
  node scripts/probe.js                 map what your token can do

Read:
  ghl workflows:list
  ghl pipelines:list
  ghl calendars:list
  ghl customvalues:list
  ghl contact:get       --id <contactId>
  ghl contact:search    --query "<text>"
  ghl conversations:search --contact <contactId>

Create / act:
  ghl contact:create    --firstName A --lastName B --email a@b.com --phone +1555...
  ghl sms:send          --contact <id> --message "hi" [--from +1555...]
  ghl email:send        --contact <id> --subject "Hi" --html "<p>Hi</p>" [--from "Name <a@b.com>"]
  ghl contact:enrol     --contact <id> --workflow <workflowId>
  ghl opportunity:create --pipeline <id> --stage <id> --name "Deal" --contact <id> --value 1000
  ghl customvalue:create --name "Booking Link" --value "https://..."
`);
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') { usage(); return; }
  const handler = COMMANDS[cmd];
  if (!handler) { console.error(`Unknown command: ${cmd}\n`); usage(); process.exit(1); }
  const flags = parseFlags(rest);
  const client = makeClient({ needLocation: true });
  await handler(client, flags);
}

main().catch((err) => { console.error('\n[error]', err.message, '\n'); process.exit(1); });
