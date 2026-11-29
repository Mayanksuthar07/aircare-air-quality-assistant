# AirCare validation — 29 November 2026

This records implementation checks, not an official competition score or a comprehensive security/accessibility certification.

## Automated checks

- 37 decision and validation tests: AQI boundaries, household sensitivity, budgets, severe-air travel, future/stale readings, sanitized AI context, winter routines, intent routing, indoor priorities, community drafts and expected effects.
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
- Family setup tested with children, active travel, cooking fumes and a school community; resulting advice and draft match those selections.
- Homepage question entry preserves the draft in the assistant; keyboard Enter opens it and Escape closes it.
- Community draft copying confirmed; it does not send a message.
- New assistant entry tested at 390px width with no horizontal overflow.
- Smog simulator tested with Home, End and arrow keys; advice changes between clearer and severe samples. Opening a sample retains the fictional-data notice, and returning to live data works.
- Simulator layout checked at 390px with no horizontal overflow; completing all four checklist actions displays completion feedback.
- Short CSS animations and hover/tap feedback are included. Reduced-motion CSS disables nonessential animation and transitions; an operating-system assistive-technology audit was not performed.
- Midnight/daylight themes checked in the browser; pause/resume verified against the computed cloud and background animations. Preferences, plan, simulator and guide remain usable at 390px without horizontal overflow.

## GenAI verification

The code includes Gemini generation with validated browser context. The server validates shape and freshness, not the independent provenance of that context. Credentials are required; a rules-based fallback is not evidence of working GenAI.

After configuring Gemini, run:

```sh
node scripts/ai-smoke.mjs https://aircare-mayank.dearazalea.chatgpt.site
```

This check requires a real `mode: "ai"` response with fresh live data. Do not mark GenAI complete until it passes. The test makes a provider request and may consume its quota.
