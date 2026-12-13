# Kural Register — Tamil-first nutrition screening and care follow-up
A hackathon prototype designed for Anganwadi workflows. No official integration or clinical validation is claimed.

## Run
Open the deployed GitHub Pages site in Chrome/Edge, or from the project folder run:
```
python -m http.server 8000
```
Open http://localhost:8000. Voice relies on browser speech recognition and may require network connectivity. Text input, screening, local records, and locally cached application assets are designed to work without connectivity after initial cache setup.

## Workflow
- Tamil/English speech or text → structured fields → readback, correction, and confirmation.
- Deterministic WHO-based growth reference calculations and potential acute nutrition risk screening; age, measurement position, MUAC and reported oedema handling.
- Bilingual printable referral screening handoff (not an official referral or diagnosis).
- Care Loop links eligible screening records to local follow-up tasks without automatically assigning clinical deadlines.
- Confirmed vaccination, antenatal, ration and other appointment dates can be entered manually, or drafted by voice and confirmed using Add. No unvalidated automatic health schedule.
- Ask the main voice or text input: "Show pending referrals", "Show overdue tasks", "Show this week's tasks", "இன்று என்ன செய்ய வேண்டும்?", "இந்த வாரம் என்ன செய்ய வேண்டும்?"
- Worker-reported follow-up statuses are not independent verification that care occurred.
- Local in-app reminder notifications are requested only while the app is open and contain task counts, not names.
- Register CSV export is a manual local export; it is not cloud sync. Care Loop status is stored separately on the same device.

## Safety and privacy
Only fictional records should be used in the hackathon demo. Browser-local storage is not a secure clinical record system. A production deployment requires approved local care protocols, clinical validation against authoritative references, authorisation, consent and appropriate security controls. Earlier demo reminder data remains in its original browser storage, but unverified derived dates are not displayed by the Care Loop.

## Tests
```
node test.js
```
These are code regression checks, not a clinical validation study.
