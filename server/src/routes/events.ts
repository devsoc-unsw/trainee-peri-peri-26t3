// openapi.yaml tag: events
import { Router } from "express";

export const eventsRouter = Router();

// GET /modes
eventsRouter.get("/modes", (_req, res) => {
  // TODO(listModes): Return the game modes the server has, e.g. [CHASE_INFO] from src/modes/chase.ts.
  res.status(501).json({ code: "not_implemented", message: "listModes is not implemented yet" });
});

// GET /events/current
eventsRouter.get("/events/current", (_req, res) => {
  // TODO(getCurrentEvent): Return the event running today (Sydney time), or 204 with no body if none.
  res.status(501).json({ code: "not_implemented", message: "getCurrentEvent is not implemented yet" });
});
