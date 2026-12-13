// openapi.yaml tag: leaderboards
import { Router } from "express";

import { optionalPlayer } from "../auth.js";

export const leaderboardsRouter = Router();

// GET /leaderboard
leaderboardsRouter.get("/leaderboard", optionalPlayer, (_req, res) => {
  // TODO(getLeaderboard): One global board: each player's best run. Escaped runs rank above eaten ones;
  // escaped by distance, eaten by survival time; ties go to the earlier run. Skip hidden players.
  // Query params: limit (default 3, max 100), mode. If req.playerId is set, also return their entry as `me`.
  res.status(501).json({ code: "not_implemented", message: "getLeaderboard is not implemented yet" });
});
