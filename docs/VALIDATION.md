# AirCare validation — 29 November 2026

This records implementation checks, not an official competition score or a comprehensive security/accessibility certification.

## Automated checks

- 62 decision, location and validation tests: AQI boundaries, household sensitivity, budgets, severe-air travel, future/stale readings, sanitized AI context, winter routines, intent routing, indoor priorities, community drafts and expected effects.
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

## Live weather and simplified dashboard

- Added a validated, fixed-destination weather API route with independent air and weather loading. Unknown or stale weather selects a neutral appearance; weather never determines AQI.
- Nine weather/client tests cover WMO mapping, missing values, stale/future timestamps, units and API interval, fixed provider URLs, cache expiry, force-refresh bypass, 429 cooldown and aborted-response handling. Total: 49 passing tests.
- Refresh bypasses in-memory and browser caches. Automatic refresh runs while visible and online, about every 10 minutes; manual and automatic refresh preserve household settings and checklist progress.
- Local browser: Delhi and Kochi returned clear weather; Chennai returned overcast, switching the atmosphere to five drifting cloud layers. Pause/resume controls were verified against computed cloud animation state.
- Current AQI and particles, temperature, wind and precipitation are displayed with separate data-valid and fetched timestamps. Weather totals identify the API interval. No claim of exact street-level measurements is made.
- Removed the repeated homepage question form and three duplicated action cards. Today/My plan remain; sources/privacy and detailed forecasts are on demand. Mobile viewport checked at 390px without horizontal overflow.

- Manual Refresh was observed replacing Delhi AQI 227 with 228 and weather 16.5°C with 16.4°C as the provider advanced to the 23:30 IST interval. Checked timestamps include seconds; unchanged provider values are not treated as an error.

## Worldwide search and nearby conditions

- Replaced the fixed-only picker with debounced Open-Meteo/GeoNames worldwide search, region/country labels, keyboard selection, bounded requests and cancellation. Indian presets remain shortcuts.
- Added explicit-click device geolocation. Coordinates are rounded to two decimals, kept in memory, and omitted from the Gemini prompt. Denial, unavailable positioning and timeouts preserve manual search. Successful and failed positioning were tested with injected geolocation fixtures; a real device permission grant was not performed during automated QA.
- Both provider routes accept validated coordinates and IANA time zones while retaining fixed upstream URLs. Browser caches are capped at 20 locations. Forecast selection and timestamps use the location time zone, with a DST regression test.
- HTTP smoke checks passed for preset and global coordinate routes, invalid latitude/longitude rejection and existing chat safeguards. All 62 unit tests and TypeScript validation passed.
- Browser QA loaded London (US AQI 35, 10.7°C, Europe/London time) and Udaipur (US AQI 93, 16.8°C, Asia/Kolkata time) from current providers. Values are observations at test time, not fixed expected readings. Search and nearby control remained usable at 390px without horizontal overflow.
- Worker Permissions-Policy permits geolocation only for the same origin; camera and microphone remain disabled.
