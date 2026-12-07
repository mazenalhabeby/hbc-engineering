# API Reference

Four `POST` endpoints under `/api/*`. They are called by the site's own forms; there is no public API and no authentication. Responses are JSON (one exception: the homepage quote form posted without JavaScript gets a redirect, see `/api/contact`).

Common behaviour for **every** endpoint:

| Concern | Behaviour |
|---|---|
| Origin | A browser `Origin` header from another site → **403** (blocks cross-site form posts). No `Origin` → allowed |
| Content type | Only the types the endpoint reads (`multipart/form-data` / `application/x-www-form-urlencoded`, or `application/json` for corporate and the quote form); anything else, e.g. `text/plain`, → **415** |
| Body size | No `Content-Length` → **411**; above the limit → **413** (100 KB; 20 KB newsletter; 26 MB apply: files are capped at 25 MB together because Amazon SES refuses emails over 40 MB). Checked before the body is read |
| Honeypot | A filled hidden `website` field → **400** `Invalid submission` (contact, newsletter) |
| CAPTCHA | If `TURNSTILE_SECRET_KEY` is set, the form must include `cf-turnstile-response`; missing/invalid/unverifiable → **400**. Unset → skipped |
| Rate limit | **5 requests / hour / IP** and **3 / hour per recipient email**, else **429** `Too many requests. Please try again later.` (in-memory, resets on restart). The IP is `cf-connecting-ip`, else `x-real-ip`, else the right-most `X-Forwarded-For` entry (the one our proxy added; entries left of it are client-controlled) |
| Text fields | Trimmed, control characters removed (CR/LF never allowed in single-line fields), length-capped |
| `locale` | Optional. One of `en de fr it da no nl`; the visitor confirmation email is sent in that language. Unknown/missing → `en`. Emails to the HBC team are always English |
| Errors | `{ "error": "<message>" }`. A **500** is always generic (`An unexpected error occurred. Please try again later.`); `details` is added only when `NODE_ENV=development` |

