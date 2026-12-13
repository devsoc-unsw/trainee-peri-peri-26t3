// openapi.yaml tag: runs
// The game rules live in src/modes/chase.ts. Call those functions from here instead of doing the
// maths in the route. The server owns the clock: work out times from timestamps, not from the client.
import { Router } from "express";

import { requirePlayer } from "../auth.js";

export const runsRouter = Router();

// POST /runs
runsRouter.post("/runs", requirePlayer, (_req, res) => {
  // TODO(startRun): Abandon the player's active run if they have one, create a new run (gap starts at
  // CHASE_CONFIG.startGapM), pick the first question with nextQuestionId(), return 201 with the run
  // state and the game config. The run belongs to req.playerId, so it keeps the device's nickname.
  res.status(501).json({ code: "not_implemented", message: "startRun is not implemented yet" });
});

// GET /runs/recent
// (Must be above GET /runs/:runId, or Express would treat "recent" as a runId.)
runsRouter.get("/runs/recent", (_req, res) => {
  // TODO(listRecentRuns): Return the newest finished runs (escaped or eaten) of players who aren't
  // hidden, newest first. Query params: limit (default 10, max 50), eventSlug.
  res.status(501).json({ code: "not_implemented", message: "listRecentRuns is not implemented yet" });
});

// GET /runs/:runId
runsRouter.get("/runs/:runId", requirePlayer, (_req, res) => {
  // TODO(getRun): Return the state of this player's run (404 if it's not theirs). If its time has
  // already run out, finish it first.
  res.status(501).json({ code: "not_implemented", message: "getRun is not implemented yet" });
});

// POST /runs/:runId/answers
runsRouter.post("/runs/:runId/answers", requirePlayer, (_req, res) => {
  // TODO(submitAnswer): Check the run is waiting for an answer to req.body.questionId (409 otherwise),
  // mark req.body.choiceIndex, apply the chase rules, save the answer, pause the clock (status "fact")
  // and return the result with the fact card.
  res.status(501).json({ code: "not_implemented", message: "submitAnswer is not implemented yet" });
});

// POST /runs/:runId/continue
runsRouter.post("/runs/:runId/continue", requirePlayer, (_req, res) => {
  // TODO(continueRun): Close the fact card (409 if none is open), resume the clock and return the next
  // question (nextQuestionId(): questions never run out), or the final result if time is up.
  res.status(501).json({ code: "not_implemented", message: "continueRun is not implemented yet" });
});

// POST /runs/:runId/finish
runsRouter.post("/runs/:runId/finish", requirePlayer, (_req, res) => {
  // TODO(finishRun): If the run's answering time is used up, finish it as escaped (or eaten) and return
  // its state. If time is left, return the state unchanged. Calling it twice is fine.
  res.status(501).json({ code: "not_implemented", message: "finishRun is not implemented yet" });
});
