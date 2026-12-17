import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";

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

// Express needs all four parameters to treat this as an error handler.
app.use((error: { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (error.status && error.status < 500) {
    res.status(error.status).json({ code: "bad_request", message: "Could not read the request body" });
    return;
  }
  console.error(error);
  res.status(500).json({ code: "internal_error", message: "Something went wrong" });
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  console.log(`DevDash API on http://localhost:${port}`);
});
