import { randomBytes } from "node:crypto";

import { Router } from "express";

import { hashToken, requirePlayer } from "../auth.js";
import { prisma } from "../db.js";
import type { Player } from "../generated/prisma/client.js";
import { parseNickname } from "../nickname.js";

export const playersRouter = Router();

function toPlayerJson(player: Player) {
  return { playerId: player.id, nickname: player.nickname, createdAt: player.createdAt };
}

playersRouter.get("/players", (_req, res) => {
  // TODO(listPlayers): Return all non-hidden players as { playerId, nickname, createdAt }[].
  res.status(501).json({ code: "not_implemented", message: "listPlayers is not implemented yet" });
});

// TODO(rate limits): 429 when one device or IP creates too many players. Booth devices may share
// one campus Wi-Fi IP, so keep any per-IP limit generous.
playersRouter.post("/players", async (req, res) => {
  const result = parseNickname(req.body?.nickname);
  if (!result.ok) {
    res.status(422).json({ code: result.code, message: result.message });
    return;
  }

  const playerToken = randomBytes(32).toString("base64url");
  const player = await prisma.player.create({
    data: { nickname: result.nickname, tokenHash: hashToken(playerToken) },
  });
  res.status(201).json({ ...toPlayerJson(player), playerToken });
});

// Must come before /players/:playerId.
playersRouter.get("/players/me", requirePlayer, async (req, res) => {
  const player = await prisma.player.findUniqueOrThrow({ where: { id: req.playerId } });
  res.json(toPlayerJson(player));
});

playersRouter.patch("/players/me", requirePlayer, async (req, res) => {
  const result = parseNickname(req.body?.nickname);
  if (!result.ok) {
    res.status(422).json({ code: result.code, message: result.message });
    return;
  }

  const player = await prisma.player.update({
    where: { id: req.playerId },
    data: { nickname: result.nickname },
  });
  res.json(toPlayerJson(player));
});

playersRouter.get("/players/:playerId", (_req, res) => {
  // TODO(getPlayer): Return { playerId, nickname, createdAt } for :playerId, or 404 if missing.
  res.status(501).json({ code: "not_implemented", message: "getPlayer is not implemented yet" });
});
