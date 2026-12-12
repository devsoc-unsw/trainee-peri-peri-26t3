// openapi.yaml tag: admin. Every route here needs the X-Admin-Key header.
import express, { Router } from "express";

import { requireAdmin } from "../auth.js";

export const adminRouter = Router();

// GET /admin/questions
adminRouter.get("/admin/questions", requireAdmin, (_req, res) => {
  // TODO(adminListQuestions): Return questions with their correct answers and stats (timesAsked,
  // accuracy, avgResponseMs). Query params: category, active, eventTag.
  res.status(501).json({ code: "not_implemented", message: "adminListQuestions is not implemented yet" });
});

// POST /admin/questions
adminRouter.post("/admin/questions", requireAdmin, (_req, res) => {
  // TODO(adminCreateQuestion): Validate the body (exactly 4 options, correctIndex 0-3, ...), create the
  // question and return it with 201.
  res.status(501).json({ code: "not_implemented", message: "adminCreateQuestion is not implemented yet" });
});

// POST /admin/questions/import   (body is CSV text)
// (Must be above the /:questionId routes.)
adminRouter.post(
  "/admin/questions/import",
  requireAdmin,
  express.text({ type: "text/csv", limit: "1mb" }),
  (_req, res) => {
    // TODO(adminImportQuestions): Parse the CSV in req.body. Rows with an id update that question, rows
    // without one are created. With ?dryRun=true save nothing. Return { created, updated, errors }.
    res.status(501).json({ code: "not_implemented", message: "adminImportQuestions is not implemented yet" });
  },
);

// PATCH /admin/questions/:questionId
adminRouter.patch("/admin/questions/:questionId", requireAdmin, (_req, res) => {
  // TODO(adminUpdateQuestion): Update only the fields in the body (404 if the question doesn't exist)
  // and return the question.
  res.status(501).json({ code: "not_implemented", message: "adminUpdateQuestion is not implemented yet" });
});

// DELETE /admin/questions/:questionId
adminRouter.delete("/admin/questions/:questionId", requireAdmin, (_req, res) => {
  // TODO(adminRetireQuestion): Set active = false (don't delete the row; old answers point to it).
  // 404 if it doesn't exist, otherwise 204.
  res.status(501).json({ code: "not_implemented", message: "adminRetireQuestion is not implemented yet" });
});

// PUT /admin/players/:playerId/hidden
adminRouter.put("/admin/players/:playerId/hidden", requireAdmin, (_req, res) => {
  // TODO(adminSetPlayerHidden): Set the player's hidden flag to req.body.hidden. 404 if the player
  // doesn't exist, otherwise 204.
  res.status(501).json({ code: "not_implemented", message: "adminSetPlayerHidden is not implemented yet" });
});

// DELETE /admin/players/:playerId
adminRouter.delete("/admin/players/:playerId", requireAdmin, (_req, res) => {
  // TODO(adminDeletePlayer): Delete the player (their runs and answers go too). 404 if they don't
  // exist, otherwise 204.
  res.status(501).json({ code: "not_implemented", message: "adminDeletePlayer is not implemented yet" });
});

// GET /admin/events
adminRouter.get("/admin/events", requireAdmin, (_req, res) => {
  // TODO(adminListEvents): Return all events.
  res.status(501).json({ code: "not_implemented", message: "adminListEvents is not implemented yet" });
});

// POST /admin/events
adminRouter.post("/admin/events", requireAdmin, (_req, res) => {
  // TODO(adminCreateEvent): Validate the body (slug is lowercase letters, numbers and dashes), create the
  // event and return it with 201.
  res.status(501).json({ code: "not_implemented", message: "adminCreateEvent is not implemented yet" });
});

// GET /admin/stats
adminRouter.get("/admin/stats", requireAdmin, (_req, res) => {
  // TODO(adminGetStats): Count runs, unique and returning players, escape rate, average distance,
  // runs per hour and accuracy per category. Query params: eventSlug, from, to, format (json or csv).
  res.status(501).json({ code: "not_implemented", message: "adminGetStats is not implemented yet" });
});
