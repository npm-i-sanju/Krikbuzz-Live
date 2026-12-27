# Krikbuzz Live frontend

React match centre for the live cricket API: score and ball feed, live fan chat,
over predictions, leaderboard, and match questions.

## Run locally

1. Start the backend on port `8000`.
2. Copy `.env.example` to `.env`; keep the variables blank for local development.
3. In this directory, run `npm install` once and then `npm run dev`.
4. Open the Vite URL shown in the terminal.

The Vite development server proxies `/api` and `/ws` to `http://localhost:8000`,
so local development does not need cross-origin requests. For production, set
`VITE_API_URL` to the backend API base URL (for example
`https://example.com/api`) and `VITE_WS_URL` to its WebSocket URL (for example
`wss://example.com/ws`). Configure the backend `CORS_ORIGIN` to include the
frontend origin when the browser calls the backend directly. It accepts a
comma-separated list; local defaults allow `localhost:5173` and `127.0.0.1:5173`.

See the [root README](../README.md) for test login guidance and the
[architecture notes](../ARCHITECTURE.md) for the API and WebSocket contracts.

## Checks

- `npm run lint`
- `npm run build`
