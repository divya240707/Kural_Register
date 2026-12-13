# Kural Register — Tamil-first nutrition screening and care follow-up

## Live Demonstration

**Project:** Kural Register (குரல் பதிவேடு)
**Team:** Team Maximus

- [Live Application](https://kural-register.onrender.com/)
- [Supervisor Dashboard](https://kural-register.onrender.com/supervisor)
- [Backup Application](https://divya240707.github.io/Kural_Register/)

Kural Register transforms Tamil voice input into structured
Anganwadi records, supports nutrition risk screening, facilitates
referral follow-up, and enables protected cloud demonstration
of worker-to-supervisor reporting.

Built using JavaScript, Web Speech API, WHO growth references,
Progressive Web App technology, Node.js, SQLite and Docker.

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

## Optional Render demo backend
The static GitHub Pages and offline-first local workflow remain independent. On the Node server, enter a **fictional** child name starting with `Demo ` (e.g. Demo Nilan). Complete the usual screening, then choose the record in Demo cloud handoff, confirm fictional data and explicitly upload with the demo access code. The supervisor dashboard at `/supervisor` reads the demo SQLite database only with that code.

Only a random case ID, age, weight, size, screening flag and date are sent. Names, notes, transcripts and care-loop details are not sent. No automatic upload, download, deletion or cloud merge occurs; CSV export still means local export. Local deletion does not delete a previously uploaded example. This is a demonstration-only upload, not a production health-data system.

Local server (Node 22.13+):
```powershell
$env:KURAL_DEMO_TOKEN = "REPLACE_WITH_YOUR_OWN_RANDOM_24_PLUS_CHARACTER_CODE"
node server.js
```
Use http://localhost:8080 and http://localhost:8080/supervisor. Render: use a Docker Web Service from this repository, set the secret environment variable KURAL_DEMO_TOKEN (minimum 24 characters), and health check path /api/health. Never commit the actual secret. The SQLite demo database is **ephemeral** on a free Render service; for durable storage a properly configured disk or external database is required. Use fictional records only.
