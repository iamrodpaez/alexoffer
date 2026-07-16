# GHL Integration — Private Integration Token client

A zero-dependency Node.js client for the **GoHighLevel / LeadConnector API v2**
(`https://services.leadconnectorhq.com`), authenticated with a **Private
Integration Token** (`pit-…`). It lets you probe exactly what your token can do
and drive the API for contacts, conversations (SMS/email), opportunities,
custom values, and workflow enrolment.

> **Read [`CAPABILITIES.md`](./CAPABILITIES.md) first.** It documents the honest
> result of reverse-engineering the API: what a Private Integration Token
> **can** create vs. what the platform simply does **not** expose (notably,
> workflow *authoring*), and the realistic paths to full automation.

## Security

- Your token is a **secret**. It lives only in `.env`, which is **gitignored**.
- Never paste it into code, commit messages, or issues.
- If it leaks, revoke it in GHL → Settings → Private Integrations and issue a new one.

## Setup

Requires Node.js 18+ (uses the built-in `fetch`). No `npm install` needed.

```bash
cd ghl-integration
cp .env.example .env
# edit .env: paste your GHL_PIT and set GHL_LOCATION_ID
```

Find your **Location ID** in GHL: Settings → Business Info, or from the app URL
`app.gohighlevel.com/v2/location/<LOCATION_ID>/…`.

## 1. Discover what your token can do

```bash
node scripts/probe.js
# or machine-readable:
node scripts/probe.js --json
```

This hits a curated set of read-only endpoints and reports, per capability,
whether the token is `AUTHORIZED`, `FORBIDDEN (scope not granted)`, etc. GHL has
no official token-introspection endpoint, so this probe *is* how you reverse-
engineer the effective scope set. Add scopes in GHL → Settings → Private
Integrations and re-run.

## 2. Use it from the CLI

```bash
node bin/ghl.js help            # full command list

node bin/ghl.js workflows:list
node bin/ghl.js pipelines:list
node bin/ghl.js contact:create --firstName Jane --email jane@acme.com --phone +15555550123
node bin/ghl.js sms:send   --contact <contactId> --message "Hi from the API"
node bin/ghl.js email:send --contact <contactId> --subject "Welcome" --html "<p>Hi</p>"
node bin/ghl.js contact:enrol --contact <contactId> --workflow <workflowId>
```

## 3. Use it as a library

```js
import { makeClient } from './src/client.js';
import { sendSMS } from './src/endpoints/conversations.js';

const ghl = makeClient();                       // reads .env
const res = await sendSMS(ghl, { contactId: 'abc', message: 'Hello' });
console.log(res.status, res.data);
```

## Layout

```
ghl-integration/
├── src/
│   ├── config.js              # .env loader + config
│   ├── client.js              # GHLClient (auth headers, request, errors)
│   └── endpoints/
│       ├── conversations.js   # sendSMS, sendEmail, searchConversations
│       ├── contacts.js        # CRUD, tags, workflow enrolment
│       ├── workflows.js       # list (read-only — see CAPABILITIES.md)
│       ├── opportunities.js   # pipelines + opportunity create
│       └── customValues.js    # custom values & fields
├── bin/ghl.js                 # CLI
├── scripts/probe.js           # capability probe
├── .env.example
└── CAPABILITIES.md            # reverse-engineering findings & limits
```

## Note on this environment

This project was built in a session whose network policy **blocks the GHL API
hosts** (`services.leadconnectorhq.com` and friends return 403 at the egress
proxy). The client therefore ships **untested against a live account from here**.
Run the `probe` from a machine/network that can reach GHL to validate against
your token — the code is structured so that first run is the acceptance test.
