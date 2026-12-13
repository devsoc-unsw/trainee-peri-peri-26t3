import { Router } from "express";

import { requirePlayer } from "../auth.js";

export const playersRouter = Router();

playersRouter.post("/players", (_req, res) => {
  // TODO(createPlayer): Use req.body.nickname, or generate "player-1234" if it's missing. Reject
  // rude names with 422 "nickname_profanity". Generate a token, store hashToken(token), and return
  // 201 { playerId, nickname, createdAt, playerToken }.
  res.status(501).json({ code: "not_implemented", message: "createPlayer is not implemented yet" });
});

playersRouter.get("/players/me", requirePlayer, (_req, res) => {
  // TODO(getMe): Return { playerId, nickname, createdAt } for req.playerId.
  res.status(501).json({ code: "not_implemented", message: "getMe is not implemented yet" });
});

playersRouter.patch("/players/me", requirePlayer, (_req, res) => {
  // TODO(updateMe): Set the nickname (same rules as createPlayer) and return the player.
  res.status(501).json({ code: "not_implemented", message: "updateMe is not implemented yet" });
});
