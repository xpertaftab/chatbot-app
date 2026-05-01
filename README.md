# Chatbot

A ChatGPT-style chatbot built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, and the **Google Gemini API**. Streams responses token-by-token, supports multi-turn conversation, model selection, dark mode, and is mobile responsive.

> Uses Google Gemini, which has a generous **free tier** — no billing required to get started. Get a key at https://aistudio.google.com/app/apikey.

## Features

- ChatGPT-style UI with streaming responses
- Multi-turn conversation memory
- Model selector (Gemini 2.0 Flash / 2.5 Flash / 2.5 Pro)
- Stop / abort an in-progress response
- Copy assistant replies to clipboard
- Dark mode (follows system preference)
- Mobile responsive
- Replies in whatever language you write in (English, Urdu, Roman Urdu, etc.)

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example env file and add your Gemini API key:

   ```bash
   cp .env.local.example .env.local
   # then edit .env.local and set GEMINI_API_KEY=...
   ```

   Get a **free** key at https://aistudio.google.com/app/apikey.

3. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the repo at https://vercel.com/new.
3. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your key
4. Deploy.

## Project structure

- `src/app/page.tsx` — Chat UI (client component)
- `src/app/api/chat/route.ts` — Gemini streaming endpoint
- `src/app/layout.tsx` — Root layout, fonts, metadata
- `src/app/globals.css` — Tailwind + global styles

## Scripts

- `npm run dev` — start dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — ESLint

## Security notes

- `GEMINI_API_KEY` is read on the server only — it is never exposed to the browser.
- `.env.local` is gitignored; do not commit your real key.
- Rotate your key immediately if it is ever exposed.
