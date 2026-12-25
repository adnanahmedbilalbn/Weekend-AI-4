# Plain English Legal Translator

Upload a legal PDF (lease, contract, ToS, NDA, employment agreement) and get each clause explained in plain English with risk highlighting. Ask follow-up questions in context.

**Disclaimer:** This tool provides general information only. It is not legal advice. Consult a qualified lawyer for legal matters.

## Stack

- **Client:** React (Vite), Tailwind CSS, PDF.js
- **Server:** Express, Claude API (Anthropic)

## Setup

1. Install dependencies from the project root:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.example server/.env
   ```

   Add your `ANTHROPIC_API_KEY` to `server/.env`.

3. Run dev (client on `:5174`, API on `:3002`):

   ```bash
   npm run dev
   ```

4. Open [http://localhost:5174](http://localhost:5174)

## Production

```bash
npm run build
npm start
```

The server serves the built client from `client/dist`.

## Features

- Drag-and-drop PDF upload with PDF.js text extraction
- Claude auto-detects document type and splits into logical clauses
- Color-coded risk levels (green / yellow / red)
- Two-column results: clause list + detail panel
- Floating chat with suggested questions and full document context
