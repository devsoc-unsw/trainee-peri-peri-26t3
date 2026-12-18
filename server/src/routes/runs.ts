// Game maths goes in modes/chase.ts. Compute times on the server, never trust the client's clock.
import { Router } from "express";

import { requirePlayer } from "../auth.js";
import { prisma } from "../db.js";
import type { Prisma, Question, Run } from "../generated/prisma/client.js";
import { isUuid, parseLimit } from "../http.js";
import {
  CHASE_CONFIG,
  CHASE_INFO,
  isEaten,
  nextQuestionId,
  scoreAnswer,
  settle,
  shuffledOptionOrder,
} from "../modes/chase.js";
import { rankedBestRuns } from "../ranking.js";
import { findCurrentEvent } from "./events.js";

export const runsRouter = Router();

// The client's timer can reach zero slightly before the server's.
const FINISH_ALLOWANCE_MS = 250;

// Answering time since the run was last saved. Fact cards only count once they pass the cap.
function runningMs(run: Run, now: Date): number {
  if (run.status === "question" && run.questionShownAt) {
    return Math.max(0, now.getTime() - run.questionShownAt.getTime());
  }
  if (run.status === "fact" && run.factOpenedAt) {
    return Math.max(0, now.getTime() - run.factOpenedAt.getTime() - CHASE_CONFIG.factPauseCapMs);
  }
  return 0;
}

// Saves changes only if the run hasn't moved on since it was loaded, e.g. from a double click.
// Returns false if it had.
async function saveRun(
  db: Prisma.TransactionClient,
  run: Run,
  data: Prisma.RunUncheckedUpdateManyInput,
): Promise<boolean> {
  const { count } = await db.run.updateMany({
    where: { id: run.id, status: run.status, answered: run.answered },
    data,
  });
  return count === 1;
}

// Ends the run if its time is up or the monster has caught up by now. Returns the latest run.
async function settleRun(run: Run, now: Date): Promise<Run> {
  const running = runningMs(run, now);
  const { state, elapsedMs, usedMs, outcome } = settle(run, run.elapsedMs, running);
  const alreadyOver = run.outcome !== null || run.status === "abandoned";
  if (alreadyOver || !outcome) return run;

  await saveRun(prisma, run, {
    status: outcome,
    outcome,
    gapM: state.gapM,
    elapsedMs,
    survivedMs: elapsedMs,
    // When it really ended, which may be well before this request.
    finishedAt: new Date(now.getTime() - (running - usedMs)),
  });
  return prisma.run.findUniqueOrThrow({ where: { id: run.id } });
}

// The player's own run, or null if there isn't one with that id.
async function findRun(runId: unknown, playerId: string | undefined): Promise<Run | null> {
  if (!isUuid(runId) || !playerId) return null;
  return prisma.run.findFirst({ where: { id: runId, playerId } });
}

async function pickQuestion(eventId: string | null, askedIds: string[]): Promise<Question | null> {
  const event = eventId ? await prisma.event.findUnique({ where: { id: eventId } }) : null;
  const questions = await prisma.question.findMany({
    where: { active: true, OR: [{ eventTag: null }, { eventTag: event?.questionEventTag ?? null }] },
  });
  if (questions.length === 0) return null;

  const id = nextQuestionId(
    questions.map((question) => question.id),
    askedIds,
  );
  return questions.find((question) => question.id === id) ?? null;
}

// The question as the player sees it. Never include the answer here.
async function toQuestionJson(run: Run) {
  if (run.status !== "question" || !run.currentQuestionId) return undefined;
  const question = await prisma.question.findUniqueOrThrow({ where: { id: run.currentQuestionId } });
  return {
    questionId: question.id,
    index: run.answered + 1,
    text: question.text,
    options: run.currentOptionOrder.map((index) => question.options[index]),
    category: question.category,
  };
}

// While the fact card is open, the answer just given, so a reload can show the card again.
async function toLastAnswerJson(run: Run) {
  if (run.status !== "fact" || !run.factOpenedAt) return {};
  const answer = await prisma.answer.findFirstOrThrow({
    where: { runId: run.id },
    orderBy: { createdAt: "desc" },
    include: { question: true },
  });
  return {
    lastAnswer: {
      correct: answer.correct,
      correctIndex: run.currentOptionOrder.indexOf(answer.question.correctIndex),
      fact: answer.question.fact,
      learnMoreUrl: answer.question.learnMoreUrl ?? undefined,
      gapDeltaM: answer.gapDeltaM,
      responseMs: answer.responseMs,
    },
    pauseEndsAt: new Date(run.factOpenedAt.getTime() + CHASE_CONFIG.factPauseCapMs),
  };
}

