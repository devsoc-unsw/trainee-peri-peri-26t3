import { Router } from "express";

export const eventsRouter = Router();

eventsRouter.get("/modes", (_req, res) => {
  // TODO(listModes): Return [CHASE_INFO] from modes/chase.ts.
  res.status(501).json({ code: "not_implemented", message: "listModes is not implemented yet" });
});

eventsRouter.get("/events/current", (_req, res) => {
  // TODO(getCurrentEvent): Return today's event (Sydney time), or 204 if there isn't one.
  res.status(501).json({ code: "not_implemented", message: "getCurrentEvent is not implemented yet" });
});
