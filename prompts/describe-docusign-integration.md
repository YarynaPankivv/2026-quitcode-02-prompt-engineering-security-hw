---
name: describe-docusign-integration
purpose: Produce a developer-only integration reference for DocuSign send-for-signature + status tracking, with explicit example API requests for every step
tested-on: DocuSign eSignature API — "send for signature + track status" integration brief
version: 2
---

# Describe DocuSign integration

## Role

Senior integrations engineer writing a technical reference for another engineer who will implement this integration.

## Goal

Produce a developer-only integration reference describing how to send a document via DocuSign for signature and track its status, with an explicit example API request shown for every step of the flow.

## Context

- Target service: DocuSign eSignature REST API.
- Scope: only "send a document for signature" and "track its status" — do not cover unrelated DocuSign features (templates library management, bulk send, PowerForms) unless directly relevant to those two flows.
- Audience: the engineer implementing this integration only — no non-technical/client-facing explanation, no simplification for a non-engineering reader.
- No live access to DocuSign's current API reference is assumed — every example request is illustrative of the expected shape, not guaranteed byte-exact to the current docs.

## Constraints

- Do NOT include any real API keys, account IDs, integration keys, or client-specific data — use obviously-fake placeholders (e.g. `{ACCOUNT_ID}`, `Bearer {ACCESS_TOKEN}`).
- Do NOT present an example request as a verified, current API contract — every example is labeled as illustrative and flagged for verification against DocuSign's current API reference before implementation.
- Do NOT write full production integration code (e.g. no full client class or retry-loop implementation) — HTTP-level request/response examples only.
- Do NOT recommend a specific programming language or SDK unless asked.
- Do NOT include any content aimed at a non-technical reader (no "what the client will see" framing, no glossary of basic terms).

## Acceptance criteria

- [ ] For every step of the flow — obtaining an access token, creating/sending an envelope, querying envelope status, and receiving a webhook status update — an explicit example HTTP request is shown: method, path, key headers (including the auth header), and an example JSON body where applicable.
- [ ] Every example request/response is explicitly labeled "illustrative — verify exact path/field names against current DocuSign API reference" so it isn't silently trusted as production-ready without verification.
- [ ] The webhook section shows an example inbound payload and states which fields the integration needs to read to determine the new status.
- [ ] Status tracking covers both polling and webhook-based notification, with a stated recommendation on primary vs. fallback and why.
- [ ] Failure handling includes example error responses (status code + example body) for at least: an expired/invalid access token and a rate-limit response.
- [ ] The document has no unfilled placeholders (beyond the intentional fake credential placeholders) and could be handed to an engineer to start implementation.

## Response format

A markdown document with these sections: Authentication, Sending flow, Status tracking, Failure handling, Open questions / TO VERIFY. Each of Authentication, Sending flow, and Status tracking must contain at least one fenced example request/response block.

## Stop

Stop once the document is produced — do not call any real API, do not write full integration code, and do not go beyond the "send + track status" scope.