async function toResultJson(run: Run) {
  if (!run.outcome) return undefined;
  const best = (await rankedBestRuns(run.mode, run.playerId)).find((entry) => entry.playerId === run.playerId);
  return {
    outcome: run.outcome,
    distanceM: run.gapM,
    survivedMs: run.survivedMs,
    rank: best?.rank,
    personalBest: best?.id === run.id,
  };
}

async function toRunJson(run: Run, now: Date) {
  const { state, elapsedMs } = settle(run, run.elapsedMs, runningMs(run, now));
  return {
    runId: run.id,
    mode: run.mode,
    modeState: run.modeState,
    status: run.status,
    gapM: state.gapM,
    streak: run.streak,
    answered: run.answered,
    correct: run.correct,
    clock: {
      durationMs: CHASE_CONFIG.durationMs,
      elapsedMs,
      remainingMs: CHASE_CONFIG.durationMs - elapsedMs,
      serverTime: now,
    },
    question: await toQuestionJson(run),
    ...(await toLastAnswerJson(run)),
    result: await toResultJson(run),
  };
}

const NOT_FOUND = { code: "not_found", message: "Run not found" };
const NO_FACT_CARD = { code: "fact_card_not_open", message: "No fact card is open" };
const NO_QUESTIONS = { code: "no_questions", message: "There are no active questions" };

// TODO(rate limits): 429 when one player starts too many runs.
runsRouter.post("/runs", requirePlayer, async (req, res) => {
  const now = new Date();
  const playerId = req.playerId!;
  const { mode = CHASE_INFO.id, eventSlug } = req.body ?? {};

  if (mode !== CHASE_INFO.id) {
    res.status(422).json({ code: "unknown_mode", message: "No such game mode" });
    return;
  }
  if (eventSlug !== undefined && typeof eventSlug !== "string") {
    res.status(422).json({ code: "unknown_event", message: "No such event" });
    return;
  }
  const event = eventSlug
    ? await prisma.event.findUnique({ where: { slug: eventSlug } })
    : await findCurrentEvent();
  if (eventSlug && !event) {
    res.status(422).json({ code: "unknown_event", message: "No such event" });
    return;
  }

  const question = await pickQuestion(event?.id ?? null, []);
  if (!question) {
    res.status(503).json(NO_QUESTIONS);
    return;
  }

  // Settle first, so an old run that had already ended still counts.
  const activeRuns = await prisma.run.findMany({
    where: { playerId, status: { in: ["question", "fact"] } },
  });
  for (const activeRun of activeRuns) {
    const settled = await settleRun(activeRun, now);
    // Not saveRun: this must also work if an answer was saved a moment ago.
    await prisma.run.updateMany({
      where: { id: settled.id, status: { in: ["question", "fact"] } },
      data: { status: "abandoned", finishedAt: now },
    });
  }

  const startedAt = new Date();
  const run = await prisma.run.create({
    data: {
      playerId,
      eventId: event?.id,
      mode,
      gapM: CHASE_CONFIG.startGapM,
      currentQuestionId: question.id,
      currentOptionOrder: shuffledOptionOrder(question.options.length),
      questionShownAt: startedAt,
      startedAt,
    },
  });
  const { durationMs, startGapM, monsterSpeedMps, factPauseCapMs } = CHASE_CONFIG;
  res.status(201).json({
    ...(await toRunJson(run, startedAt)),
    config: { durationMs, startGapM, monsterSpeedMps, factPauseCapMs },
  });
});

// Must come before /runs/:runId.
runsRouter.get("/runs/recent", async (req, res) => {
  const { eventSlug } = req.query;
  const runs = await prisma.run.findMany({
    where: {
      outcome: { not: null },
      player: { hidden: false },
      event: typeof eventSlug === "string" ? { slug: eventSlug } : undefined,
    },
    orderBy: { finishedAt: "desc" },
    take: parseLimit(req.query.limit, 10, 50),
    include: { player: true },
  });
  res.json(
    runs.map((run) => ({
      runId: run.id,
      nickname: run.player.nickname,
      outcome: run.outcome,
      distanceM: run.gapM,
      finishedAt: run.finishedAt,
    })),
  );
});

runsRouter.get("/runs/:runId", requirePlayer, async (req, res) => {
  const now = new Date();
  const loaded = await findRun(req.params.runId, req.playerId);
  if (!loaded) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  const run = await settleRun(loaded, now);
  res.json(await toRunJson(run, now));
});

