# Being Rich Assistant Client

Next.js (App Router + TypeScript) UI client for:

- Ticker search
- Daily history line chart
- Local watchlist persistence

## Requirements

- Node.js 20+ (Node 22 recommended)
- Running backend API from `being-rich-assistant`

## Environment

Create `.env.local` in this folder:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

## Run

Install dependencies:

```bash
npm install
```

Start dev server:

```bash
npm run dev
```

Open http://localhost:3000.

## Notes

- Watchlist is stored in browser `localStorage` only.
- The chart uses `/api/v1/market/history` close prices from the backend.
