# 🦉 Otto – Your Germany Guide (v2.0.0)

An **offline-first, privacy-focused** React + Capacitor (Android) guide that walks newcomers (students, workers, and visitors) through German administrative life — no accounts, no tracking, and no API keys required.

## Features

- **Persona-Based Journeys**: Tailored step-by-step plans for **Students**, **Workers**, and **Visitors** — covering *Anmeldung*, *Steuer-ID*, *Krankenversicherung*, *Bankkonto*, *SCHUFA*, *Uni-Einschreibung*, *Jobsuche*, and **Residence Permit (*Aufenthaltstitel / Ausländerbehörde*)**.
- **Interactive Checklists**: Track documents per step with auto-sync from the encrypted Document Vault.
- **Smart Deadlines**: Tracks legal windows (such as the 14-day *Anmeldung* rule and 90-day *Aufenthaltstitel* window) and automatically marks completed steps as done.
- **Encrypted Document Vault**: Compresses and encrypts files locally in IndexedDB with **PBKDF2 (210k) + AES-256-GCM**, brute-force lockout, auto-lock on backgrounding, delete confirmation, and vault reset.
- **Office Roleplay & Voice Practice**: Rehearse German office conversations offline with side-by-side translations, German **text-to-speech (🔊)**, and **speech-to-text (🎤)** input.
- **German Vocabulary Cards**: Essential bureaucratic terms with phonetics, examples, and German TTS playback.
- **Offline Assistant**: Built-in multilingual Q&A assistant supporting all 6 languages (`en`, `ar`, `tr`, `hi`, `uk`, `es`) with full **Arabic RTL** support and persistent language selection.
- **Official Links & Nearby Offices**: Direct links to municipal portals and optional Google Maps search for nearby offices.

## Getting Started

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Run unit tests (Node built-in test runner)
npm run build    # Production web build
```

## Android (Capacitor)

See [PLAYSTORE.md](./PLAYSTORE.md) for signing, Play Console checklist, and release instructions.

```bash
npm run cap:sync          # Build web assets & sync to android/
npm run cap:android       # Open in Android Studio
npm run cap:run:android   # Run on connected device/emulator
```

## License

MIT
