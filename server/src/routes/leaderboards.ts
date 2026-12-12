// openapi.yaml tag: leaderboards
import { Router } from "express";

import { optionalPlayer } from "../auth.js";

export const leaderboardsRouter = Router();

// GET /leaderboards/:scope   (scope is today, event or all-time)
leaderboardsRouter.get("/leaderboards/:scope", optionalPlayer, (_req, res) => {
  // TODO(getLeaderboard): Each player's best run in the scope ("today" = Sydney time). Escaped runs
  // rank above eaten ones; escaped by distance, eaten by survival time; ties go to the earlier run.
  // Skip hidden players. If req.playerId is set, also return their own entry as `me`.
  res.status(501).json({ code: "not_implemented", message: "getLeaderboard is not implemented yet" });
});
