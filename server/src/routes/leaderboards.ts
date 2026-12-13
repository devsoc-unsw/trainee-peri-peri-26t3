import { Router } from "express";

import { optionalPlayer } from "../auth.js";

export const leaderboardsRouter = Router();

leaderboardsRouter.get("/leaderboard", optionalPlayer, (_req, res) => {
  // TODO(getLeaderboard): Each player's best run, hidden players excluded. Escaped beats eaten;
  // escaped runs rank by distance, eaten by time survived, ties to the earlier run. Supports
  // ?limit (default 3, max 100) and ?mode. If req.playerId is set, include their entry as `me`.
  res.status(501).json({ code: "not_implemented", message: "getLeaderboard is not implemented yet" });
});
