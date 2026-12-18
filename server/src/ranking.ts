import { prisma } from "./db.js";

// Each player's best run, best first. Hidden players are left out, except viewerId so a player can
// always see their own place.
export async function rankedBestRuns(
  mode: string,
  viewerId?: string,
  finishedAt?: { gte: Date; lt: Date },
) {
  const runs = await prisma.run.findMany({
    where: {
      mode,
      ...(finishedAt && { finishedAt }),
      outcome: { not: null },
      player: viewerId ? { OR: [{ hidden: false }, { id: viewerId }] } : { hidden: false },
    },
    // "escaped" comes before "eaten" in the RunOutcome enum, so asc puts escaped runs first.
    orderBy: [{ outcome: "asc" }, { gapM: "desc" }, { survivedMs: "desc" }, { finishedAt: "asc" }],
    distinct: ["playerId"], // keeps the first, so the best, run of each player
    include: { player: true },
  });
  return runs.map((run, index) => ({ ...run, rank: index + 1 }));
}
