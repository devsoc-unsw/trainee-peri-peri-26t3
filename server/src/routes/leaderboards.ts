import { Router } from "express";

import { optionalPlayer } from "../auth.js";
import { bestRunsByPlayer, type BestRun } from "../runEngine.js";

export const leaderboardsRouter = Router();

leaderboardsRouter.get("/leaderboard", optionalPlayer, async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 3));
  const mode = typeof req.query.mode === "string" ? req.query.mode : "chase";
  const best = await bestRunsByPlayer(mode);

  const toEntry = (run: BestRun, index: number) => ({
    rank: index + 1,
    nickname: run.nickname,
    outcome: run.outcome,
    distanceM: Math.round(run.gapM * 10) / 10,
    survivedMs: run.survivedMs ?? 0,
    isMe: run.playerId === req.playerId,
  });

  const myIndex = req.playerId ? best.findIndex((run) => run.playerId === req.playerId) : -1;
  res.json({
    entries: best.slice(0, limit).map(toEntry),
    ...(myIndex >= 0 ? { me: toEntry(best[myIndex], myIndex) } : {}),
    generatedAt: new Date().toISOString(),
  });
});
