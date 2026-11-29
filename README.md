# PaySetu — Saarthi Voice-Guided Services

PaySetu is a working prototype of a voice-guided service interface. Saarthi helps users navigate the app through spoken or typed instructions, visual highlights, and step-by-step prompts.

## Prototype features

- Saarthi assistant interface with voice and text interaction
- Hinglish, Hindi, and English language options (Hinglish is the default)
- Browser speech recognition and text-to-speech where supported
- Guided bill-payment flow for electricity, gas, and mobile recharge
- Guided bus and train ticket-booking flow
- Visual green highlights to point out the next action
- Confirmation screens and simulated payment/booking journeys
- Responsive interface for desktop and mobile screens

> **Prototype note:** Payment and booking flows are demonstrations. The app does not connect to a bank, utility provider, railway, or bus operator and does not process real payments or issue real tickets. Saarthi provides guidance; it does not read or enter OTPs.

## Run locally

Requirements: Node.js 22.12+ (or a compatible current Node.js release) and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. For microphone access, use Chrome or Edge and run on `localhost` or an HTTPS origin. Browser speech recognition availability depends on the browser and device.

## Build for production

```bash
npm ci
npm run build
```

The production-ready static site is generated in `dist/`.

## Run with Docker

Docker and the Docker Compose plugin are required.

Build the image and start the app:

```bash
docker compose up --build
```

Open **http://localhost:3000**.

Stop the app:

```bash
docker compose down
```

The Docker setup uses a multi-stage build: Node.js compiles the Vite/React application, then Nginx serves the generated static files. The Compose file maps host port **3000** to container port **80**. Nginx is configured to serve the React entry point for client-side routes.

No API key or `.env` file is required to start the prototype. The current frontend does not require environment variables for its main screen.

## Repository layout

- `src/App.tsx` — main application interface, service journeys, and Saarthi interaction
- `src/nlu.ts` — local intent and conversational guidance logic
- `src/App.css` and `src/index.css` — application styling
- `Dockerfile` — production image build
- `docker-compose.yml` — one-command local container startup
- `nginx.conf` — production static hosting and SPA fallback
- `.dockerignore` — excludes local dependencies and build output from the Docker context

## Voice and browser permissions

Allow microphone access when the browser asks. Speech recognition is a browser capability and may not be available in every browser, device, or network environment. If voice recognition is unavailable, the text input remains available.

## Development commands

```bash
npm run dev      # Start the Vite development server
npm run build    # Type-check and build the production app
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```
