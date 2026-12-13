import { Router } from "express";

import { requirePlayer } from "../auth.js";

export const playersRouter = Router();

playersRouter.get("/players", (_req, res) => {
  // TODO(listPlayers): Return all non-hidden players as { playerId, nickname, createdAt }[].
  res.status(501).json({ code: "not_implemented", message: "listPlayers is not implemented yet" });
});

playersRouter.post("/players", (_req, res) => {
  // TODO(createPlayer): Use req.body.nickname, or generate "player-1234" if it's missing/empty.
  // Validate max 16 chars matching /^[A-Za-z0-9_-]+$/ and reject rude names with 422
  // "nickname_profanity". Generate a token, store hashToken(token), and return 201
  // { playerId, nickname, createdAt, playerToken }.
  res.status(501).json({ code: "not_implemented", message: "createPlayer is not implemented yet" });
});

// Must come before /players/:playerId.
playersRouter.get("/players/me", requirePlayer, (_req, res) => {
  // TODO(getMe): Return { playerId, nickname, createdAt } for req.playerId.
  res.status(501).json({ code: "not_implemented", message: "getMe is not implemented yet" });
});

playersRouter.patch("/players/me", requirePlayer, (_req, res) => {
  // TODO(updateMe): Set the nickname (same rules as createPlayer) and return the player.
  res.status(501).json({ code: "not_implemented", message: "updateMe is not implemented yet" });
});

playersRouter.get("/players/:playerId", (_req, res) => {
  // TODO(getPlayer): Return { playerId, nickname, createdAt } for :playerId, or 404 if missing.
  res.status(501).json({ code: "not_implemented", message: "getPlayer is not implemented yet" });
});