Two emails are sent per successful request: a notification to the HBC team (reply-to = visitor's name and address) and a confirmation to the visitor. Exception: homepage quote requests send only the team notification.

---

## `POST /api/contact`

Serves two forms. A request with a `requestType` field is the **homepage quote form**; anything else is the **legacy contact form**.

### Homepage quote form (`components/home/QuoteForm.tsx`)

`application/json` (sent by `fetch`), or `application/x-www-form-urlencoded` when JavaScript is off.

| Field | Required | Max | Notes |
|---|---|---|---|
| `name` | ✅ | 120 | |
| `company` | ✅ | 160 | |
| `email` | ✅ | 254 | validated, lowercased |
| `phone` | ✅ | 40 | |
| `requestType` | | | one of `REQUEST_TYPES` in `lib/quoteOptions.ts`; missing → first option |
| `sites` | | | one of `SITES`; missing → first option |
| `service` | | | one of `SERVICES`; missing → first option |
| `message` | | 5000 | newlines kept |
| `locale`, `website` | | | see above |

* The form and the schema (`lib/schemas/quote.ts`) read the same option lists, so the server only accepts values the form offers.
* No CAPTCHA: the form has no Turnstile widget; honeypot, origin check and rate limits apply.
* Without JavaScript (plain form post with `Accept: text/html`) the response is a **303** back to `#quote` on the page the form was posted from (same site only), on success and on error alike.
* Office email subject: `New Quote Request: <requestType> - <company>`; it lists request type and number of sites.

```json
200 { "success": true, "message": "Message sent successfully" }
400 { "error": "Company is required" }
400 { "error": "Please choose a valid request type" }
```

### Legacy contact form (`components/ContactForm.tsx`)

`multipart/form-data`

| Field | Required | Max | Notes |
|---|---|---|---|
| `name` | ✅ | 120 | |
| `email` | ✅ | 254 | validated, lowercased |
| `consent` | ✅ | | must be exactly `on` |
| `company` | | 160 | |
| `phone` | | 40 | |
| `service` | | 120 | shown in the email subject |
| `message` | | 5000 | newlines kept |
| `locale`, `website`, `cf-turnstile-response` | | | see above |

Recipient: `CONTACT_RECIPIENT_EMAIL` (default `office@hbc-engineering.com`). From: `SMTP_FROM_CONTACT`. The legacy contact form also mails the visitor a confirmation; the quote form does not (it has no CAPTCHA, so it must not mail addresses it was given).

```json
200 { "success": true, "message": "Message sent successfully" }
400 { "error": "Missing required fields: name and email" }
400 { "error": "Please enter a valid email address" }
400 { "error": "You must agree to be contacted" }
```

## `POST /api/newsletter`

`multipart/form-data`: `email` ✅, `locale`, `website`, `cf-turnstile-response`.

Recipient: `NEWSLETTER_RECIPIENT_EMAIL`. The office receives the address to add to the list; the subscriber receives a welcome email. (There is no mailing-list integration: adding to a list is manual.)

```json
200 { "success": true, "message": "Thank you for subscribing to our newsletter!" }
400 { "error": "Email is required" }  |  { "error": "Please enter a valid email address" }
```

## `POST /api/corporate`

`application/json` (meeting request)

| Field | Required | Max |
|---|---|---|
| `name` ✅, `email` ✅ | | 120 / 254 |
| `consent` ✅ | | `true`, `"on"` or `"true"` |
| `company`, `phone`, `topic`, `size`, `date`, `time` | | 160 / 40 / 160 / 60 / 40 / 40 |
| `message` | | 5000 |
| `locale`, `cf-turnstile-response` | | |

Recipient: `CORPORATE_RECIPIENT_EMAIL`.

```json
200 { "success": true, "message": "Meeting request sent successfully" }
400 { "error": "Invalid request body" }                       // malformed JSON
400 { "error": "You must agree to the privacy policy" }
```

## `POST /api/apply`

`multipart/form-data` (job application)

| Field | Required | Notes |
|---|---|---|
| `name`, `email`, `phone` | ✅ | |
| `cv` | ✅ | one file: `pdf`, `doc`, `docx` |
| `files` | | up to **5** additional files: `pdf doc docx png jpg jpeg zip` |
| `phoneCountryCode`, `profile`, `addressStreet`, `addressLine2`, `addressCity`, `addressRegion`, `addressPostal`, `addressCountry`, `coverLetter`, `signature` | | `profile` must be an http(s) URL, otherwise it is dropped |
| `position` | | job title; HR receives this (English) |
| `slug` | | job slug (`[a-z0-9-]` only); used for the application ID and to localize the title in the applicant's email |
| `locale`, `cf-turnstile-response` | | |

Every file is checked **on the server**: allowed extension, ≤ **10 MB** each. File names are sanitised before being used as attachment names.

Recipient: `APPLICATION_RECIPIENT_EMAIL` (default `careers@hbc-engineering.com`) with the files attached. From: `SMTP_FROM`.

```json
200 { "success": true, "message": "Application submitted successfully", "applicationId": "industrial-mechanic-1794766807535" }
400 { "error": "Missing required fields: name, email, or phone" }
400 { "error": "CV is required" }
400 { "error": "File type not allowed: .exe" }
400 { "error": "Each file must be 10MB or less" }
400 { "error": "Up to 5 additional files are allowed" }
```

`applicationId` is the same ID printed in both emails; the apply form passes it to the thank-you page.

---

## Testing the endpoints

```bash
# validation (nothing is sent)
curl -i -X POST localhost:3000/api/contact -F name=A -F email=a@b.co        # 400 consent

# full flow without real email: run the sink, point the app at it
node scripts/smtp-sink.mjs /tmp/mails &
SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_USER=u SMTP_PASSWORD=p npm run dev
curl -X POST localhost:3000/api/contact -F name=Ann -F email=ann@example.com -F consent=on -F locale=de
ls /tmp/mails            # two .eml files; the confirmation is in German
```

Automated coverage: `tests/routes.test.ts` (handlers with a mocked transport) and `scripts/smoke.mjs` (real server + sink).
