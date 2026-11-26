# DocuSign Integration Brief — Send for Signature + Track Status (developer reference)

Scope: only "send a document for signature" and "track its status" via the DocuSign eSignature REST API. Every request/response body below is **illustrative — verify exact path and field names against DocuSign's current API reference before implementation.**

## Authentication

Server-to-server auth (no interactive end-user login) uses the OAuth **JWT Grant** flow.

```http
POST https://account-d.docusign.com/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={SIGNED_JWT}
```

Illustrative response:

```json
{
  "access_token": "{ACCESS_TOKEN}",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

`{SIGNED_JWT}` is generated locally from the integration key (client ID), user ID, and a private key registered with DocuSign — it is never a hardcoded secret in this document. `account-d.docusign.com` is the sandbox auth host; production uses a different host. `TO VERIFY`: exact host names per environment, exact JWT claim set, and whether one-time admin consent is required before the first token request succeeds.

Every subsequent API call uses this token:

```http
Authorization: Bearer {ACCESS_TOKEN}
```

## Sending flow

Create and send an envelope (document + recipient + signature field placement) in one call:

```http
POST https://{DOCUSIGN_BASE_URI}/restapi/v2.1/accounts/{ACCOUNT_ID}/envelopes
Authorization: Bearer {ACCESS_TOKEN}
Content-Type: application/json

{
  "emailSubject": "Please sign: Service Agreement",
  "status": "sent",
  "documents": [
    {
      "documentId": "1",
      "name": "agreement.pdf",
      "fileExtension": "pdf",
      "documentBase64": "{BASE64_ENCODED_PDF}"
    }
  ],
  "recipients": {
    "signers": [
      {
        "recipientId": "1",
        "email": "{SIGNER_EMAIL}",
        "name": "{SIGNER_NAME}",
        "tabs": {
          "signHereTabs": [
            { "documentId": "1", "pageNumber": "1", "xPosition": "100", "yPosition": "150" }
          ]
        }
      }
    ]
  }
}
```

Illustrative response:

```json
{
  "envelopeId": "{ENVELOPE_ID}",
  "status": "sent",
  "statusDateTime": "2026-01-01T12:00:00.0000000Z"
}
```

`{DOCUSIGN_BASE_URI}` is account-specific and returned during authentication — do not hardcode a single base URI. `{ENVELOPE_ID}` from this response is the key stored by our system for all later status checks. `TO VERIFY`: exact request field names/nesting (`documents`, `recipients.signers`, `tabs`), the `status: "sent"` vs. `"created"` (draft) distinction, and how `{DOCUSIGN_BASE_URI}` is obtained (typically from the token/userinfo response).

## Status tracking

Two mechanisms, used together:

- **Primary — event-driven (DocuSign Connect / webhook):** near-real-time, no polling load. Preferred so a client can be notified the moment a document is signed.
- **Fallback — polling:** a scheduled reconciliation job re-checks any non-terminal envelope on an interval (e.g. hourly), covering a missed or failed webhook delivery.

Polling request:

```http
GET https://{DOCUSIGN_BASE_URI}/restapi/v2.1/accounts/{ACCOUNT_ID}/envelopes/{ENVELOPE_ID}
Authorization: Bearer {ACCESS_TOKEN}
```

Illustrative response:

```json
{
  "envelopeId": "{ENVELOPE_ID}",
  "status": "completed",
  "statusChangedDateTime": "2026-01-02T09:15:00.0000000Z",
  "completedDateTime": "2026-01-02T09:15:00.0000000Z"
}
```

Illustrative inbound webhook payload (DocuSign Connect, JSON mode) posted to an agency-controlled endpoint on status change:

```json
{
  "event": "envelope-completed",
  "apiVersion": "v2.1",
  "generatedDateTime": "2026-01-02T09:15:00.0000000Z",
  "data": {
    "accountId": "{ACCOUNT_ID}",
    "envelopeId": "{ENVELOPE_ID}",
    "envelopeSummary": {
      "status": "completed"
    }
  }
}
```

The same notification as a complete HTTP exchange (illustrative — the endpoint path is ours; the signature header name and scheme are `TO VERIFY`, see below):

```http
POST https://{OUR_HOST}/webhooks/docusign
Content-Type: application/json
X-DocuSign-Signature-1: {BASE64_SIGNATURE_OF_RAW_BODY}

