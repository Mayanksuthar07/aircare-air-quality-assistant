# Submission preparation

Challenge: **Main Challenge 06 — Urban Air Quality Assistant**
Project name: **AirCare — your clean-air companion**

## Changes/updates field (under 1,024 characters)

Built AirCare, an Urban Air Quality Assistant for Indian households. It combines Open-Meteo/CAMS model estimates and a 24-hour forecast with explainable plans based on household sensitivity, commute, budget, and preferred outdoor hours. The redesigned Today, My plan, Explore, and Air guide sections offer one-tap profiles, live city comparisons, indoor-air tips, travel and community actions, sample scenarios, and copy/download checklists. It explicitly identifies the US EPA AQI scale and does not misrepresent model estimates as local sensor measurements. The responsive interface supports keyboard navigation and accessible forecast tables. Strict data validation, server input limits, timeouts, caching, and automated tests cover core decision and error paths. Optional Gemini integration adds contextual explanations, with an honestly labeled guided fallback.

## GenAI services field — choose the truthful version

**Before live Gemini is configured and verified:**
OpenAI Codex was used to implement the application, develop and run tests, debug the interface, and prepare documentation. The application includes a server-side Google Gemini integration for contextual air-quality explanations, but it is not active without deployment credentials. The running fallback is deterministic and clearly labeled rules-based; it is not presented as generated AI.

**After a live Gemini response is verified:**
OpenAI Codex was used for implementation, tests, debugging, and documentation. Google Gemini is used server-side to explain the user's air-quality plan and answer questions about commute, indoor air, and daily routines. The model receives the displayed AQI estimate, validated for shape and freshness, selected preferences, and a server-computed plan. Keys stay on the server; users opt in to sending context to Google. Deterministic rules provide core decisions and a clearly labeled fallback when AI is unavailable.

## LinkedIn draft — review before posting

I built AirCare for PromptWars Main Challenge 06: Urban Air Quality Assistant.

The goal: help urban households turn air-quality numbers into practical choices. AirCare adapts advice to commute, budget, household sensitivity, and preferred outdoor hours. It includes forecasts, indoor-air tips, community actions, and explanations of why each step helps.

I used OpenAI Codex to build and test the application. One design choice I focused on: being clear about data limits. AirCare labels model estimates and sample scenarios, identifies the AQI scale, and never treats a lower forecast as automatically safe.

Try it: [insert verified live URL]
Code: [insert public repository URL]

#PromptWars #BuildWithAI #AirQuality #ResponsibleAI

## Final checks

- Public project repository URL (not the account profile).
- Exactly one remote branch, main; repository under 10 MB.
- Live deployment opens without account access restrictions.
- README covers vertical, approach, running instructions, assumptions, and AI status.
- Live Gemini response verified before selecting the second AI-usage paragraph.
- Demo video uploaded and accessible; insert its real URL.
- LinkedIn draft reviewed and posted; insert the post URL.
- Submission fields checked before consuming one of the three attempts.
- Deadline stated by the organizer: 29 November 2026, 11:59 PM IST.

No competition form is submitted by this project setup. Posting or submitting requires the participant's review of the final URLs and claims.
