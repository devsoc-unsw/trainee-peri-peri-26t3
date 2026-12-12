// openapi.yaml tag: players
import { Router } from "express";

import { requirePlayer } from "../auth.js";

export const playersRouter = Router();

// POST /players
playersRouter.post("/players", (_req, res) => {
  // TODO(createPlayer): Validate req.body.username (3-16 chars, letters/numbers/_), return 409 if taken
  // (ignoring case), create a random token, store only hashToken(token), return 201 with
  // { playerId, username, createdAt, playerToken }.
  res.status(501).json({ code: "not_implemented", message: "createPlayer is not implemented yet" });
});

// GET /players/me
playersRouter.get("/players/me", requirePlayer, (_req, res) => {
  // TODO(getMe): Look up the player with id req.playerId and return { playerId, username, createdAt }.
  res.status(501).json({ code: "not_implemented", message: "getMe is not implemented yet" });
});

// GET /usernames/:username/availability
playersRouter.get("/usernames/:username/availability", (_req, res) => {
  // TODO(checkUsername): Return { available: true }, or { available: false, reason } where reason is
  // "invalid" (breaks the username rules), "profanity" or "taken" (ignoring case).
  res.status(501).json({ code: "not_implemented", message: "checkUsername is not implemented yet" });
});