{
  "event": "envelope-completed",
  "apiVersion": "v2.1",
  "generatedDateTime": "2026-01-02T09:15:00.0000000Z",
  "data": {
    "accountId": "{ACCOUNT_ID}",
    "envelopeId": "{ENVELOPE_ID}",
    "envelopeSummary": { "status": "completed" }
  }
}
```

Our endpoint answers a verified, processed (or already-processed) notification with:

```http
HTTP/1.1 200 OK
```

A request that fails verification is answered `401 Unauthorized` (or `403`) and its body is discarded.

Fields the integration reads: `data.envelopeId` (to match a stored record) and `data.envelopeSummary.status` (to update it). **Order of handling is mandatory: (1) verify the request's authenticity, (2) only then parse the payload, (3) only then update state.** A request without valid proof is rejected before any parsing. If the scheme is an HMAC signature, it is computed over the **raw request body bytes** exactly as received (verify before JSON parsing or re-serialisation, with a constant-time comparison). `TO VERIFY` against DocuSign's current Connect documentation: the exact authentication mechanism and header name (an HMAC signature header is the expected option), whether the HMAC key is configured per Connect configuration, the exact payload schema, and whether Connect is configured for JSON or its legacy XML format. The verification step itself is not optional while that is being confirmed — do not ship the endpoint without it.

Statuses to track (terminal and non-terminal): `sent`, `delivered`, `completed`, `declined`, `voided`, `expired`.

## Failure handling

Expired/invalid access token:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "errorCode": "INVALID_TOKEN",
  "message": "The access token provided is expired, revoked or malformed."
}
```
→ refresh the token via a new JWT Grant request and retry the call once.

Rate limit exceeded:

```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/json

{
  "errorCode": "RATE_LIMIT_EXCEEDED",
  "message": "Too many requests. Please retry after the reset window."
}
```
→ do not surface a hard failure to the end user; retry with this policy (the numbers are illustrative, tune them against the real limits):

1. If the response carries `Retry-After` or `X-RateLimit-Reset`, wait until the time it indicates before the next attempt.
2. Otherwise use exponential backoff with jitter, e.g. a 1 s base doubling each attempt up to a 60 s cap, with a random jitter of ±20%.
3. Bound the retries: at most 5 attempts or a 5-minute total deadline, whichever comes first.
4. When retries are exhausted, stop retrying and leave the envelope to the reconciliation (polling) job rather than failing the user's action.

`TO VERIFY`: exact rate-limit thresholds and whether `Retry-After` or `X-RateLimit-Reset` is actually present.

Webhook delivery failure: DocuSign retries for a limited period, but delivery is not guaranteed — this is exactly why the polling fallback above exists; do not treat webhook delivery as the only source of truth.

Idempotent status handling: the same envelope can be reported several times, by the webhook, by a retried webhook delivery and by the polling job, in any order. Rules for updating `data.envelopeSummary.status` of one envelope:

- Deduplicate repeated events; applying a status the record already has is a no-op and must not trigger downstream actions (notifications, document storage) a second time.
- Never let a late or stale response overwrite a newer one: compare the event's timestamp (`generatedDateTime` / `statusChangedDateTime`) with the stored one and ignore anything older. A terminal status is never replaced by a non-terminal one.
- Downstream actions run once per envelope per terminal status, guarded by the stored state.

Declined or voided envelope: a normal terminal state, not a technical error — surface it distinctly from a failed API call (e.g. `status: "declined"` from a poll or webhook, not an HTTP error).

Expired envelope: signer didn't act within the configured expiration window; treat as terminal and requiring a new envelope if signature is still needed, not an automatic resend.

## Open questions / TO VERIFY

- Exact request/response field names and nesting for envelope creation and status queries — confirm against DocuSign's current eSignature API reference before implementation.
- Exact webhook (DocuSign Connect) payload schema, its JSON vs. XML configuration, and its request-signing/authentication mechanism.
- JWT Grant claim set, per-environment auth host names, token lifetime, and one-time consent requirements.
- Exact rate-limit thresholds and the response headers used to signal them.
- Whether embedded signing (agency-hosted signing UI) is needed instead of/alongside email-based signing — this changes the envelope-creation payload.
