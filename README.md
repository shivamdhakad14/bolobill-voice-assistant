# BoloBill — Bills by Voice

Voice-first prototype for checking a sample electricity bill and creating a demo reminder. Built with React and Vite; uses browser Speech Recognition and Speech Synthesis where supported.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints. For microphone permissions, use localhost or HTTPS and allow microphone access. Chromium-based browsers generally have the best Web Speech API support.

## Run with Docker

```bash
docker compose up --build
```

Then open http://localhost:3000.

## Demo path

1. Tap the microphone and say: `Mera electricity bill kitna hai?`
2. Hear and see the sample amount and due date.
3. Say: `Kal subah yaad dila dena.`
4. The reminder card appears. You can also use the quick-action buttons.

## Limitations

- Uses sample bill data; no real utility account connection.
- Reminders are stored in app state and are not persistent notifications.
- Payment is not connected or performed.
- Speech recognition and voice output depend on browser/device support and available voices.
- No API keys or backend are required for startup.
