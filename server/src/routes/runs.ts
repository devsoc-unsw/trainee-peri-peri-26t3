// Game maths goes in modes/chase.ts. Compute times on the server, never trust the client's clock.
import { Router } from "express";

import { requirePlayer } from "../auth.js";

export const runsRouter = Router();

runsRouter.post("/runs", requirePlayer, (_req, res) => {
  // TODO(startRun): Abandon the player's active run if any, create a run with
  // CHASE_CONFIG.startGapM, pick the first question with nextQuestionId(), and return 201.
  res.status(501).json({ code: "not_implemented", message: "startRun is not implemented yet" });
});

// Must come before /runs/:runId.
runsRouter.get("/runs/recent", (_req, res) => {
  // TODO(listRecentRuns): Newest finished runs from non-hidden players. Supports ?limit
  // (default 10, max 50) and ?eventSlug.
  res.status(501).json({ code: "not_implemented", message: "listRecentRuns is not implemented yet" });
});

runsRouter.get("/runs/:runId", requirePlayer, (_req, res) => {
  // TODO(getRun): Return the run, or 404 if it isn't this player's. Finish it first if time's up.
  res.status(501).json({ code: "not_implemented", message: "getRun is not implemented yet" });
});

runsRouter.post("/runs/:runId/answers", requirePlayer, (_req, res) => {
  // TODO(submitAnswer): 409 unless the run is waiting on req.body.questionId. Score it with
  // scoreAnswer(), save the answer, set status "fact" and return the result and fact card.
  res.status(501).json({ code: "not_implemented", message: "submitAnswer is not implemented yet" });
});

runsRouter.post("/runs/:runId/continue", requirePlayer, (_req, res) => {
  // TODO(continueRun): 409 if no fact card is open. Resume the clock and return the next
  // question, or the final result if time's up.
  res.status(501).json({ code: "not_implemented", message: "continueRun is not implemented yet" });
});

runsRouter.post("/runs/:runId/finish", requirePlayer, (_req, res) => {
  // TODO(finishRun): If time's up, end the run as escaped or eaten. Either way return its state.
  // Safe to call more than once.
  res.status(501).json({ code: "not_implemented", message: "finishRun is not implemented yet" });
});
