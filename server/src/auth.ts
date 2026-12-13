import { createHash, timingSafeEqual } from "node:crypto";

import type { NextFunction, Request, Response } from "express";

import { prisma } from "./db.js";

declare module "express-serve-static-core" {
  interface Request {
    playerId?: string;
  }
}

// Only the hash is stored, never the token.
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function readBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim() || null;
}

async function loadPlayer(req: Request): Promise<void> {
  const token = readBearerToken(req);
  if (!token) return;
  const player = await prisma.player.findUnique({ where: { tokenHash: hashToken(token) } });
  if (player) req.playerId = player.id;
}

export async function requirePlayer(req: Request, res: Response, next: NextFunction) {
  await loadPlayer(req);
  if (!req.playerId) {
    res.status(401).json({ code: "unauthorized", message: "Missing or invalid player token" });
    return;
  }
  next();
}

export async function optionalPlayer(req: Request, _res: Response, next: NextFunction) {
  await loadPlayer(req);
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const key = req.header("X-Admin-Key");
  const expected = process.env.ADMIN_KEY;
  if (!key || !expected) {
    res.status(401).json({ code: "unauthorized", message: "Missing or invalid admin key" });
    return;
  }
  const a = Buffer.from(key);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    res.status(401).json({ code: "unauthorized", message: "Missing or invalid admin key" });
    return;
  }
  next();
}
