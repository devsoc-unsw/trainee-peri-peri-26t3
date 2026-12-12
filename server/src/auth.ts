// Auth middleware. Add to a route like:
//   router.get("/players/me", requirePlayer, handler)   -> req.playerId is set in the handler
//   router.get("/admin/stats", requireAdmin, handler)
import { createHash } from "node:crypto";

import type { NextFunction, Request, Response } from "express";

import { prisma } from "./db.js";

// Lets handlers use req.playerId with TypeScript knowing about it.
declare module "express-serve-static-core" {
  interface Request {
    playerId?: string;
  }
}

/** We store this hash of the player token, never the token itself. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Reads "Authorization: Bearer <token>". Returns null if it's missing. */
function readBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim() || null;
}

/** Looks up the player for the token, if there is one. Sets req.playerId. */
async function loadPlayer(req: Request): Promise<void> {
  const token = readBearerToken(req);
  if (!token) return;
  const player = await prisma.player.findUnique({ where: { tokenHash: hashToken(token) } });
  if (player) req.playerId = player.id;
}

/** The route needs a valid player token. Otherwise: 401. */
export async function requirePlayer(req: Request, res: Response, next: NextFunction) {
  await loadPlayer(req);
  if (!req.playerId) {
    res.status(401).json({ code: "unauthorized", message: "Missing or invalid player token" });
    return;
  }
  next();
}

/** A player token is optional (e.g. the leaderboard shows "your rank" if you send one). */
export async function optionalPlayer(req: Request, _res: Response, next: NextFunction) {
  await loadPlayer(req);
  next();
}

/** The route needs "X-Admin-Key: <ADMIN_KEY from .env>". Otherwise: 401. */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const key = req.header("X-Admin-Key");
  if (!key || key !== process.env.ADMIN_KEY) {
    res.status(401).json({ code: "unauthorized", message: "Missing or invalid admin key" });
    return;
  }
  next();
}
