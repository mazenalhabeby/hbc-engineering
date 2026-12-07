# Careers system

How job listings and applications work. (This replaces the old `CAREERS_SETUP.md` and `CAREERS_BEST_PRACTICES.md`; they remain in git history.)

## Pieces

| Piece | Where |
|---|---|
| Listing page | `app/(legacy)/[locale]/careers/page.tsx`: reads titles/summaries from `messages → careers.jobs.<slug>` |
| Job detail page | `app/(legacy)/[locale]/careers/[slug]/page.tsx`: pre-rendered per language; unknown slug → 404; per-job SEO title/description |
| Job content | English data + fallback: `app/(legacy)/[locale]/careers/jobsData.ts`. Translations: `messages/*.json → careers.jobs.<slug>` |
| Apply form | `app/(legacy)/[locale]/careers/[slug]/apply/` (`page.tsx`, `schema.ts`, `_components/`) |
| Thank-you page | `app/(legacy)/[locale]/careers/thank-you/` |
| Endpoint | `POST /api/apply` (see [api-reference.md](./api-reference.md)) |
| Emails | `lib/server/email/apply.ts` |

## Flow

1. Visitor opens a job (`/de/careers/<slug>`) and clicks **Apply**: the form is in the same language.
2. The form validates in the browser (messages are translated), then posts multipart data: fields, one CV, up to 5 extra files, plus the visitor's `locale`.
3. The server re-validates everything (fields, file types, sizes, rate limits, optional CAPTCHA).
4. Two emails go out through SMTP:
   * **HR** (`APPLICATION_RECIPIENT_EMAIL`, default `careers@hbc-engineering.com`): English, all details, files attached, reply-to = applicant.
   * **Applicant**: confirmation in their language with the localized job title, next steps, and the application ID.
5. The browser redirects to the thank-you page, which shows the same application ID.

Application ID format: `<job-slug>-<timestamp>`, generated once on the server.

## Adding or changing a job

See "Add a New Job Listing" in [CONTRIBUTING.md](../.github/CONTRIBUTING.md): English data in `jobsData.ts` **and** the content in all 7 `messages` files. `npm test` fails if any language is missing job content.

## Configuration

`SMTP_*`, `SMTP_FROM` (From address), `APPLICATION_RECIPIENT_EMAIL`, `CAREERS_EMAIL` (shown in the applicant's email). To try the whole flow without sending real mail use the SMTP sink (see [setup-guide.md](./setup-guide.md#email-testing)).

## Data protection (decision needed)

The site **does not store** applications: they exist only as emails in the HR mailbox (with the CV attached). That keeps the site simple, but it means:

* Retention and deletion of applicant data (GDPR) is handled in the mailbox. Define how long applications are kept and who deletes them.
* The consent texts on the form and the privacy policy must match that practice. The privacy policy is currently English-only and should be reviewed by a qualified person.
* A mailbox is not an applicant-tracking system: if volume grows, consider forwarding into an ATS instead of (or as well as) email.
