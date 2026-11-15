## Summary

<!-- Brief description of what this PR does and why -->

## Changes

-
-
-

## Type of Change

- [ ] New feature (adds functionality)
- [ ] Bug fix (fixes an issue)
- [ ] UI/styling change
- [ ] Refactor (no functional change)
- [ ] Documentation
- [ ] Configuration change
- [ ] Translation update

## Areas Affected

- [ ] Home page
- [ ] Service pages (Industrial / Fire Protection / IT Solutions / Intelligent Building)
- [ ] Careers system (listings / application / emails)
- [ ] Contact / Corporate forms
- [ ] Newsletter
- [ ] Navbar / Footer
- [ ] Translations (i18n)
- [ ] API routes
- [ ] Styling / Design system
- [ ] Build / Deployment
- [ ] Other: ___

## Testing Checklist

- [ ] Tested locally with `npm run dev`
- [ ] Verified on desktop and mobile viewports
- [ ] Checked all affected pages load without errors
- [ ] Tested form submissions (if applicable)
- [ ] Verified email delivery (if API changes; the SMTP sink in `scripts/smtp-sink.mjs` is enough)
- [ ] Checked all 7 locales (if translation changes)
- [ ] `npm run check` passes (lint + typecheck + tests); CI also runs the build, smoke test and Docker build

## Code Quality

- [ ] Tests added or updated for changed behaviour (`tests/`)
- [ ] Internal links use `Link` from `@/i18n/navigation`
- [ ] No `console.log` left in code
- [ ] No secrets or credentials in code
- [ ] New env vars added to `.env.local.example`
- [ ] Translations added to all 7 message files (if applicable)