runsRouter.post("/runs/:runId/answers", requirePlayer, async (req, res) => {
  const now = new Date();
  const { questionId, index, choiceIndex } = req.body ?? {};
  const loaded = await findRun(req.params.runId, req.playerId);
  if (!loaded) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  const run = await settleRun(loaded, now);

  if (run.status === "fact") {
    const message = "Close the fact card before answering again";
    res.status(409).json({ code: "fact_card_open", message, run: await toRunJson(run, now) });
    return;
  }
  if (run.status !== "question" || !run.questionShownAt) {
    const message = "This run has ended";
    res.status(409).json({ code: "run_not_active", message, run: await toRunJson(run, now) });
    return;
  }
  if (questionId !== run.currentQuestionId || index !== run.answered + 1) {
    const message = "That isn't the current question";
    res.status(409).json({ code: "wrong_question", message, run: await toRunJson(run, now) });
    return;
  }
  const optionCount = run.currentOptionOrder.length;
  if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= optionCount) {
    res.status(422).json({ code: "invalid_choice", message: `choiceIndex must be 0 to ${optionCount - 1}` });
    return;
  }

  const question = await prisma.question.findUniqueOrThrow({ where: { id: questionId } });
  const order = run.currentOptionOrder;
  const pickedIndex = order[choiceIndex];
  const correct = pickedIndex === question.correctIndex;
  const responseMs = runningMs(run, now);
  const elapsedMs = run.elapsedMs + responseMs;
  const { state, score } = scoreAnswer(run, correct, responseMs);
  const { gapDeltaM, ...breakdown } = score;
  const eaten = isEaten(state);

  const changes = {
    status: eaten ? ("eaten" as const) : ("fact" as const),
    gapM: state.gapM,
    streak: state.streak,
    answered: run.answered + 1,
    correct: run.correct + (correct ? 1 : 0),
    elapsedMs,
    questionShownAt: null,
    factOpenedAt: now,
    ...(eaten && { outcome: "eaten" as const, survivedMs: elapsedMs, finishedAt: now }),
  };

  const saved = await prisma.$transaction(async (tx) => {
    const updated = await saveRun(tx, run, changes);
    if (!updated) return false;
    // Save the index in question.options, not the shuffled one, so stats can compare answers.
    await tx.answer.create({
      data: { runId: run.id, questionId, choiceIndex: pickedIndex, correct, responseMs, gapDeltaM },
    });
    return true;
  });

  if (!saved) {
    const latest = await prisma.run.findUniqueOrThrow({ where: { id: run.id } });
    const active = latest.status === "question" || latest.status === "fact";
    const error = active
      ? { code: "wrong_question", message: "This question was already answered" }
      : { code: "run_not_active", message: "This run has ended" };
    res.status(409).json({ ...error, run: await toRunJson(latest, now) });
    return;
  }
  res.json({
    correct,
    correctIndex: order.indexOf(question.correctIndex),
    fact: question.fact,
    learnMoreUrl: question.learnMoreUrl ?? undefined,
    gapDeltaM,
    breakdown,
    responseMs,
    // The run as this answer left it. A restart a moment later may already have abandoned it.
    run: await toRunJson({ ...run, ...changes }, now),
  });
});

runsRouter.post("/runs/:runId/continue", requirePlayer, async (req, res) => {
  const now = new Date();
  const loaded = await findRun(req.params.runId, req.playerId);
  if (!loaded) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  if (loaded.status !== "fact") {
    res.status(409).json(NO_FACT_CARD);
    return;
  }

  // Leaving the card open too long can use up the rest of the time. That's a result, not an error.
  const run = await settleRun(loaded, now);
  if (run.outcome) {
    res.json(await toRunJson(run, now));
    return;
  }
  // Another request may have changed the run while it was being settled.
  if (run.status !== "fact") {
    res.status(409).json(NO_FACT_CARD);
    return;
  }

  const answers = await prisma.answer.findMany({
    where: { runId: run.id },
    orderBy: { createdAt: "asc" },
  });
  const question = await pickQuestion(
    run.eventId,
    answers.map((answer) => answer.questionId),
  );
  if (!question) {
    res.status(503).json(NO_QUESTIONS);
    return;
  }

  const { state, elapsedMs } = settle(run, run.elapsedMs, runningMs(run, now));
  const shownAt = new Date();
  const saved = await saveRun(prisma, run, {
    status: "question",
    gapM: state.gapM,
    elapsedMs,
    currentQuestionId: question.id,
    currentOptionOrder: shuffledOptionOrder(question.options.length),
    questionShownAt: shownAt,
    factOpenedAt: null,
  });
  if (!saved) {
    res.status(409).json(NO_FACT_CARD);
    return;
  }
  const latest = await prisma.run.findUniqueOrThrow({ where: { id: run.id } });
  res.json(await toRunJson(latest, shownAt));
});

runsRouter.post("/runs/:runId/finish", requirePlayer, async (req, res) => {
  const now = new Date();
  const loaded = await findRun(req.params.runId, req.playerId);
  if (!loaded) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  const run = await settleRun(loaded, new Date(now.getTime() + FINISH_ALLOWANCE_MS));
  res.json(await toRunJson(run, now));
});
