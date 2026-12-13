// openapi.yaml tag: players
// Arcade style: a "player" is one device. No accounts, no passwords, nicknames aren't unique.
import { Router } from "express";

import { requirePlayer } from "../auth.js";

export const playersRouter = Router();

// POST /players
playersRouter.post("/players", (_req, res) => {
  // TODO(createPlayer): Use req.body.nickname if given (max 16 chars, letters/numbers/_/-; 422
  // "nickname_profanity" for rude ones), otherwise make one like "player-4821". Create a random token,
  // store only hashToken(token), return 201 with { playerId, nickname, createdAt, playerToken }.
  res.status(501).json({ code: "not_implemented", message: "createPlayer is not implemented yet" });
});

// GET /players/me
playersRouter.get("/players/me", requirePlayer, (_req, res) => {
  // TODO(getMe): Look up the player with id req.playerId and return { playerId, nickname, createdAt }.
  res.status(501).json({ code: "not_implemented", message: "getMe is not implemented yet" });
});

// PATCH /players/me
playersRouter.patch("/players/me", requirePlayer, (_req, res) => {
  // TODO(updateMe): Change the nickname to req.body.nickname (same rules as createPlayer; empty means
  // generate a new "player-1234" one) and return the updated player.
  res.status(501).json({ code: "not_implemented", message: "updateMe is not implemented yet" });
});
