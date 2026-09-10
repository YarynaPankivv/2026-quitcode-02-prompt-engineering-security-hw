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

Fields the integration reads: `data.envelopeId` (to match a stored record) and `data.envelopeSummary.status` (to update it). `TO VERIFY`: exact webhook payload schema, whether Connect is configured for JSON or its legacy XML format, and the mechanism DocuSign uses to sign/authenticate outgoing webhook calls (needed so the receiving endpoint rejects forged requests) — implement signature verification once confirmed.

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
→ back off and retry rather than surfacing a hard failure to the end user. `TO VERIFY`: exact rate-limit thresholds and whether a `Retry-After` or `X-RateLimit-Reset` header is present to drive backoff timing.

Webhook delivery failure: DocuSign retries for a limited period, but delivery is not guaranteed — this is exactly why the polling fallback above exists; do not treat webhook delivery as the only source of truth.

Declined or voided envelope: a normal terminal state, not a technical error — surface it distinctly from a failed API call (e.g. `status: "declined"` from a poll or webhook, not an HTTP error).

Expired envelope: signer didn't act within the configured expiration window; treat as terminal and requiring a new envelope if signature is still needed, not an automatic resend.

## Open questions / TO VERIFY

- Exact request/response field names and nesting for envelope creation and status queries — confirm against DocuSign's current eSignature API reference before implementation.
- Exact webhook (DocuSign Connect) payload schema, its JSON vs. XML configuration, and its request-signing/authentication mechanism.
- JWT Grant claim set, per-environment auth host names, token lifetime, and one-time consent requirements.
- Exact rate-limit thresholds and the response headers used to signal them.
- Whether embedded signing (agency-hosted signing UI) is needed instead of/alongside email-based signing — this changes the envelope-creation payload.
