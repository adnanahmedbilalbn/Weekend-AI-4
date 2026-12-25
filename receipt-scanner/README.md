# ReceiptScan — AI Receipt Scanner & Budget Tracker

A full-stack web app that scans receipts with Google Gemini Vision, tracks spending by category, and answers budget questions via an AI chat assistant.

## Tech Stack

- **Next.js 14** (App Router)
- **Tailwind CSS** + **shadcn/ui**
- **Supabase** (PostgreSQL + Storage)
- **Google Gemini 1.5 Flash** (Vision + Text)
- **Recharts**

## Features

- **Receipt Upload** — drag-and-drop, file picker, or camera capture
- **AI Extraction** — merchant, date, total, line items, and category
- **Dashboard** — monthly totals, category bar chart, recent receipts
- **Budget Chat** — natural language queries with streaming AI responses
- **Demo Mode** — 10 pre-loaded sample receipts, works without Supabase

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes (for AI) | Google AI Studio API key |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-side Supabase key |
| `NEXT_PUBLIC_DEMO_MODE` | No | Set `true` to force demo mode |

**Demo mode** activates automatically when Supabase is not configured, or when `NEXT_PUBLIC_DEMO_MODE=true`.

### 3. Set up Supabase (optional)

Run `supabase/schema.sql` in the Supabase SQL Editor to create the `receipts` table, RLS policies, and storage bucket.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|---|---|
| `/dashboard` | Spending summary, category chart, recent receipts |
| `/upload` | Receipt upload and AI scanning |
| `/chat` | AI budget assistant |

## API Routes

| Route | Method | Description |
|---|---|---|
| `/api/scan-receipt` | POST | Scan receipt image with Gemini Vision |
| `/api/chat` | POST | Stream AI chat response |
| `/api/receipts` | GET/POST | List/create receipts (Supabase mode) |

## Design

Clean white dashboard with navy (`#1B365D`) and forest green (`#2D6A4F`) as the two primary accent colors. Card-based, mobile-first layout.
