# Architecture

## System diagram

```mermaid
flowchart LR
  Browser["React client<br/>Router · Redux · Axios"]
  Vite["Vite dev proxy<br/>/api · /ws"]
  API["Express REST API"]
  Hub["WebSocket hub<br/>replay since seq"]
  Engine["Match simulator<br/>EventEmitter"]
  Services["Ask · moderation<br/>commentary · scoring"]
  Mongo[("MongoDB")]
  LLM["Optional OpenAI-compatible LLM"]

  Browser -->|REST| Vite
  Browser <-->|WebSocket| Vite
  Vite --> API
  Vite <--> Hub
  API --> Mongo
  API --> Services
  Engine -->|transactional ball + state| Mongo
  Engine -->|ball events| Hub
  Engine -->|ball events| Services
  Services <--> Mongo
  Services -. optional request .-> LLM
```

In production, the frontend uses `VITE_API_URL` and `VITE_WS_URL` instead of
the Vite development proxy. The backend's `CORS_ORIGIN` must allow the deployed
frontend origin for direct browser REST requests.

## Request and event flow

1. The client loads the match list, ball history, chat history, and leaderboard
   over REST.
2. The client connects to `/ws` with `matchId`, `since` (last sequence), and
   `chat=1`. The hub replays stored balls after that sequence before delivering
   live events.
3. The match engine persists each ball and its next state in one MongoDB
   transaction, then emits the ball to WebSocket clients and scoring/commentary
   services.
4. Authenticated fans submit predictions, chat messages, and questions through
   the match REST routes. The API validates access tokens and enforces
   moderation/rate limits where applicable.
5. Over completion scores predictions; the leaderboard aggregates prediction
   points from MongoDB. Its REST response contains the top four and, for an
   authenticated player, that player's own rank. A WebSocket notification
   refreshes the standings after each scoring update.

## Data model

| Collection | Main fields | Purpose |
| --- | --- | --- |
| `Ball` | `matchId`, unique `seq`, `game`, `innings`, `over`, batter/bowler, outcome, runs, score snapshot, `next`, commentary | Recent delivery history and replay source; keeps the current and previous game |
| `MatchState` | unique `matchId`, mixed `state` | Latest simulator state used to resume the match |
| `User` | name, unique email, password hash, role, refresh-token hash | Fan/admin identity and authentication |
| `Prediction` | user, game, innings, over, bucket, points, scored | One prediction per user per over; compound unique index prevents duplicates |
| `Chat` | match, user, display name, text, timestamp | Persistent fan messages |

## Exact external identifiers

- Health: `GET /api/health`
- Match routes: `/api/matches`, `/api/matches/:id/balls`,
  `/api/matches/:id/predictions`, `/api/matches/:id/leaderboard`,
  `/api/matches/:id/chat`, `/api/matches/:id/ask`, and
  `/api/matches/:id/simulate`
- Auth routes: `/api/auth/signup`, `/api/auth/login`, `/api/auth/refresh`,
  `/api/auth/logout`, and `/api/auth/me`
- WebSocket path: `/ws`; event names: `ball`, `chat`, `commentary`, `leaderboard`
- Ask intent names: `top_scorer`, `top_wickets`, `score`, `run_rate`, `none`;
  internal player result: `player_runs`

## Trade-offs and limits

- **Single demo match:** `MATCH_ID` is fixed to `demo`; this is a simulator,
  not a multi-match feed from a live cricket provider.
- **Transactions:** ball and state persistence use MongoDB transactions, so
  local MongoDB must run as a replica set.
- **Single-process events:** the event emitter and WebSocket hub are in-memory.
  Multiple backend instances need shared pub/sub (and a deployment strategy for
  replay/live ordering) before horizontal scaling.
- **Sequence replay:** the durable `seq` supports reconnect catch-up; the API
  returns matching balls after `since`, bounded by the current and previous
  game. Older ball documents are pruned at startup and when a new game begins;
  predictions and chat are retained.
- **Authentication storage:** the browser keeps the access token in
  `sessionStorage`. This avoids persistence across browser sessions but does
  not protect tokens from same-origin script execution.
- **Optional LLM:** LLM calls use a configurable OpenAI-compatible endpoint and
  timeout. Match answers come from stored ball facts, not free-form generated
  scores; AI features are unavailable or fall back when LLM settings are
  omitted.
