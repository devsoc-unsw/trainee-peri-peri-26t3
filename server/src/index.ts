import cors from "cors";
import express from "express";

import { adminRouter } from "./routes/admin.js";
import { eventsRouter } from "./routes/events.js";
import { leaderboardsRouter } from "./routes/leaderboards.js";
import { playersRouter } from "./routes/players.js";
import { runsRouter } from "./routes/runs.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use(playersRouter);
app.use(runsRouter);
app.use(leaderboardsRouter);
app.use(eventsRouter);
app.use(adminRouter);

app.use((_req, res) => {
  res.status(404).json({ code: "not_found", message: "No such route" });
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  console.log(`DevDash API on http://localhost:${port}`);
});
