# Krikbuzz Live

A real-time cricket match centre with ball-by-ball updates, fan chat, over
predictions, a leaderboard, and match questions.

## Live deployment

- Frontend: [Krikbuzz Live](https://krikbuzz-live-liard-eta.vercel.app/)
- Public repository: [npm-i-sanju/Krikbuzz-Live](https://github.com/npm-i-sanju/Krikbuzz-Live)

**Deployment status (checked 2026-12-27):** the frontend loads in a fresh
logged-out browser, but `GET /api/matches` currently returns HTTP 404 from the
Vercel origin. The frontend therefore cannot show live match data or complete
signup until its production `VITE_API_URL` and `VITE_WS_URL` point to a
deployed backend. The backend API deployment URL is not configured in this
repository. Do not treat the live app as fully verified until that is fixed
and checked again.

## Requirements

- Node.js 22.12 or later
- MongoDB running as a replica set (the match engine persists each delivery
  with a transaction)
- An OpenAI-compatible LLM endpoint is optional

## Local setup

From the repository root, copy the example environment files:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Edit `backend\.env`: set `MONGO_URI`, `ACCESS_TOKEN_SECRET`, and
`REFRESH_TOKEN_SECRET`. Replace both token-secret placeholders with independent
random values. LLM settings and admin credentials are optional. Never commit
the copied `.env` files.

Install dependencies and start each app in a separate terminal:

```powershell
Set-Location backend
npm install
npm run dev
```

```powershell
Set-Location frontend
npm install
npm run dev
```

The backend listens on port `8000`. Vite proxies `/api` and `/ws` to it during
development. For production, configure `VITE_API_URL` (ending in `/api`) and
`VITE_WS_URL` (ending in `/ws`) in the frontend host; configure
`CORS_ORIGIN` in the backend with the frontend origin. The Vite `VITE_*`
variables are public browser configuration, never put secrets in them.

## Test logins

There are no committed or pre-seeded shared test-user credentials. Create a
fan account through **Join free**; signup requires a name, email, and password
of at least 8 characters. An optional admin account is created from
`ADMIN_EMAIL` and `ADMIN_PASSWORD` in the backend environment. Do not use or
publish production credentials as demo logins.

## Feature status

| Feature | Source status | Deployment status |
| --- | --- | --- |
| Live scoreboard, over strip, ball feed | Implemented; REST history plus replayable WebSocket stream | Blocked by production `/api/matches` 404 |
| Signup, login, logout | Implemented | Not verified against a deployed API |
| Over predictions and leaderboard | Implemented; one prediction per user per over | Not verified against a deployed API |
| Fan chat | Implemented; authentication, rate limiting, moderation | Not verified against a deployed API |
| Ask the match | Implemented; match-data answers with optional LLM intent classification | Not verified against a deployed API |
| AI commentary | Optional LLM commentary with safe-line validation | Requires LLM configuration; not verified in production |

## API and WebSocket contract

The existing route paths and action/intent identifiers are kept as implemented:

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/api/health` | Public |
| `GET` | `/api/matches` | Public |
| `GET` | `/api/matches/:id/balls?since=<seq>` | Public |
| `POST` | `/api/matches/:id/predictions` | Authenticated |
| `GET` | `/api/matches/:id/leaderboard` | Public |
| `GET` | `/api/matches/:id/chat` | Public |
| `POST` | `/api/matches/:id/chat` | Authenticated |
| `POST` | `/api/matches/:id/ask` | Authenticated |
| `POST` | `/api/matches/:id/simulate` | Admin |
| `POST` | `/api/auth/signup` | Public |
| `POST` | `/api/auth/login` | Public |
| `POST` | `/api/auth/refresh` | Refresh token |
| `POST` | `/api/auth/logout` | Authenticated |
| `GET` | `/api/auth/me` | Authenticated |
| WebSocket | `/ws?matchId=demo&since=<seq>&chat=1` | Public stream |

WebSocket message types are `ball`, `chat`, and `commentary`. Ask-match intent
names are `top_scorer`, `top_wickets`, `score`, `run_rate`, and `none`;
`player_runs` is the internal player-stat result. These identifiers are API
contracts and should not be renamed without coordinating callers.

## AI usage log

| Area | AI use | Guardrails / fallback |
| --- | --- | --- |
| Ask the match | Optional OpenAI-compatible LLM classifies a question into the existing intent names | Answers are computed from stored ball data; keyword classification is the fallback |
| Fan-chat moderation | Optional LLM moderation after the local blocked-word check | Message length and rate limits remain server-enforced |
| Commentary | Optional LLM drafts short commentary for recent deliveries | Lines are checked against delivery facts; template commentary remains available |
| Development | AI assistance was used to build and document the frontend integration | Frontend lint/build and backend tests are run locally; production API is still unverified |

LLM access is disabled unless `LLM_URL`, `LLM_KEY`, and `LLM_MODEL` are
configured on the backend. Never put an LLM key in frontend variables.

## Test log

Last checked 2026-12-27:

| Command | Result |
| --- | --- |
| `cd backend && npm test` | Passed: 15 tests |
| `cd frontend && npm run lint` | Passed |
| `cd frontend && npm run build` | Passed |

The local tests do not prove the public deployment works; see the deployment
status above.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the system diagram, data model,
endpoint contracts, and trade-offs.
