import { Router } from "express";

import { prisma } from "../db.js";
import type { Event } from "../generated/prisma/client.js";
import { CHASE_INFO } from "../modes/chase.js";

export const eventsRouter = Router();

// Event dates have no time, so compare them with today's date in Sydney.
export function findCurrentEvent(): Promise<Event | null> {
  const sydneyDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney" }).format(new Date());
  const today = new Date(sydneyDate);
  return prisma.event.findFirst({
    where: { startsOn: { lte: today }, endsOn: { gte: today } },
    orderBy: { startsOn: "desc" },
  });
}

eventsRouter.get("/modes", (_req, res) => {
  res.json([CHASE_INFO]);
});

eventsRouter.get("/events/current", async (_req, res) => {
  const event = await findCurrentEvent();
  if (!event) {
    res.status(204).end();
    return;
  }
  res.json({
    slug: event.slug,
    name: event.name,
    startsOn: event.startsOn.toISOString().slice(0, 10),
    endsOn: event.endsOn.toISOString().slice(0, 10),
    questionEventTag: event.questionEventTag ?? undefined,
  });
});
