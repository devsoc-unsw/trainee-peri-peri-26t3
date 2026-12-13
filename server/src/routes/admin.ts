// Every route here needs the X-Admin-Key header.
import express, { Router } from "express";

import { requireAdmin } from "../auth.js";

export const adminRouter = Router();

adminRouter.get("/admin/questions", requireAdmin, (_req, res) => {
  // TODO(adminListQuestions): Questions with answers and stats (timesAsked, accuracy,
  // avgResponseMs). Filters: ?category, ?active, ?eventTag.
  res.status(501).json({ code: "not_implemented", message: "adminListQuestions is not implemented yet" });
});

adminRouter.post("/admin/questions", requireAdmin, (_req, res) => {
  // TODO(adminCreateQuestion): Validate (4 options, correctIndex 0-3), create, return 201.
  res.status(501).json({ code: "not_implemented", message: "adminCreateQuestion is not implemented yet" });
});

// Takes CSV. Must come before /admin/questions/:questionId.
adminRouter.post(
  "/admin/questions/import",
  requireAdmin,
  express.text({ type: "text/csv", limit: "1mb" }),
  (_req, res) => {
    // TODO(adminImportQuestions): Rows with an id update, rows without are created. ?dryRun=true
    // saves nothing. Return { created, updated, errors }.
    res.status(501).json({ code: "not_implemented", message: "adminImportQuestions is not implemented yet" });
  },
);

adminRouter.patch("/admin/questions/:questionId", requireAdmin, (_req, res) => {
  // TODO(adminUpdateQuestion): Update the given fields and return the question. 404 if missing.
  res.status(501).json({ code: "not_implemented", message: "adminUpdateQuestion is not implemented yet" });
});

adminRouter.delete("/admin/questions/:questionId", requireAdmin, (_req, res) => {
  // TODO(adminRetireQuestion): Set active = false (old answers still reference it). 204, or 404.
  res.status(501).json({ code: "not_implemented", message: "adminRetireQuestion is not implemented yet" });
});

adminRouter.put("/admin/players/:playerId/hidden", requireAdmin, (_req, res) => {
  // TODO(adminSetPlayerHidden): Set hidden = req.body.hidden. 204, or 404.
  res.status(501).json({ code: "not_implemented", message: "adminSetPlayerHidden is not implemented yet" });
});

adminRouter.delete("/admin/players/:playerId", requireAdmin, (_req, res) => {
  // TODO(adminDeletePlayer): Delete the player; runs and answers cascade. 204, or 404.
  res.status(501).json({ code: "not_implemented", message: "adminDeletePlayer is not implemented yet" });
});

adminRouter.get("/admin/events", requireAdmin, (_req, res) => {
  // TODO(adminListEvents): Return all events.
  res.status(501).json({ code: "not_implemented", message: "adminListEvents is not implemented yet" });
});

adminRouter.post("/admin/events", requireAdmin, (_req, res) => {
  // TODO(adminCreateEvent): Validate (slug is lowercase, digits and dashes), create, return 201.
  res.status(501).json({ code: "not_implemented", message: "adminCreateEvent is not implemented yet" });
});

adminRouter.get("/admin/stats", requireAdmin, (_req, res) => {
  // TODO(adminGetStats): Runs, unique and returning players, escape rate, average distance, runs
  // per hour, accuracy per category. Supports ?eventSlug, ?from, ?to, ?format (json or csv).
  res.status(501).json({ code: "not_implemented", message: "adminGetStats is not implemented yet" });
});
