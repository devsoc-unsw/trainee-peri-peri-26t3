import { Router } from "express";

import { optionalPlayer } from "../auth.js";
import { parseLimit } from "../http.js";
import { CHASE_INFO } from "../modes/chase.js";
import { rankedBestRuns } from "../ranking.js";

export const leaderboardsRouter = Router();

leaderboardsRouter.get("/leaderboard", optionalPlayer, async (req, res) => {
  const limit = parseLimit(req.query.limit, 3, 100);
  const mode = typeof req.query.mode === "string" ? req.query.mode : CHASE_INFO.id;

  const runs = await rankedBestRuns(mode, req.playerId);
  const entries = runs.map((run) => ({
    rank: run.rank,
    nickname: run.player.nickname,
    outcome: run.outcome,
    distanceM: run.gapM,
    survivedMs: run.survivedMs,
    isMe: run.playerId === req.playerId,
  }));

  res.json({
    entries: entries.slice(0, limit),
    me: entries.find((entry) => entry.isMe),
    generatedAt: new Date(),
  });
});
