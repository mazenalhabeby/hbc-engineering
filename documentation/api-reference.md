# API Reference

Four `POST` endpoints under `/api/*`. They are called by the site's own forms; there is no public API and no authentication. All responses are JSON.

Common behaviour for **every** endpoint:

| Concern | Behaviour |
|---|---|
| Body size | Rejected with **413** above the limit (100 KB; 20 KB newsletter; 62 MB apply) |
| Honeypot | A filled hidden `website` field → **400** `Invalid submission` (contact, newsletter) |
| CAPTCHA | If `TURNSTILE_SECRET_KEY` is set, the form must include `cf-turnstile-response`; missing/invalid/unverifiable → **400**. Unset → skipped |
| Rate limit | **5 requests / hour / IP** and **3 / hour per recipient email**, else **429** `Too many requests. Please try again later.` (in-memory, resets on restart) |
| Text fields | Trimmed, control characters removed (CR/LF never allowed in single-line fields), length-capped |
| `locale` | Optional. One of `en de fr it da no nl`; the visitor confirmation email is sent in that language. Unknown/missing → `en`. Emails to the HBC team are always English |
| Errors | `{ "error": "<message>" }`. A **500** is always generic (`An unexpected error occurred. Please try again later.`); `details` is added only when `NODE_ENV=development` |

Two emails are sent per successful request: a notification to the HBC team (reply-to = visitor) and a confirmation to the visitor.

---

## `POST /api/contact`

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

Recipient: `CONTACT_RECIPIENT_EMAIL` (default `office@hbc-engineering.com`). From: `SMTP_FROM_CONTACT`.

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
