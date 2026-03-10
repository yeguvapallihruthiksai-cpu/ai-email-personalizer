# AI Cold Outreach Email Engine

Production-ready cold outreach email generator: React + TypeScript frontend and Node.js Express backend calling Anthropic Claude (Haiku 4.5). Generates three email variants at once (Aggressive/Direct, Friendly/Conversational, Curiosity-driven) with copy buttons and generation history.

## Features

- **Dark theme UI** — Clean, modern layout with form inputs and side-by-side variant cards
- **Inputs** — Prospect Name, Company Name, Job Title, Industry, Pain Points / Notes
- **Generate** — Calls Anthropic Claude API (`claude-haiku-4-5-20251001`) from the backend
- **Three variants** — Aggressive/Direct, Friendly/Conversational, Curiosity-driven (generated in parallel)
- **Copy** — Each variant has a Copy button
- **History** — Last 5 generations shown at the bottom

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure API key**

   Copy the example env file and add your Anthropic API key:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:

   ```
   ANTHROPIC_API_KEY=your-key-here
   PORT=5000
   ```

   Get an API key at [console.anthropic.com](https://console.anthropic.com/).

3. **Run development**

   Start both the API and the Vite dev server:

   ```bash
   npm run dev
   ```

   - Frontend: [http://localhost:5173](http://localhost:5173)
   - API: [http://localhost:5000](http://localhost:5000)

   The frontend proxies `/api` to the backend, so you don’t need to configure CORS for local dev.

## Scripts

| Command        | Description                          |
|----------------|--------------------------------------|
| `npm run dev`  | Run API + Vite dev server together   |
| `npm run dev:client` | Vite only (port 5173)          |
| `npm run dev:server` | API only with watch (port 5000) |
| `npm run build`| Production frontend build (`dist/`)   |
| `npm run preview` | Serve production build locally   |
| `npm run server` | Run API only (no watch)           |

## Production

1. Set `ANTHROPIC_API_KEY` and optionally `PORT` in your environment.
2. Build the frontend: `npm run build`.
3. Serve `dist/` with any static host; run the API with `npm run server` (or `node server.js`) on your chosen port.
4. Point the frontend to your API (e.g. set `VITE_API_URL` and use it in `fetch`, or use the same host and a reverse proxy for `/api`).

## Tech stack

- **Frontend:** React 18, TypeScript, Vite
- **Backend:** Node.js, Express, `@anthropic-ai/sdk`
- **Env:** `dotenv` (backend reads `.env` for `ANTHROPIC_API_KEY`)
