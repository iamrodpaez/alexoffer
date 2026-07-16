# GHL Private Integration — Capability Map (reverse-engineering findings)

This is the honest result of mapping what a **Private Integration Token (PIT)**
can and cannot do against the GoHighLevel / LeadConnector **public API v2**
(`https://services.leadconnectorhq.com`). Read this before planning any
automation — it will save you from building against endpoints that don't exist.

> **Bottom line up front.** A PIT can **create and send** a lot — contacts,
> SMS, emails, opportunities, custom fields/values, calendar events, tags. It
> **cannot author workflows, funnels, or websites** — those are not exposed on
> the public API by *any* auth method (OAuth or PIT). Workflow *authoring* lives
> only in the app UI, which talks to an internal backend that rejects API
> tokens. The realistic path to "programmatic workflows" is **Snapshots +
> Inbound-Webhook triggers**, described at the bottom.

## How the token authenticates

Every request carries these headers:

| Header | Value |
| --- | --- |
| `Authorization` | `Bearer pit-…` |
| `Version` | `2021-07-28` (date-pinned API version) |
| `Content-Type` | `application/json` |
| `Accept` | `application/json` |

A PIT is scoped to **one Location (sub-account)** and to the **set of scopes**
you tick when you create it in *Settings → Private Integrations*. There is **no
token-introspection / whoami endpoint**, so the only way to learn a token's
effective permissions is to call endpoints and observe `401/403` vs `2xx` —
which is exactly what `scripts/probe.js` automates. Most endpoints still require
`locationId` explicitly (as a query param or in the body); the token being
location-bound does not make it implicit.

## What a PIT CAN create / do  ✅

| Capability | Method + path | Notes |
| --- | --- | --- |
| Create/upsert **contacts** | `POST /contacts/`, `POST /contacts/upsert` | Dedupe on email/phone within the location. |
| Update/get/search contacts | `PUT /contacts/{id}`, `GET /contacts/{id}`, `POST /contacts/search` | |
| Add/remove **tags** | `POST` / `DELETE /contacts/{id}/tags` | |
| **Send SMS** | `POST /conversations/messages` (`type: "SMS"`) | Requires a `contactId`; needs a messaging number on the location. |
| **Send Email** | `POST /conversations/messages` (`type: "Email"`) | Needs `subject` + `html`; sender must be validated for the location. |
| **Enrol a contact into an existing workflow** | `POST /contacts/{id}/workflow/{workflowId}` | You cannot build the workflow via API, but you can push contacts into one built in the UI. |
| Create **opportunities** | `POST /opportunities/`; pipelines via `GET /opportunities/pipelines` | Pipelines/stages are created in the UI; you reference their ids. |
| Create **custom fields** | `POST /locations/{loc}/customFields` | Structured contact data. |
| Create **custom values** | `POST /locations/{loc}/customValues` | Location-wide merge tokens usable inside UI workflows/emails. |
| Create **calendar events / appointments** | `POST /calendars/events/appointments` | Calendars themselves are usually configured in UI. |
| List forms, campaigns, users, media | `GET /forms/`, `/campaigns/`, `/users/`, `/medias/files` | Read surfaces for wiring automations. |

These are the primitives you compose for "full creation" of messaging and CRM
automation: create the contact → set custom fields/values → send SMS/email →
enrol into an existing workflow → create the opportunity.

## What a PIT CANNOT do  ❌ (platform limits, not a token-scope issue)

| Wanted | Reality |
| --- | --- |
| **Create / edit a workflow** (add triggers, actions, steps) | No public endpoint exists. `GET /workflows/` is **list-only**. Adding scopes will not unlock it. |
| **Create a funnel / website / page** | Not exposed on the public API. |
| **Create email/SMS *templates* or full campaigns** | Building the automation itself is UI-only; you can only *send* individual messages via the Conversations API. |
| **Create pipelines, calendars, or custom-field folders from scratch** in some accounts | Partial/'varies by API version; treat as UI-configured and reference their ids. |

