# BoloBill — Voice-First Bill Assistant

BoloBill is a voice-first bill management prototype designed for Indian households. It allows users to check sample electricity bills and set payment reminders using natural speech in Hindi, Hinglish, English, or Marathi.

## Problem

Many people struggle with text-heavy bill management apps, remembering due dates, navigating multiple screens, and understanding billing information. This is especially challenging for elderly users, people with limited digital literacy, and regional-language speakers.

## Solution

BoloBill lets users interact with bill management through voice instead of navigating complicated forms.

### Core prototype flow

1. Ask for an electricity bill using voice.
2. Receive the bill amount and due date verbally and visually.
3. Request a reminder using natural speech.
4. Confirm the reminder and see it added to the dashboard.

## Features

- Voice-first interaction
- Hindi, Hinglish, English and Marathi language selection
- Speech recognition and spoken responses
- Sample bill information
- Voice reminder creation
- Conversation history
- Text fallback
- Responsive mobile-friendly interface
- Docker support

## Tech Stack

React, Vite, JavaScript, Browser Speech Recognition, Speech Synthesis, Docker.

## Run Locally

```bash
npm install
npm run dev
```

## Run With Docker

```bash
docker compose up --build
```

Open `http://localhost:3000`.

## Privacy & Safety

This prototype uses sample billing data and simulated reminders. It does not process real payments or access real utility accounts.

## Future Improvements

- Real electricity provider integrations
- Reliable scheduled push notifications
- Regional-language speech recognition improvements
- Secure bill retrieval
- Payment integration with explicit confirmation
- Offline support for essential interactions

## Status

Hackathon prototype — Round 2.

Built to explore how voice-first interfaces can make everyday digital services more accessible in India.
