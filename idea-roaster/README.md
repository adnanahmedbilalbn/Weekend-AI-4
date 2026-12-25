# Idea Roaster — AI Business Idea Validator

Get your startup pitch roasted by four distinct AI personas — a skeptical VC, devil's advocate, target customer, and startup cheerleader — plus a Judge who scores viability and suggests pivots.

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion
- **Backend:** Express (API proxy — keeps keys off the client)
- **AI:** Claude (Anthropic) + Gemini (Google, free-tier friendly)

## Project structure

```
idea-roaster/
├── client/                 # React SPA
│   └── src/
│       ├── app/            # Root app shell
│       ├── components/
│       │   ├── layout/     # Header, page chrome
│       │   ├── pitch/      # Input form + loading
│       │   ├── results/    # Character cards + judge
│       │   └── ui/         # Reusable primitives
│       ├── constants/      # Static config
│       ├── hooks/          # useRoastFlow state machine
│       ├── services/       # API client
│       ├── styles/         # Global CSS + Tailwind
│       └── types/          # Shared TS types
└── server/                 # Express API
    └── src/
        ├── prompts/        # AI prompt templates
        ├── routes/         # REST endpoints
        ├── services/       # Claude + Gemini adapters
        └── utils/          # JSON parsing + validation
```

## Setup

1. **Install dependencies**

   ```bash
   cd idea-roaster
   npm install
   ```

2. **Configure API keys** — copy `.env.example` to `server/.env`:

   ```bash
   cp .env.example server/.env
   ```

   Add at least one key:

   - `ANTHROPIC_API_KEY` — [Anthropic Console](https://console.anthropic.com/)
   - `GEMINI_API_KEY` — [Google AI Studio](https://aistudio.google.com/apikey) (free tier available)

   Set `AI_PROVIDER=auto` to prefer Claude and fall back to Gemini, or pick `gemini` to stay cost-effective.

3. **Run dev servers** (client + API):

   ```bash
   npm run dev
   ```

   - App: http://localhost:5173
   - API: http://localhost:3001

## API

`POST /api/roast`

```json
{
  "pitch": "Your business idea...",
  "stage": "Just an idea",
  "provider": "auto"
}
```

Returns structured JSON with `razor`, `devil`, `customer`, `believer`, and `judge` sections.

## Production build

```bash
npm run build
npm start
```

The Express server serves the built client from `client/dist`.

## Design patterns used

- **Feature-based folders** — pitch vs results vs shared UI
- **Custom hook state machine** — `useRoastFlow` manages pitch → loading → results
- **Service layer** — API calls isolated from components
- **Adapter pattern** — Claude/Gemini services behind `roast.service`
- **Zod validation** — server validates request + AI response shape
- **Proxy API** — keys never exposed to the browser
