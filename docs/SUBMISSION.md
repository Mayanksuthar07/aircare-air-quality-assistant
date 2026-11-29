# Submission preparation

Challenge: **Main Challenge 06 — Urban Air Quality Assistant**
Project name: **AirCare — your clean-air companion**

## Changes/updates field (under 1,024 characters)

Built AirCare for families and communities navigating winter smog. Search cities worldwide or use an opt-in approximate device location for current Open-Meteo/CAMS AQI, particles and weather, with source and valid/checked timestamps. Refresh fetches fresh API data; visible pages recheck automatically. Weather codes and day/night data drive original animated backgrounds around an interactive 3D city. The simple Today/My plan flow keeps household, commute, budget, indoor-source and community preferences on demand. Plans explain alternatives and expected effects, with winter routines, indoor-air tips and community drafts. Data limits and US EPA AQI are clearly stated. Validation covers data, location, privacy and planning logic. Server-side Gemini uses explicit opt-in and a labelled fallback; real generation was verified on the public site.

## GenAI services field

OpenAI Codex was used for implementation, tests, debugging and documentation. Google Gemini (`gemini-3.5-flash-lite`) runs server-side to explain the user's air-quality plan and answer questions about commute, indoor air and daily routines. Live generation was verified on 29 November 2026 against the public deployment: `scripts/ai-smoke.mjs` returned `mode: "ai"` using a fresh Delhi estimate. Gemini receives the displayed estimate, validated for shape and freshness, selected preferences and a server-computed plan. Keys stay on the server; users opt in to sending context to Google. Deterministic rules provide core decisions and a labeled fallback when AI is unavailable.

## LinkedIn draft — review before posting

I built AirCare for PromptWars Main Challenge 06: Urban Air Quality Assistant.

The goal: help urban households turn air-quality numbers into practical choices. AirCare adapts advice to commute, budget, household sensitivity, and preferred outdoor hours. It includes forecasts, indoor-air tips, community actions, and explanations of why each step helps.

I used OpenAI Codex to build and test the application, and Google Gemini powers optional explanations with explicit user opt-in. One design choice I focused on: being clear about data limits. AirCare labels model estimates, identifies the AQI scale, and never treats a lower forecast as automatically safe.

Try it: https://aircare-mayank.dearazalea.chatgpt.site
Code: https://github.com/Mayanksuthar07/aircare-air-quality-assistant

#PromptWars #BuildWithAI #AirQuality #ResponsibleAI

## Final checks

- Public project repository URL (not the account profile).
- Exactly one remote branch, main; repository under 10 MB.
- Live deployment opens without account access restrictions.
- README covers vertical, approach, running instructions, assumptions, and AI status.
- Live Gemini response verified on the public deployment on 29 November 2026; rerun the AI smoke check if credentials or runtime configuration changes.
- Final simplified navigation and decorative 3D city checked in-browser before recording; see VALIDATION.md.
- Demo video uploaded and accessible; insert its real URL.
- LinkedIn draft reviewed and posted; insert the post URL.
- Submission fields checked before consuming one of the three attempts.
- Deadline stated by the organizer: 29 November 2026, 11:59 PM IST.

No competition form is submitted by this project setup. Posting or submitting requires the participant's review of the final URLs and claims.
