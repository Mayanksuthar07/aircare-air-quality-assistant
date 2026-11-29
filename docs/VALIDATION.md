# AirCare validation — 29 November 2026

This records implementation checks, not an official competition score or a comprehensive security/accessibility certification.

## Automated checks

- 40 decision and validation tests: AQI boundaries, household sensitivity, budgets, severe-air travel, future/stale readings, sanitized AI context, winter routines, intent routing, indoor priorities, community drafts and expected effects.
- TypeScript validation and production compilation.
- HTTP smoke check: public page, allowlisted provider redirect, fresh live AQI, guided answers, malformed inputs, cross-origin rejection, body limits, urgent guidance before data access, stale AI context rejection and request rate limiting.
- GitHub Actions runs the unit tests, TypeScript check and build on main.

## Previously completed browser checks

These checks describe the tested flows before the final navigation simplification and new 3D city. They do not establish verification of the new scene.

- Current model data loads; timestamps distinguish data validity from fetch time.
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
- Completing all four checklist actions displays completion feedback.
- Short CSS animations and hover/tap feedback are included. Reduced-motion CSS disables nonessential animation and transitions; an operating-system assistive-technology audit was not performed.
- Midnight/daylight themes checked in the browser; pause/resume verified against the previous cloud and background animations. Preferences, plan and guide remained usable at 390px without horizontal overflow.

## Final interface checks

- Navigation is simplified to Today, My plan and Air guide, with assistant and preferences on demand. Explore, city comparison, the scenario simulator, duplicate sample cards and the homepage preset strip are removed from the final flow.
- The decorative CSS 3D city adds drag, rotate and reset controls with light/dark styling and pause/reduced-motion behavior. Its visual appearance and motion do not represent measured air quality.
- Checked the new scene at 1280px and 390px: no horizontal overflow, rotation changes the view and reset restores it. Moving orbit transforms were observed; pause sets animation state to paused, and resume restores motion. Light and dark scene styling were visually checked.
- The Gemini opt-in is visible above suggested questions; selecting it changes the mode to Gemini AI enabled. Mobile dialog layout remains usable.
- Reduced-motion behavior is implemented in CSS; no operating-system setting was changed during this check.

## GenAI verification

**Passed on 29 November 2026 against the public deployment:** `scripts/ai-smoke.mjs` used a fresh Delhi live estimate and received a real `mode: "ai"` response. The server has Gemini credentials configured with `GEMINI_MODEL=gemini-3.5-flash-lite`.

The server validates browser context for shape and freshness, not independent provenance. This successful provider call is distinct from the rules-based fallback and does not guarantee future provider availability or quota.

To repeat the live check:

```sh
node scripts/ai-smoke.mjs https://aircare-mayank.dearazalea.chatgpt.site
```

This check requires a real `mode: "ai"` response with fresh live data. It makes a provider request and may consume its quota.

## Expanded locations and first-screen redesign

- Expanded the fixed allowlist from 8 to 37 Indian cities. New city coordinates were checked with the official Open-Meteo geocoding API; requests still use the fixed air-quality provider endpoint.
- Three added tests cover canonical city IDs, unique names and coordinate bounds, provider URL confinement for every city, and validated new-city AI context. Total: 40 passing tests.
- Browser checked city/state/NCR search, Trivandrum alias, empty search state, single-result Enter selection, and fresh Noida and Thiruvananthapuram readings.
- At 1280px and 390px, the redesigned first screen displays the 3D city beside or below the air reading. No horizontal overflow was observed, including the longest city name.
- Light/dark appearance, active/paused animation state, action-card explanations and error-free browser console were checked locally. The city remains explicitly decorative and independent of AQI.
