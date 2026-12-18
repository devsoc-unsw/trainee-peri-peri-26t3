// Game maths goes in modes/chase.ts. Compute times on the server, never trust the client's clock.
// Clock, settling and RunState building live in ../runEngine.ts.
import { Router, type Response } from "express";

import { requirePlayer } from "../auth.js";
import { prisma } from "../db.js";
import { CHASE_CONFIG, monsterGain, nextQuestionId, scoreAnswer } from "../modes/chase.js";
import {
  ACTIVE_STATUSES,
  FINISH_ALLOWANCE_MS,
  currentEvent,
  questionPool,
  runState,
  runningMs,
  settleRun,
  shuffledOrder,
} from "../runEngine.js";

export const runsRouter = Router();

// Loads the caller's run, or sends 404 and returns null.
async function loadOwnRun(runId: string, playerId: string | undefined, res: Response) {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const run = uuid.test(runId) ? await prisma.run.findUnique({ where: { id: runId } }) : null;
  if (!run || run.playerId !== playerId) {
    res.status(404).json({ code: "not_found", message: "Run not found" });
    return null;
  }
  return run;
}

runsRouter.post("/runs", requirePlayer, async (req, res) => {
  const playerId = req.playerId!;
  const now = new Date();

  // One active run per player: starting again abandons the old one.
  await prisma.run.updateMany({
    where: { playerId, status: { in: [...ACTIVE_STATUSES] } },
    data: { status: "abandoned", finishedAt: now, factOpenedAt: null },
  });

  const eventSlug = typeof req.body?.eventSlug === "string" ? req.body.eventSlug : null;
  const event = eventSlug
    ? await prisma.event.findUnique({ where: { slug: eventSlug } })
    : await currentEvent(now);

  const pool = await questionPool({ eventId: event?.id ?? null });
  if (pool.length === 0) {
    res.status(503).json({ code: "no_questions", message: "No active questions. Run the seed first." });
    return;
  }
  const firstQuestionId = nextQuestionId(pool, []);
  const firstQuestion = await prisma.question.findUniqueOrThrow({ where: { id: firstQuestionId } });

  const run = await prisma.run.create({
    data: {
      playerId,
      eventId: event?.id ?? null,
      mode: "chase",
      gapM: CHASE_CONFIG.startGapM,
      currentQuestionId: firstQuestionId,
      currentOptionOrder: shuffledOrder(firstQuestion.options.length),
      questionShownAt: now,
    },
  });

  res.status(201).json({
    ...(await runState(run, now)),
    config: {
      durationMs: CHASE_CONFIG.durationMs,
      startGapM: CHASE_CONFIG.startGapM,
      monsterSpeedMps: CHASE_CONFIG.monsterSpeedMps,
      factPauseCapMs: CHASE_CONFIG.factPauseCapMs,
    },
  });
});

// Must come before /runs/:runId.
runsRouter.get("/runs/recent", async (req, res) => {
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const eventSlug = typeof req.query.eventSlug === "string" ? req.query.eventSlug : undefined;
  const runs = await prisma.run.findMany({
    where: {
      status: { in: ["escaped", "eaten"] },
      player: { hidden: false },
      ...(eventSlug ? { event: { slug: eventSlug } } : {}),
    },
    orderBy: { finishedAt: "desc" },
    take: limit,
    include: { player: { select: { nickname: true } } },
  });
  res.json(
    runs.map((run) => ({
      runId: run.id,
      nickname: run.player.nickname,
      outcome: run.outcome,
      distanceM: Math.round(run.gapM * 10) / 10,
      finishedAt: run.finishedAt,
    })),
  );
});

runsRouter.get("/runs/:runId", requirePlayer, async (req, res) => {
  const found = await loadOwnRun(req.params.runId as string, req.playerId, res);
  if (!found) return;
  const now = new Date();
  const run = await settleRun(found, now);
  res.json(await runState(run, now));
});

