import { randomBytes, randomInt } from "node:crypto";

import { Router, type Response } from "express";

import { hashToken, requirePlayer } from "../auth.js";
import { prisma } from "../db.js";

export const playersRouter = Router();

const NICKNAME_PATTERN = /^[A-Za-z0-9_-]+$/;
// Short and blunt on purpose. Matches inside the name, ignoring case, _ and -.
// Words that are common inside innocent names (e.g. "grape", "Hancock") are left out.
const BLOCKED_WORDS = ["fuck", "shit", "cunt", "bitch", "pussy", "nigg", "slut", "whore", "nazi", "hitler", "porn", "wank", "twat", "asshole"];

function toPlayer(player: { id: string; nickname: string; createdAt: Date }) {
  return { playerId: player.id, nickname: player.nickname, createdAt: player.createdAt };
}

// Returns a valid nickname, or sends 422 and returns null.
function readNickname(body: unknown, res: Response): string | null {
  const raw = typeof body === "object" && body !== null ? (body as { nickname?: unknown }).nickname : undefined;
  if (raw !== undefined && raw !== null && typeof raw !== "string") {
    res.status(422).json({ code: "validation_error", message: "nickname must be a string" });
    return null;
  }
  const nickname = (raw ?? "").trim();
  if (nickname === "") return `player-${randomInt(1000, 10000)}`;
  if (nickname.length > 16 || !NICKNAME_PATTERN.test(nickname)) {
    res.status(422).json({
      code: "validation_error",
      message: "Nicknames are 1-16 letters, numbers, _ or -",
    });
    return null;
  }
  const squashed = nickname.toLowerCase().replace(/[_-]/g, "");
  if (BLOCKED_WORDS.some((word) => squashed.includes(word))) {
    res.status(422).json({ code: "nickname_profanity", message: "Please pick a different nickname" });
    return null;
  }
  return nickname;
}

playersRouter.get("/players", async (_req, res) => {
  const players = await prisma.player.findMany({ where: { hidden: false }, orderBy: { createdAt: "asc" } });
  res.json(players.map(toPlayer));
});

playersRouter.post("/players", async (req, res) => {
  const nickname = readNickname(req.body, res);
  if (nickname === null) return;
  const playerToken = randomBytes(32).toString("base64url");
  const player = await prisma.player.create({ data: { nickname, tokenHash: hashToken(playerToken) } });
  res.status(201).json({ ...toPlayer(player), playerToken });
});

// Must come before /players/:playerId.
playersRouter.get("/players/me", requirePlayer, async (req, res) => {
  const player = await prisma.player.findUnique({ where: { id: req.playerId } });
  if (!player) {
    res.status(404).json({ code: "not_found", message: "Player not found" });
    return;
  }
  res.json(toPlayer(player));
});

playersRouter.patch("/players/me", requirePlayer, async (req, res) => {
  const nickname = readNickname(req.body, res);
  if (nickname === null) return;
  const player = await prisma.player.update({ where: { id: req.playerId }, data: { nickname } });
  res.json(toPlayer(player));
});

playersRouter.get("/players/:playerId", async (req, res) => {
  const id = req.params.playerId;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const player = isUuid ? await prisma.player.findUnique({ where: { id } }) : null;
  if (!player) {
    res.status(404).json({ code: "not_found", message: "Player not found" });
    return;
  }
  res.json(toPlayer(player));
});
