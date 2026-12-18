import { Router } from "express";

import { optionalPlayer } from "../auth.js";
import { parseLimit } from "../http.js";
import { CHASE_INFO } from "../modes/chase.js";
import { rankedBestRuns } from "../ranking.js";

export const leaderboardsRouter = Router();

const sydneyClock = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  hourCycle: "h23",
});

function sydneyParts(date: Date) {
  return Object.fromEntries(sydneyClock.formatToParts(date).map(({ type, value }) => [type, Number(value)]));
}

export function sydneyDayBounds(now: Date) {
  const { year, month, day } = sydneyParts(now);
  function midnight(date: number) {
    // At midnight in standard time (UTC+10), Sydney reads 00:00 or 01:00.
    // Resolve each midnight separately since the offset can change between them.
    const standard = new Date(Date.UTC(year, month - 1, date, -10));
    return new Date(standard.getTime() - sydneyParts(standard).hour * 3_600_000);
  }
  return { gte: midnight(day), lt: midnight(day + 1) };
}

leaderboardsRouter.get("/leaderboard", optionalPlayer, async (req, res) => {
  const { period = "all" } = req.query;
  if (period !== "all" && period !== "today") {
    res.status(400).json({ code: "invalid_period", message: "period must be all or today" });
    return;
  }
  const limit = parseLimit(req.query.limit, 3, 100);
  const mode = typeof req.query.mode === "string" ? req.query.mode : CHASE_INFO.id;

  const generatedAt = new Date();
  const finishedAt = period === "today" ? sydneyDayBounds(generatedAt) : undefined;
  const runs = await rankedBestRuns(mode, req.playerId, finishedAt);
  const entries = runs.map((run) => ({
    rank: run.rank,
    nickname: run.player.nickname,
    outcome: run.outcome,
    distanceM: run.gapM,
    survivedMs: run.survivedMs,
    isMe: run.playerId === req.playerId,
  }));

  res.json({
    entries: entries.slice(0, limit),
    me: entries.find((entry) => entry.isMe),
    generatedAt,
  });
});