runsRouter.post("/runs/:runId/answers", requirePlayer, async (req, res) => {
  const found = await loadOwnRun(req.params.runId as string, req.playerId, res);
  if (!found) return;
  const now = new Date();
  const run = await settleRun(found, now);

  const { questionId, index, choiceIndex } = req.body ?? {};
  if (
    typeof questionId !== "string" ||
    !Number.isInteger(index) ||
    !Number.isInteger(choiceIndex) ||
    choiceIndex < 0 ||
    choiceIndex >= Math.max(2, run.currentOptionOrder.length)
  ) {
    res.status(422).json({ code: "validation_error", message: "Send questionId, index and a valid choiceIndex" });
    return;
  }

  if (run.status !== "question") {
    const code = run.status === "fact" ? "fact_card_open" : "run_not_active";
    res.status(409).json({ code, message: "This run isn't waiting for an answer", run: await runState(run, now) });
    return;
  }
  if (questionId !== run.currentQuestionId || index !== run.answered + 1) {
    res.status(409).json({ code: "wrong_question", message: "That isn't the current question", run: await runState(run, now) });
    return;
  }

  const question = await prisma.question.findUniqueOrThrow({ where: { id: run.currentQuestionId } });
  const originalIndex = run.currentOptionOrder[choiceIndex];
  const correct = originalIndex === question.correctIndex;
  const responseMs = runningMs(run, now);

  const { state, score } = scoreAnswer({ gapM: run.gapM, streak: run.streak }, correct, responseMs);
  const elapsedMs = Math.round(run.elapsedMs + responseMs);
  const eaten = state.gapM <= 0;

  // The status + answered check stops a double tap from scoring the same question twice.
  const updated = await prisma.$transaction(async (tx) => {
    const { count } = await tx.run.updateMany({
      where: { id: run.id, status: "question", answered: run.answered },
      data: {
        gapM: state.gapM,
        streak: state.streak,
        answered: run.answered + 1,
        correct: run.correct + (correct ? 1 : 0),
        elapsedMs,
        status: eaten ? "eaten" : "fact",
        factOpenedAt: eaten ? null : now,
        ...(eaten ? { outcome: "eaten", survivedMs: elapsedMs, finishedAt: now } : {}),
      },
    });
    if (count === 0) return null;
    await tx.answer.create({
      data: {
        runId: run.id,
        questionId: question.id,
        choiceIndex: originalIndex,
        correct,
        responseMs: Math.round(responseMs),
        gapDeltaM: score.gapDeltaM,
      },
    });
    return tx.run.findUniqueOrThrow({ where: { id: run.id } });
  });

  if (!updated) {
    const latest = await prisma.run.findUniqueOrThrow({ where: { id: run.id } });
    res.status(409).json({ code: "wrong_question", message: "Already answered", run: await runState(latest, now) });
    return;
  }

  const round = (m: number) => Math.round(m * 10) / 10;
  res.json({
    correct,
    correctIndex: run.currentOptionOrder.indexOf(question.correctIndex),
    fact: question.fact,
    ...(question.learnMoreUrl ? { learnMoreUrl: question.learnMoreUrl } : {}),
    gapDeltaM: round(score.gapDeltaM),
    responseMs: Math.round(responseMs),
    breakdown: {
      baseM: round(score.baseM),
      speedBonusM: round(score.speedBonusM),
      streakMultiplier: score.streakMultiplier,
      monsterGainM: round(score.monsterGainM),
      lungeM: round(score.lungeM),
    },
    run: await runState(updated, now),
  });
});

runsRouter.post("/runs/:runId/continue", requirePlayer, async (req, res) => {
  const found = await loadOwnRun(req.params.runId as string, req.playerId, res);
  if (!found) return;
  const now = new Date();
  const run = await settleRun(found, now);

  // A deadline passed while the fact card was open: return the finished run.
  if (run.status === "escaped" || run.status === "eaten") {
    res.json(await runState(run, now));
    return;
  }
  if (run.status !== "fact") {
    res.status(409).json({ code: "no_fact_card", message: "No fact card is open" });
    return;
  }

  // Time past the fact-card cap counts as answering time, and the monster moves during it.
  const overtimeMs = runningMs(run, now);
  const asked = await prisma.answer.findMany({
    where: { runId: run.id },
    orderBy: { createdAt: "asc" },
    select: { questionId: true },
  });
  const pool = await questionPool(run);
  const nextId = nextQuestionId(pool, asked.map((a) => a.questionId));
  const nextQuestion = await prisma.question.findUniqueOrThrow({ where: { id: nextId } });

  const { count } = await prisma.run.updateMany({
    where: { id: run.id, status: "fact" },
    data: {
      status: "question",
      elapsedMs: Math.round(run.elapsedMs + overtimeMs),
      gapM: Math.max(0, run.gapM - monsterGain(overtimeMs)),
      currentQuestionId: nextId,
      currentOptionOrder: shuffledOrder(nextQuestion.options.length),
      questionShownAt: now,
      factOpenedAt: null,
    },
  });
  const latest = await prisma.run.findUniqueOrThrow({ where: { id: run.id } });
  if (count === 0 && latest.status !== "question") {
    res.status(409).json({ code: "no_fact_card", message: "No fact card is open" });
    return;
  }
  res.json(await runState(latest, now));
});

runsRouter.post("/runs/:runId/finish", requirePlayer, async (req, res) => {
  const found = await loadOwnRun(req.params.runId as string, req.playerId, res);
  if (!found) return;
  const now = new Date();
  // Settle as if slightly later, so a client timer a little ahead of ours still ends the run.
  const run = await settleRun(found, new Date(now.getTime() + FINISH_ALLOWANCE_MS));
  res.json(await runState(run, now));
});
