// Game maths goes in modes/chase.ts. Compute times on the server, never trust the client's clock.
import { Router } from "express";

import { requirePlayer } from "../auth.js";

export const runsRouter = Router();

runsRouter.post("/runs", requirePlayer, (_req, res) => {
  // TODO(startRun): Abandon the player's active run if any, create a run with
  // CHASE_CONFIG.startGapM, pick the first question with nextQuestionId(), shuffle its options
  // into currentOptionOrder, and return 201.
  res.status(501).json({ code: "not_implemented", message: "startRun is not implemented yet" });
});

// Must come before /runs/:runId.
runsRouter.get("/runs/recent", (_req, res) => {
  // TODO(listRecentRuns): Newest finished runs from non-hidden players. Supports ?limit
  // (default 10, max 50) and ?eventSlug.
  res.status(501).json({ code: "not_implemented", message: "listRecentRuns is not implemented yet" });
});

runsRouter.get("/runs/:runId", requirePlayer, (_req, res) => {
  // TODO(getRun): Return the run, or 404 if it isn't this player's. Charge any fact-card pause
  // beyond CHASE_CONFIG.factPauseCapMs, settle at the first deadline crossed if time's up or
  // gap <= 0, and include lastAnswer + pauseEndsAt when status is "fact".
  res.status(501).json({ code: "not_implemented", message: "getRun is not implemented yet" });
});

runsRouter.post("/runs/:runId/answers", requirePlayer, (_req, res) => {
  // TODO(submitAnswer): Settle the run first at whichever deadline was crossed first (escape timer
  // vs gap reaching 0); if it has ended or isn't waiting on (req.body.questionId, req.body.index),
  // return 409 with the current run state. Otherwise map choiceIndex through currentOptionOrder,
  // score with scoreAnswer(), save the answer, set status "fact" (with pauseEndsAt) or "eaten",
  // and return the result and fact card.
  res.status(501).json({ code: "not_implemented", message: "submitAnswer is not implemented yet" });
});

runsRouter.post("/runs/:runId/continue", requirePlayer, (_req, res) => {
  // TODO(continueRun): 409 if no fact card is open. Charge any pause beyond
  // CHASE_CONFIG.factPauseCapMs to elapsedMs and monster gain; settle at the first deadline
  // crossed if time's up or gap <= 0, otherwise pick the next question, shuffle currentOptionOrder,
  // and resume.
  res.status(501).json({ code: "not_implemented", message: "continueRun is not implemented yet" });
});

runsRouter.post("/runs/:runId/finish", requirePlayer, (_req, res) => {
  // TODO(finishRun): Account for any pause beyond CHASE_CONFIG.factPauseCapMs; if time's up or
  // gap <= 0, settle at the first deadline crossed (escaped vs eaten). Either way return its state.
  // Safe to call twice.
  res.status(501).json({ code: "not_implemented", message: "finishRun is not implemented yet" });
});
