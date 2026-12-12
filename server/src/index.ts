// Server entry point: sets up Express and mounts one router per openapi.yaml tag.
// Environment variables come from the repo-root .env (loaded by `--env-file` in package.json).
import cors from "cors";
import express from "express";

import { adminRouter } from "./routes/admin.js";
import { eventsRouter } from "./routes/events.js";
import { leaderboardsRouter } from "./routes/leaderboards.js";
import { playersRouter } from "./routes/players.js";
import { runsRouter } from "./routes/runs.js";

const app = express();

app.use(cors()); // lets the client (a different port) call this server
app.use(express.json()); // puts JSON request bodies on req.body

// GET /health: is the server up?
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use(playersRouter);
app.use(runsRouter);
app.use(leaderboardsRouter);
app.use(eventsRouter);
app.use(adminRouter);

// Anything else: 404 in the same shape as the API's other errors.
app.use((_req, res) => {
  res.status(404).json({ code: "not_found", message: "No such route" });
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  console.log(`DevDash API on http://localhost:${port}`);
});
