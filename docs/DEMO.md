# Two-minute demo script

Record [the public deployment](https://aircare-mayank.dearazalea.chatgpt.site). Live Gemini generation was verified on 29 November 2026 with a fresh Delhi estimate and `mode: "ai"`. The final interface, mobile layout and 3D controls have been checked; see VALIDATION.md.

1. **0:00–0:20 — City and problem.** “AirCare helps urban families turn air-quality numbers into practical daily decisions. This is my entry for PromptWars Main Challenge 06.” Choose Delhi on Today and show the live model estimate and timestamp. Explain that US AQI differs from CPCB AQI.
2. **0:20–0:40 — Context.** Select Build my family’s plan. Choose Family with children, walking/cycling, a no-cost budget, Cooking fumes, and School community. Select Show my personalized plan.
3. **0:40–1:00 — Explainable decisions.** Show the visible expected effects, expand the winter-smog routine, and open the hourly forecast table. Explain that the lowest forecast hour is not automatically safe.
4. **1:00–1:20 — Interactive city.** Return to Today: the city is visible in the hero. Drag the 3D city or select Rotate scene, then reset the view. Show the current weather and its automatically selected atmosphere, then demonstrate the motion pause control. Explain that the city is decorative, the weather effect follows the API weather code, and AQI comes from a separate dataset.
5. **1:20–1:40 — Gemini assistant.** Open the assistant, explicitly opt in to sending the current question and context to Google, and ask “How should my child travel to school today?” Show the generated-answer label. If the request falls back because of provider availability or quota, describe that answer as guided and rerun the live AI check before recording a GenAI demonstration.
6. **1:40–2:00 — Practical finish.** Show the “Instead of / Try this / expected effect” choices. Copy the school community draft, mark a plan step done, and download the plan. Mention validation, no stored health profile, and key handling on the server.

Record the deployed page, keep browser notifications and private tabs out of frame, and upload as an unlisted YouTube video or a Drive file with appropriate viewing access. The video itself should not be committed to Git because of the 10 MB repository limit.
