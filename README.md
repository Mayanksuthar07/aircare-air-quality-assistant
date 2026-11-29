# AirCare — your clean-air companion

**PromptWars · Main Challenge 06: Urban Air Quality Assistant**

AirCare turns city-level air-quality forecasts into practical daily choices for Indian households: how to adapt outdoor activity, reduce indoor pollution sources, commute thoughtfully, and help the neighbourhood. A deterministic planner provides explainable recommendations; an optional Gemini assistant explains the plan in natural language.

## Try it

Deployment address: [AirCare](https://aircare-mayank.dearazalea.chatgpt.site).

Repository: [Mayanksuthar07/aircare-air-quality-assistant](https://github.com/Mayanksuthar07/aircare-air-quality-assistant).

Run locally with Node.js 22.13+ (Node 24 LTS recommended):

```sh
npm ci
npm run dev
```

Open the local URL printed by the server. No API key is required for current air-quality estimates, forecasts, personalized plans, or guided answers.

For a quick evaluation: choose a city, then **Make my family plan → Family with children → Walking or cycling → Cooking fumes → School community**, followed by **Show my personalized plan**. On a high-pollution day, the plan moves active play indoors, suggests less-exposed travel, tackles cooking fumes, and prepares a school pickup note. Return to Today to rotate the decorative 3D city, or open the assistant, opt in to Gemini, and ask “How should my child travel to school today?”

**Live Gemini verified on 29 November 2026:** `scripts/ai-smoke.mjs` passed against the public deployment with a fresh Delhi estimate and returned `mode: "ai"`. The server is configured with `gemini-3.5-flash-lite`.

## Alignment with Main Challenge 06

| Requirement                                        | User-facing behavior                                                                                                                             | Status                                                                   |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| GenAI-powered assistant                            | Server-side Gemini interprets the current question and explains an independently computed plan; explicit opt-in and labeled fallback             | Live Gemini response verified on the public deployment, 29 November 2026 |
| Families and communities                           | Child/older-adult household profiles plus school, workplace and neighbourhood plans and copyable community drafts                                | Implemented                                                              |
| Severe winter smog                                 | AQI-dependent activity guidance and a winter routine covering essential trips, heating and ventilation                                           | Implemented                                                              |
| Low-emission routines and sustainable alternatives | Travel/source-control alternatives with “Instead of”, “Try this” and expected effects                                                            | Implemented                                                              |
| Indoor air quality hacks                           | Budget-aware tips tailored to cooking fumes, dust, smoke or general indoor air                                                                   | Implemented                                                              |
| Location and lifestyle                             | Worldwide city search and opt-in nearby coordinates, household, sensitivity, travel mode, budget, indoor priority, community and preferred hours | Implemented with provider-dependent coverage                             |
| Direct impact explained                            | Every action distinguishes exposure, indoor sources or emissions; no invented numerical savings                                                  | Implemented                                                              |

The public deployment, fresh model-data loading, and runtime Gemini generation were checked separately. See [validation](docs/VALIDATION.md) for the scope of the checks.

## Chosen vertical and persona

**Urban Air Quality Assistant.** The primary persona is an urban Indian household balancing a commute, limited budget, and family members with different pollution sensitivities. Community actions are included for housing societies and school pickup areas.

## Features

- Two focused sections: Today and My plan. Sources and privacy open from the footer; the assistant and preferences open on demand.
- Search cities worldwide by name, with region and country labels for disambiguation. Indian presets remain convenient shortcuts. “Use my location” requests permission only on click and rounds coordinates before requesting nearby conditions.
- The main screen shows current AQI, PM2.5, PM10 and weather. Detailed choices and their effects stay in the family plan.
- Family setup with full controls for household, commute, budget, indoor sources, community and preferred hours.
- Assistant entry on the homepage with a visible guided/AI connection status.
- Household-specific plans, indoor-source preferences, and school/workplace/neighbourhood actions.
- Explicit alternatives and copyable community notes with data provenance, without exposing household details or posting automatically.
- Current US AQI, PM2.5 and PM10 model estimates for searched cities worldwide or an approximate device location, subject to provider coverage.
- Current weather from Open-Meteo: temperature, wind, weather condition and precipitation totals over the API interval. Each dataset shows its own valid time and checked time.
- Independent air/weather requests, cancellation on city changes, forced Refresh, and visible-page automatic refresh. Missing weather never changes AQI or invents a condition.
- Next-24-hour forecast, exact accessible data table, and lowest forecast within the user's preferred daytime window.
- Instant plans based on pollution category, household sensitivity, travel mode, and budget.
- Four action areas: outdoor routine, indoor air, travel, and community; each visibly explains its expected effect, distinguishing exposure from emissions.
- An expandable winter-smog routine covers leaving home, essential trips, and safe indoor heating.
- Larger status text and explicit reading/fetch timestamps make data freshness clear.
- Plan checkmarks, copy-to-clipboard, and a downloadable plain-text plan with source links.
- Explicit upstream outage state and rejection of stale readings.
- A prominent first-screen CSS 3D city with autonomous floating/turning, flowing light ribbons, and drag/rotate/reset controls. It is a decorative illustration, not a representation of measured pollution.
- Short city/cloud entrances, tactile buttons, card hover effects and checklist completion feedback; all nonessential motion respects reduced-motion preferences.
- Automatic weather and day/night themes: clear skies, drifting clouds, fog, rain, snow and storms. Appearance follows the weather API, independently of AQI; a pause/resume control and reduced-motion support remain available.
- Optional server-side Gemini integration with a truthful rules-based fallback.
- Responsive interface, semantic headings, labeled controls, keyboard focus, skip navigation, chart alternative, and reduced-motion support.

## Approach and logic

1. The air endpoint validates a preset city ID or finite coordinates and maps them to a fixed Open-Meteo URL and redirects the browser to the official CORS API. Current US AQI, particles, and hourly US AQI come from CAMS model output. Browser delivery avoids concentrating visitors on the hosting provider’s shared outbound IP.
2. Input validation rejects missing, non-finite, negative, or stale readings. Missing pollutant values remain unavailable, never zero. Hourly gaps are omitted.
3. A pure decision engine applies US EPA categories: 0–50, 51–100, 101–150, 151–200, 201–300, and 301+. Categories are computed from rounded AQI.
4. Children, older adults and explicitly sensitive households receive stricter activity guidance. Hazardous/very unhealthy conditions move exercise indoors. Active travel is not encouraged when the plan calls for reduced exertion. Stated question context (for example, “my child walks to school”) updates the answer context without changing saved selections.
5. Forecast selection excludes past hours, hours beyond the next 24 hours, and hours outside the selected daytime window. The lowest remaining value is described as **lower**, never automatically **safe**.
6. No-cost budgets prioritize source control and cleaning. Other budgets may include properly sized HEPA filtration. Commute advice balances emissions and personal exposure; the app invents no quantified health, AQI, or carbon reduction.
7. Guided answers run locally. When enabled, the optional AI route validates the displayed browser reading for type, supported city, AQI range, forecast bounds, and freshness, then independently computes the plan. The server does not independently verify that reading’s provenance. It explains context; it does not fetch numbers, change settings, prescribe treatment, or execute tools. The plan remains independently visible.

Weather comes from the fixed [Open-Meteo forecast endpoint](https://open-meteo.com/en/docs). Documented WMO codes choose the decorative atmosphere. Missing or stale weather falls back to a neutral appearance; no weather effect is inferred from pollution.

## Generative AI

**Development:** OpenAI Codex was used for implementation, test creation, debugging, and documentation.

**Runtime:** Google Gemini's `generateContent` API runs server-side. The public deployment has **both** `GEMINI_API_KEY` and `GEMINI_MODEL` configured, with model `gemini-3.5-flash-lite`. On 29 November 2026, `scripts/ai-smoke.mjs` confirmed a real `mode: "ai"` response using a fresh Delhi estimate. Keys are never exposed through a `NEXT_PUBLIC_` variable or committed to Git.

The configured model is a stable text-output model with a free tier subject to project eligibility and quotas ([official model reference](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)). The request keeps model sampling defaults and allows up to 2,048 total output/thinking tokens while asking for an answer under 180 words.

For local development, copy `.dev.vars.example` to `.dev.vars`, fill the two values, and restart the server. The file is ignored by Git. For Sites hosting, set them as runtime secrets before deployment.

**Without these values, runtime responses are rules-based, not generated AI.** The interface discloses this. Users explicitly opt in to sending their question, city and selected preferences to Google. Failed/empty/time-out AI responses fall back to a labeled guided answer. Model output is rendered as plain text, not HTML. The successful deployment check establishes that Gemini worked at that time; individual requests remain subject to provider availability and quota.

## Code map

| File                    | Responsibility                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `lib/air.ts`            | Types, validated locations, AQI classification, planner, forecast selection, guided responses |
| `lib/routines.ts`       | Forecast-aware winter-smog routines                                                           |
| `lib/community.ts`      | Reviewable community drafts with provenance and no household details                          |
| `lib/air-data.ts`       | Shared provider URL, strict parser, and browser context validation                            |
| `lib/air-client.ts`     | Browser loading, 15-minute city cache, and provider cooldown                                  |
| `app/api/air/route.ts`  | Allowlisted redirect to the official public data API                                          |
| `app/api/chat/route.ts` | Request validation, rate limits, bounded input, AI prompt and fallback                        |
| `app/page.tsx`          | Main page navigation and overview                                                             |
| `hooks/use-aircare.ts`  | Cancellable requests, fresh data, preferences and checklist state                             |
| `components/`           | Focused forecast, plan, guide, preferences, assistant and decorative 3D city components       |
| `app/globals.css`       | Responsive design and motion preferences                                                      |
| `tests/air.test.ts`     | Decision, boundary, missing-data and safety tests                                             |
| `scripts/api-smoke.mjs` | HTTP contract and rejection checks against a running server                                   |
| `scripts/ai-smoke.mjs`  | Fresh live data and real Gemini generation verification                                       |
| `docs/DEMO.md`          | Short demonstration script                                                                    |
| `docs/SUBMISSION.md`    | Submission field drafts and final checklist                                                   |

The app uses React/TypeScript with Vinext (Next.js-compatible routing) and Cloudflare Workers. The `scripts/` and `worker/` directories include Sites runtime/build support. There is no database, analytics service, or dependency on an AI SDK.

## Validation

```sh
npm test
npm run typecheck
npm run build
# With the dev server running:
node scripts/api-smoke.mjs http://127.0.0.1:5173
# With Gemini configured (makes a provider request):
node scripts/ai-smoke.mjs https://aircare-mayank.dearazalea.chatgpt.site
```

The HTTP smoke check follows the official data redirect and requires a fresh live reading; provider outages intentionally fail that check.

Tests also cover context sanitization, rejection of stale/future AI readings, winter routines, travel intent and distinct impacts. HTTP checks exercise the chat rate limit.

Tests cover fixed redirect destinations, urgent handling before provider access, every category boundary, invalid and stale provider data, null forecast points, time windows, household sensitivity, hazardous-air travel advice, budget differences, fictional-data labeling, profile validation, guided intent routing, and urgent symptom handling. GitHub Actions runs tests, TypeScript checks, and the production build.

## Security and privacy

- API keys remain server-side. The app never saves chat content, health profiles, or precise user locations.
- Open-Meteo receives city-search terms and selected coordinates and the visitor’s network connection information when the browser requests public air or weather data. No household preferences or questions are sent to that provider. Device coordinates are rounded to two decimal places (roughly 1 km in latitude), used only in page memory, and never included in the Gemini prompt. Geolocation permission denial, unavailable positioning and timeouts leave manual search available.
- Fixed upstream URLs and strict coordinate/time-zone validation prevent arbitrary URL fetches. Search output is rendered as text, and no HTML from providers is injected.
- The chat endpoint checks origin, JSON content type, schema, question length (1,000 characters), and streamed request size (8 KB).
- For the server chat API, an 8-requests/minute per-IP limiter and bounded 1,000-entry map provide best-effort per-isolate abuse control. **This is not a distributed quota.** Set provider spending limits; use a durable gateway limit before a large public rollout.
- Browser caches hold at most 20 locations: air for 15 minutes and weather for 10 minutes. Refresh bypasses those caches and browser caching; current data is rechecked about every 10 minutes while visible and online. Stale readings are rejected and provider retry delays are respected. The optional AI uses a validated snapshot of the displayed estimate and a timed server-side Gemini call; it does not repeat the provider request from a shared hosting IP. No automatic retry loop runs.
- No secrets, dependency directories, generated builds, or demo videos belong in the submission repository.
- General environmental guidance cannot diagnose symptoms or determine individual safety. Prompt instructions reduce, but do not eliminate, AI errors.

## Assumptions and limitations

- **US EPA AQI, not Indian CPCB AQI.** Both the interface and exports identify the scale. Values should not be compared directly with a CPCB AQI number.
- Open-Meteo/CAMS supplies model estimates, not live ground-station measurements. Global model resolution is approximately 45 km; neighbourhood conditions can differ.
- AI context is browser-supplied and validated, not independently authenticated. The UI labels generated answers as based on the displayed estimate. No arbitrary text fields from the reading enter the prompt.
- No indoor sensor data is available. The app never claims to know indoor AQI or air-exposure reductions.
- The default is New Delhi. Searched cities use the time zone returned by geocoding; nearby results use the device’s time zone. Forecast windows and labels follow that time zone. City search needs no location permission; “Use my location” requests it explicitly.
- Preferences and checkmarks are held in memory and reset on reload. Guided chat stays on the page. Optional AI sends current context only, without conversation history. Each question is independent.
- Open-Meteo's free service is used for this non-commercial challenge; review its terms before commercial deployment.
- Current readings are provider model estimates; they are not exact street sensors. Refresh can return unchanged values until the provider updates its model.
- The MVP is in English and uses worldwide Open-Meteo/GeoNames city search. Very small settlements or places outside provider coverage may not return usable data. Further localization and assistive-technology audits are future work.

## Sources

- [Open-Meteo air-quality API](https://open-meteo.com/en/docs/air-quality-api) and [Copernicus Atmosphere Monitoring Service](https://atmosphere.copernicus.eu/): data, attribution, model resolution, and forecast limitations.
- [AirNow AQI basics](https://www.airnow.gov/aqi/aqi-basics/): US EPA categories.
- [AirNow air quality and health](https://www.airnow.gov/air-quality-and-health/): activity guidance.
- [EPA indoor air and changing outdoor environments](https://www.epa.gov/indoor-air-quality-iaq/indoor-air-quality-and-changing-outdoor-environments): indoor/outdoor tradeoffs.
- [EPA winter weather and indoor air](https://www.epa.gov/emergencies-iaq/winter-weather-and-indoor-air-quality): heating and ventilation precautions.
- [EPA idle-free schools toolkit](https://www.epa.gov/schools/idle-free-schools-toolkit-healthy-school-environment): community anti-idling actions.
- [Gemini generateContent reference](https://ai.google.dev/api/generate-content): optional runtime AI integration.

Data attribution: Open-Meteo and CAMS. Original UI illustrations use authored SVG and CSS 3D; no downloaded stock imagery or video is bundled.