### Why — and where "workflow creation" actually happens

The GHL web app authors workflows by calling an **internal, undocumented
backend** (`backend.leadconnectorhq.com`) using a **Firebase session JWT** plus
app-only headers (e.g. `token-id`, `channel`, `source`, `version`). That surface
is:

- **not** authenticated by a PIT or OAuth token — it rejects them,
- unversioned and free to change without notice,
- against the platform Terms if scripted with a scraped session token,
- brittle (breaks on every UI/app deploy).

So "reverse-engineer the PIT to create workflows" is **not achievable** — the
capability isn't gated behind a scope you can add; it isn't on the public API at
all. Anyone claiming a PIT can author workflows is mistaken.

## The realistic paths to programmatic workflows

1. **Snapshots (Blueprints).** Build the workflow(s) once in the UI and save the
   sub-account as a **Snapshot**. The API cannot *create* a snapshot from an
   account and cannot *import* a snapshot into an **existing** location — both
   are UI-only. What the API *can* do: **seed a brand-new location** with a
   snapshot at creation time (`POST /locations/` accepts a `snapshotId`), list
   snapshots (`GET /snapshots/?companyId=`), and create **share links**
   (`POST /snapshots/snapshot-share-link`). So the automatable pattern is:
   author the snapshot in the UI once → provision each new client location with
   that `snapshotId`. This is how agencies ship "the same 12 workflows" to every
   client. Combine with **custom values** (which the API *can* set) so each
   location self-configures (booking links, phone numbers, etc.).

2. **Inbound-Webhook trigger.** In the UI, add a workflow whose trigger is
   *Inbound Webhook*; GHL gives you a URL. Your code (or this client) then
   *fires* that workflow on demand by POSTing to the URL. You still author the
   workflow once in the UI, but you fully control *when/why* it runs and with
   what data — genuine API-driven orchestration without needing a create endpoint.

3. **Enrol contacts into existing workflows** via
   `POST /contacts/{id}/workflow/{workflowId}` (implemented here as
   `contacts.addToWorkflow`). Author once, enrol programmatically forever.

4. **Compose primitives instead of a workflow.** For many "workflows" you don't
   actually need a GHL workflow object — you need the *effects*. This client can
   already do the effects directly (create contact, tag, send SMS/email, create
   opportunity, set custom values), orchestrated from your own code/cron.

## Rate limits (API v2)

- **Burst:** 100 requests per 10 seconds, per resource, per location.
- **Daily:** 200,000 requests per day, per resource, per location.
- SaaS/provisioning endpoints have a tighter ~10 req/sec ceiling.

Every response carries the live budget in headers — read these instead of
guessing: `X-RateLimit-Max`, `X-RateLimit-Remaining`, `X-RateLimit-Limit-Daily`,
`X-RateLimit-Daily-Remaining`, `X-RateLimit-Interval-Milliseconds`. Handle `429`
with backoff. (`src/client.js` returns the full `headers` object on every call so
callers can implement retry.)

## Validation status

Built in an environment whose network policy blocks the GHL hosts, so the exact
request/response bodies were **not** executed against a live account here. Every
path and body in this client was, however, **cross-verified against GHL's public
API docs and ~20 independent production repos** — headers, the workflow
read-only reality, the Conversations message body, and the location-scoped
custom-field/value/tag paths all agree across sources.

Two paths to confirm on your first live run: the appointment-create route
(`/calendars/events/appointments` vs the shortened `/calendars/events` some
clients use) and, if you send email, that `2021-07-28` works for your account
(a few Conversations docs still show the legacy `2021-04-15`). Run
`scripts/probe.js` and the `sms:send` / `contact:create` commands from a network
that can reach GHL; the code is structured so that first live run is the
acceptance test, and any endpoint drift is a one-line fix in `src/endpoints/*`.
