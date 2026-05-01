# Chatbot

A ChatGPT-style chatbot built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, and the **OpenAI API**. Streams responses token-by-token, supports multi-turn conversation, model selection, dark mode, and is mobile responsive.

## Features

- ChatGPT-style UI with streaming responses
- Multi-turn conversation memory
- Model selector (gpt-4o-mini / gpt-4o / gpt-4.1-mini)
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

2. Copy the example env file and add your OpenAI API key:

   ```bash
   cp .env.local.example .env.local
   # then edit .env.local and set OPENAI_API_KEY=sk-...
   ```

   Get a key at https://platform.openai.com/api-keys.

3. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the repo at https://vercel.com/new.
3. In **Project Settings → Environment Variables**, add:
   - `OPENAI_API_KEY` = your key
4. Deploy.

## Project structure

- `src/app/page.tsx` — Chat UI (client component)
- `src/app/api/chat/route.ts` — OpenAI streaming endpoint
- `src/app/layout.tsx` — Root layout, fonts, metadata
- `src/app/globals.css` — Tailwind + global styles

## Scripts

- `npm run dev` — start dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — ESLint

## Security notes

- `OPENAI_API_KEY` is read on the server only — it is never exposed to the browser.
- `.env.local` is gitignored; do not commit your real key.
- Rotate your key immediately if it is ever exposed.
