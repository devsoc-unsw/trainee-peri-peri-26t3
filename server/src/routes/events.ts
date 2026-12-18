import { Router } from "express";

import { CHASE_INFO } from "../modes/chase.js";
import { currentEvent } from "../runEngine.js";

export const eventsRouter = Router();

eventsRouter.get("/modes", (_req, res) => {
  res.json([CHASE_INFO]);
});

eventsRouter.get("/events/current", async (_req, res) => {
  const event = await currentEvent();
  if (!event) {
    res.status(204).end();
    return;
  }
  res.json({
    slug: event.slug,
    name: event.name,
    startsOn: event.startsOn.toISOString().slice(0, 10),
    endsOn: event.endsOn.toISOString().slice(0, 10),
  });
});
