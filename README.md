# Kural Register

Voice-first growth register for Anganwadi workers. Speak a measurement in Tamil or English, hear it read back, confirm by voice, and the entry is saved on the device.

## Run

    docker compose up --build

Open http://localhost:8080 in Chrome or Edge. No API keys needed.

## How it works

- Speech in and out use the browser Web Speech API.
- `parser.js` turns spoken text into name, age, weight and height with plain code, including number words and Tamil digits. No language model does any arithmetic.
- Values outside a rough age range are never saved silently. The app asks aloud, for example "8.2 or 18.2?". Ranges are demo values, not medical standards.
- Entries are stored in the browser. The Offline toggle simulates connectivity: entries made offline show "waiting to sync" and flip to "synced" when you go online. There is no real backend yet.
- Typing and a sample-sentence button work when speech is unavailable.

## Test the parser

    node test.js
