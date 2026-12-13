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

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status =
    typeof err === "object" && err !== null && "status" in err && typeof err.status === "number"
      ? err.status
      : null;
  if (err instanceof SyntaxError && status === 400) {
    res.status(400).json({ code: "invalid_json", message: "Malformed JSON body" });
    return;
  }
  if (status === 400) {
    res.status(400).json({ code: "bad_request", message: "Bad request" });
    return;
  }
  if (status === 413) {
    res.status(413).json({ code: "payload_too_large", message: "Request body is too large" });
    return;
  }
  if (status === 415) {
    res.status(415).json({ code: "unsupported_media_type", message: "Unsupported media type" });
    return;
  }
  console.error(err);
  res.status(500).json({ code: "internal_error", message: "Internal server error" });
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  console.log(`DevDash API on http://localhost:${port}`);
});
