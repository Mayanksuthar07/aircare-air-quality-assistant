# AirCare validation — 29 November 2026

This records implementation checks, not an official competition score or a comprehensive security/accessibility certification.

## Automated checks

- 31 decision and validation tests: AQI boundaries, household sensitivity, budgets, severe-air travel, future/stale readings, sanitized AI context, winter routines, intent routing and expected effects.
- TypeScript validation and production compilation.
- HTTP smoke check: public page, allowlisted provider redirect, fresh live AQI, guided answers, malformed inputs, cross-origin rejection, body limits, urgent guidance before data access, stale AI context rejection and request rate limiting.
- GitHub Actions runs the unit tests, TypeScript check and build on main.

## Browser checks

- Current model data loads; timestamps distinguish data validity from fetch time.
- City comparison and explicit sample scenarios work.
- Household sensitivity, commute and budget update the recommendations.
- Checklist buttons update progress; copying/exporting produces the plan.
- Expected effects remain visible without expanding explanations.
- Winter routine expands and guided winter questions return relevant responses.
- Tabs support arrow/Home/End navigation; dialogs close with Escape.
- Narrow layout checked without horizontal overflow; status text and touch targets enlarged.
- No browser console errors observed during the tested flows.

## GenAI verification

The code includes Gemini generation with validated browser context. The server validates shape and freshness, not the independent provenance of that context. Credentials are required; a rules-based fallback is not evidence of working GenAI.

After configuring Gemini, run:

```sh
node scripts/ai-smoke.mjs https://aircare-mayank.dearazalea.chatgpt.site
```

This check requires a real `mode: "ai"` response with fresh live data. Do not mark GenAI complete until it passes. The test makes a provider request and may consume its quota.
