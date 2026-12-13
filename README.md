# DevDash

A 90-second quiz chase game for the DevSoc booth. A monster chases you through a cave: answer
questions right (and fast) to pull ahead, get one wrong and it lunges. Survive 90 seconds to
escape. The questions never run out, and you can play as many times as you like.

It works like an arcade machine: no accounts or passwords. Before your first run you type a
nickname (or skip it and get something like `player-4821`). Your device remembers you, so every
rerun keeps the same nickname, and your best run goes on one global leaderboard. Nicknames don't
have to be unique.

This repo is a **starting point**. Every page and every API route exists, but they don't do
anything yet: each one has a `TODO` comment saying what it should do. Your job is to build them.

**What it's made of**

- **server/**: an [Express](https://expressjs.com/) API written in TypeScript, using
  [Prisma](https://www.prisma.io/docs) to talk to a [PostgreSQL](https://www.postgresql.org/)
  database.
- **client/**: a [React](https://react.dev/) app built with [Vite](https://vite.dev/), styled
  with [Tailwind CSS](https://tailwindcss.com/docs), with pages from
  [React Router](https://reactrouter.com/).
- **openapi.yaml**: the API contract. It lists every endpoint, what it takes and what it
  returns. When in doubt, check here.

---

## 1. Install the tools (once per laptop)

> **On Windows?** Install [WSL 2](https://learn.microsoft.com/en-us/windows/wsl/install) and run
> everything below in the Ubuntu terminal.

1. **Git**: check with `git --version`. If it's missing: on macOS run `xcode-select --install`,
   otherwise see <https://git-scm.com/downloads>.

2. **Node.js 24** (comes with npm). Install it with nvm so you can switch versions easily:
   - Install nvm by following <https://github.com/nvm-sh/nvm#installing-and-updating>, then
     close and reopen your terminal.
   - Then run:

     ```bash
     nvm install 24
     nvm alias default 24
     node -v   # should print v24.something
     ```

3. **Docker Desktop**: runs the database for you. Download it from
   <https://www.docker.com/products/docker-desktop/>, open it, and wait until it says it's
   running. Check with `docker compose version`.

4. **VS Code** (recommended): <https://code.visualstudio.com/>, plus the **Prisma** and
   **Tailwind CSS IntelliSense** extensions.

---

## 2. Set up the project

Run each command from the repo folder (the one with this README in it).

### Get the code

```bash
git clone <repo-url> devdash
cd devdash
nvm use        # switches to Node 24 (reads the .nvmrc file)
```

### Create your `.env` file

```bash
cp .env.example .env
```

`.env` holds settings for your laptop only. Git ignores it, so never commit it. It contains:

| Variable | What it's for |
| --- | --- |
| `DATABASE_URL` | How the server finds the database. The default matches `docker-compose.yml`. |
| `ADMIN_KEY` | Password for the admin endpoints (sent as the `X-Admin-Key` header). Any long string works locally. |
| `PORT` | The port the server runs on (8787). |
| `VITE_API_URL` | Where the client sends API requests (the server's address). |

### Install packages

```bash
npm install
```

This installs packages for both `client/` and `server/` (they're npm "workspaces"). It also runs
`prisma generate`, which writes the Prisma client code into `server/src/generated/`.

> npm may warn about **3 high severity vulnerabilities** in a package called `effect`. It's
> part of the Prisma command-line tool, which only runs on your laptop. **Don't run
> `npm audit fix --force`**: it would downgrade Prisma and break the project.

### Start the database

```bash
docker compose up -d
```

This starts Postgres in the background. Check it's running with `docker compose ps`.

### Create the tables and add sample data

The Prisma commands run from the `server/` folder:

```bash
cd server
npx prisma migrate dev     # creates the tables from prisma/schema.prisma
npx prisma db seed         # adds sample questions, an event and a test player
cd ..
```

### Look at the database (optional)

```bash
cd server
npx prisma studio
```

This opens Prisma Studio in your browser, a spreadsheet view of every table. Press `Ctrl+C` in
the terminal to close it.

### Run the app

From the repo folder:

```bash
npm run dev
```

This starts both apps together:

- Client: <http://localhost:5173>
- Server: <http://localhost:8787>

Check the server works:

```bash
curl http://localhost:8787/health
# {"ok":true}
```

Every other endpoint answers **501 Not Implemented** until someone builds it. That's expected.
Endpoints that need a player or admin answer **401** if you don't send credentials. To test
those, use the test player from the seed and the admin key from `.env`:

```bash
curl -H "Authorization: Bearer dev-player-token" http://localhost:8787/players/me
curl -H "X-Admin-Key: change-me-to-a-long-random-string" http://localhost:8787/admin/stats
```

Press `Ctrl+C` to stop. Next time, you only need `docker compose up -d` and `npm run dev`.

---

## 3. What's where

```
devdash/
├── README.md              you are here
├── package.json           workspaces; `npm run dev` starts both apps
├── openapi.yaml           the API contract: every endpoint and its data
├── docker-compose.yml     the Postgres database
├── .env.example           template for your .env
│
├── server/                Express + TypeScript
│   ├── prisma.config.ts   tells Prisma where the schema, migrations and seed are
│   ├── prisma/
│   │   ├── schema.prisma  the database tables (Player, Run, Question, Answer, Event)
│   │   ├── migrations/    SQL made by `prisma migrate dev`. Commit these; don't edit them.
│   │   └── seed.ts        sample data
│   └── src/
│       ├── index.ts       sets up Express and plugs in the routes
│       ├── db.ts          the one Prisma client everything shares
│       ├── auth.ts        requirePlayer / optionalPlayer / requireAdmin middleware
│       ├── modes/
│       │   └── chase.ts   the game rules (scoring, monster speed)
│       └── routes/        one file per tag in openapi.yaml
│           ├── players.ts
│           ├── runs.ts
│           ├── leaderboards.ts
│           ├── events.ts
│           └── admin.ts
│
└── client/                Vite + React + TypeScript + Tailwind
    └── src/
        ├── main.tsx       starts React
        ├── App.tsx        which URL shows which page
        ├── api.ts         api(): calls the server, adds the player token
        ├── identity.ts    saves nickname + token in localStorage
        ├── components/    shared pieces (Placeholder for unbuilt pages)
        └── pages/         one file per page: Title, Join, Play, Result, Leaderboard, Booth, Admin
```

**How players work:** `POST /players` creates a player for this device (with an optional
nickname) and returns a `playerToken`. The client saves it with `identity.ts`, and `api.ts` sends
it on every request as `Authorization: Bearer <token>`. On the server, `requirePlayer` turns the
token back into `req.playerId`. Clear the browser's storage and you're simply a new player.

**How it fits together:** a page calls `api('/runs', { method: 'POST' })`. The server route in
`routes/runs.ts` runs `requirePlayer` (from `auth.ts`) to work out who's playing, does the work
with `prisma` (from `db.ts`) and the rules in `modes/chase.ts`, and sends back JSON.

---

## 4. Picking up a TODO

1. **Find one.** Every unbuilt piece has a TODO comment:

   ```bash
   grep -rn "TODO" server/src client/src
   ```

   Server TODOs are named after the operation in `openapi.yaml`, e.g. `TODO(startRun)`.

2. **Claim it** so nobody else does it too, and make a branch:

   ```bash
   git checkout main
   git pull
   git checkout -b start-run
   ```

3. **Read the spec.** Search `openapi.yaml` for the operation name (e.g. `startRun`) to see what
   it receives and what it must return.

4. **Build it.** For a server route, replace the `res.status(501)...` line with real code.
   Here's `getMe` done:

   ```ts
   playersRouter.get("/players/me", requirePlayer, async (req, res) => {
     const player = await prisma.player.findUnique({ where: { id: req.playerId } });
     if (!player) {
       res.status(404).json({ code: "not_found", message: "Player not found" });
       return;
     }
     res.json({ playerId: player.id, nickname: player.nickname, createdAt: player.createdAt });
   });
   ```

   (Add `import { prisma } from "../db.js";` at the top of the file.)

   For a client page, swap the `<Placeholder>` for the real page and call the server with
   `api()` from `api.ts`.

5. **Try it.** Use the app in the browser, `curl`, or Prisma Studio to see what changed in the
   database.

6. **Commit, push and open a pull request:**

   ```bash
   git add .
   git commit -m "Build startRun"
   git push -u origin start-run
   ```

### Changing the database

Edit `server/prisma/schema.prisma`, then from `server/` run:

```bash
npx prisma migrate dev --name describe-your-change
```

This creates a new migration in `prisma/migrations/` and updates your database. Commit the
migration along with your code. When teammates pull it, they run `npx prisma migrate dev` too.

### Adding a game mode

Make a new file in `server/src/modes/` (like `chase.ts`) with that mode's rules. Each run saves
its mode name in `run.mode`, so routes can pick the right file.

---

## 5. Troubleshooting

**`Cannot connect to the Docker daemon`**: Docker Desktop isn't running. Open it, wait, then
run `docker compose up -d` again.

**`P1001: Can't reach database server at localhost:5433`**: the database isn't running. Run
`docker compose up -d` and check `docker compose ps`.

**`port is already allocated`** when starting Docker: something else is using port 5433. Change
the first `5433` in `docker-compose.yml` and the port in `DATABASE_URL` in `.env` to another
number (e.g. 5434).

**`EADDRINUSE: address already in use :::8787`**: the server is already running in another
terminal. Stop it, or change `PORT` in `.env` (and `VITE_API_URL` to match).

**`Cannot find module './generated/prisma/client.js'`**: the Prisma client hasn't been
generated. From `server/` run `npx prisma generate`.

**`The table ... does not exist`**: run `npx prisma migrate dev` from `server/`.

**Weird errors after `npm install`, or `node -v` isn't 24**: run `nvm use`, then delete
`node_modules` and run `npm install` again.

**Everything returns 401**: you didn't send credentials. See the `curl` examples at the end of
section 2.

**Start completely fresh** (deletes your local database):

```bash
docker compose down -v
docker compose up -d
cd server
npx prisma migrate dev
npx prisma db seed
```
