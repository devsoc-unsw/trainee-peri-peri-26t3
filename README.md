# DevDash

A 90-second quiz game for the DevSoc booth. A monster chases you: right answers pull you ahead,
wrong ones let it catch up. Last 90 seconds to escape.

No accounts. Players start with a random nickname like `player-4821`. They can change it after a
run or from the title screen. The device remembers the player, so renaming keeps their scores.

The leaderboard opens on **Today** and resets at midnight in Sydney. Each player's best finish
for the selected period counts. Switch to **All time** to see the same rankings used on the
title and result screens. The Today view needs the daily leaderboard API.

The booth and admin pages and the `/admin` routes are still placeholders.

Run `npm test -w client` for state transitions and `npm run lint -w client` for Oxlint and ESLint.
The ESLint baseline records two existing issues, the run page's flags and the API response type's
optional fields. Remove the matching baseline entry when each is migrated.

- `server/`: Express + TypeScript + Prisma (Postgres)
- `client/`: React + Vite + Tailwind + React Router
- `openapi.yaml`: what every endpoint takes and returns

## Prerequisites

- Git
- Node 24, installed with [nvm](https://github.com/nvm-sh/nvm#installing-and-updating):
  `nvm install 24`
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), open and running
- VS Code with the Prisma and Tailwind CSS IntelliSense extensions (optional)

On Windows, use [WSL 2](https://learn.microsoft.com/en-us/windows/wsl/install).

## Setup

```bash
git clone <repo-url> devdash
cd devdash
nvm use
cp .env.example .env
npm install
docker compose up -d

cd server
npx prisma migrate dev   # create the tables
npx prisma db seed       # sample questions, an event and a test player
cd ..

npm run dev
```

The client runs on <http://localhost:5173> and the server on <http://localhost:8787>.

`npm install` may report 3 high severity vulnerabilities in `effect`. It's a dev-only Prisma
dependency. Don't run `npm audit fix --force`; it downgrades Prisma and breaks things.

After the first time, you only need `docker compose up -d` and `npm run dev`.

To browse the database, run `npx prisma studio` from `server/`.

## Trying the API

`GET /health` returns `{"ok":true}`. The `/admin` routes return 501 until they're built. Routes that
need a player or admin return 401 without credentials. Use the seeded test player and the admin
key from `.env`:

```bash
curl -H "Authorization: Bearer dev-player-token" http://localhost:8787/players/me
curl -H "X-Admin-Key: change-me-to-a-long-random-string" http://localhost:8787/admin/stats
```

## Layout

```
server/
  prisma/schema.prisma   database tables
  prisma/migrations/     generated SQL; commit these, don't edit them
  prisma/seed.ts         sample data
  src/index.ts           Express app
  src/db.ts              shared Prisma client
  src/auth.ts            requirePlayer, optionalPlayer, requireAdmin
  src/modes/chase.ts     game rules
  src/nickname.ts        nickname rules and profanity filter
  src/ranking.ts         best run per player, in order
  src/http.ts            helpers for reading request input
  src/routes/            one file per tag in openapi.yaml
client/src/
  App.tsx                routes
  api.ts                 fetch wrapper
  identity.ts            nickname + token in localStorage
  pages/                 one file per page
```

`POST /players` returns a `playerToken`. The client saves it with `identity.ts` and `api.ts` sends
it as `Authorization: Bearer <token>`. On the server, `requirePlayer` turns it into
`req.playerId`. If the browser storage is cleared, that device becomes a new player.

## Working on a TODO

Find one:

```bash
grep -rn "TODO" server/src client/src
```

Server TODOs are named after the `operationId` in `openapi.yaml`, e.g. `TODO(adminListEvents)`. Look it
up there to see the request and response.

Make a branch, replace the `res.status(501)` line with real code, test it, and open a PR. For
example, `adminRetireQuestion`:

```ts
import { prisma } from "../db.js";
import { isUuid } from "../http.js";

adminRouter.delete("/admin/questions/:questionId", requireAdmin, async (req, res) => {
  const id = req.params.questionId;
  const question = isUuid(id) && (await prisma.question.findUnique({ where: { id } }));
  if (!question) {
    res.status(404).json({ code: "not_found", message: "Question not found" });
    return;
  }
  await prisma.question.update({ where: { id: question.id }, data: { active: false } });
  res.status(204).end();
});
```

For client pages, replace `<Placeholder>` with the real page and call the server with `api()`.

### Changing the database

Edit `server/prisma/schema.prisma`, then from `server/`:

```bash
npx prisma migrate dev --name what-you-changed
```

Commit the new migration. Teammates run `npx prisma migrate dev` after pulling.

## Troubleshooting

| Error | Fix |
| --- | --- |
| `Cannot connect to the Docker daemon` | Open Docker Desktop, then `docker compose up -d` |
| `P1001: Can't reach database server` | `docker compose up -d` |
| `port is already allocated` | Change `5433` in `docker-compose.yml` and `DATABASE_URL` |
| `EADDRINUSE :::8787` | The server is already running, or change `PORT` and `VITE_API_URL` |
| `Cannot find module './generated/prisma/client.js'` | `npx prisma generate` in `server/` |
| `The table ... does not exist` | `npx prisma migrate dev` in `server/` |
| Odd errors after `npm install` | `nvm use`, delete `node_modules`, `npm install` |

To reset the database completely:

```bash
docker compose down -v
docker compose up -d
cd server && npx prisma migrate dev && npx prisma db seed
```
