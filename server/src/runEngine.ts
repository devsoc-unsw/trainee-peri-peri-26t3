// Shared run logic for routes/runs.ts and routes/leaderboards.ts: the clock, settling a run at
// its first deadline, turning a database row into the RunState the API returns, and ranking.
import { randomInt } from "node:crypto";

import { prisma } from "./db.js";
import type { Question, Run } from "./generated/prisma/client.js";
import { CHASE_CONFIG, monsterGain } from "./modes/chase.js";

export const ACTIVE_STATUSES = ["question", "fact"] as const;
export const FINISHED_STATUSES = ["escaped", "eaten"] as const;

// Lets the client's timer run slightly ahead of the server's when it calls /finish.
export const FINISH_ALLOWANCE_MS = 750;

export function isActive(run: Run): boolean {
  return run.status === "question" || run.status === "fact";
}

// When the clock (re)started for the current stretch of answering time, or null if it isn't running.
// Question: from questionShownAt. Fact card: paused until factOpenedAt + factPauseCapMs.
export function clockStart(run: Run): Date | null {
  if (run.status === "question" && run.questionShownAt) return run.questionShownAt;
  if (run.status === "fact" && run.factOpenedAt) {
    return new Date(run.factOpenedAt.getTime() + CHASE_CONFIG.factPauseCapMs);
  }
  return null;
}

// Answering time on the clock right now that hasn't been added to run.elapsedMs yet.
export function runningMs(run: Run, now: Date): number {
  const start = clockStart(run);
  if (!start) return 0;
  return Math.max(0, now.getTime() - start.getTime());
}

// Time until each deadline, measured from clockStart.
function deadlines(run: Run) {
  const msToEscape = Math.max(0, CHASE_CONFIG.durationMs - run.elapsedMs);
  const msToEaten = Math.max(0, (run.gapM / CHASE_CONFIG.monsterSpeedMps) * 1000);
  return { msToEscape, msToEaten };
}

// If a deadline has passed, end the run at whichever came first and save it. Returns the
// (possibly updated) run. Safe to call on any run, any number of times.
export async function settleRun(run: Run, now: Date): Promise<Run> {
  if (!isActive(run)) return run;
  const start = clockStart(run);
  if (!start) return run;

  const running = runningMs(run, now);
  const { msToEscape, msToEaten } = deadlines(run);
  const first = Math.min(msToEscape, msToEaten);
  if (running < first) return run;

  const finishedAt = new Date(start.getTime() + first);
  const escaped = msToEscape < msToEaten;
  const elapsedMs = Math.round(run.elapsedMs + first);

  // updateMany with the old status guards against two requests settling the same run.
  await prisma.run.updateMany({
    where: { id: run.id, status: run.status },
    data: {
      status: escaped ? "escaped" : "eaten",
      outcome: escaped ? "escaped" : "eaten",
      gapM: escaped ? Math.max(0, run.gapM - monsterGain(first)) : 0,
      elapsedMs,
      survivedMs: elapsedMs,
      finishedAt,
      factOpenedAt: null,
    },
  });
  return prisma.run.findUniqueOrThrow({ where: { id: run.id } });
}

// Fisher-Yates shuffle of [0, 1, 2, 3]: currentOptionOrder[shownIndex] = original index.
export function shuffledOrder(length: number): number[] {
  const order = Array.from({ length }, (_, i) => i);
  // Yes/no and true/false keep their order; flipping them just confuses players.
  if (length <= 2) return order;
  for (let i = order.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// ---------- Ranking ----------

type Rankable = {
  playerId: string;
  outcome: string | null;
  gapM: number;
  survivedMs: number | null;
  finishedAt: Date | null;
};

// Negative when a ranks above b. Escaped beats eaten; escaped by distance, eaten by time
// survived; ties go to the earlier run.
export function compareRuns(a: Rankable, b: Rankable): number {
  const aEscaped = a.outcome === "escaped" ? 1 : 0;
  const bEscaped = b.outcome === "escaped" ? 1 : 0;
  if (aEscaped !== bEscaped) return bEscaped - aEscaped;
  if (aEscaped) {
    if (a.gapM !== b.gapM) return b.gapM - a.gapM;
  } else if ((a.survivedMs ?? 0) !== (b.survivedMs ?? 0)) {
    return (b.survivedMs ?? 0) - (a.survivedMs ?? 0);
  }
  return (a.finishedAt?.getTime() ?? 0) - (b.finishedAt?.getTime() ?? 0);
}

export type BestRun = Rankable & { id: string; nickname: string };

// Every non-hidden player's best finished run, best first. Fine for booth-sized data.
export async function bestRunsByPlayer(mode = "chase"): Promise<BestRun[]> {
  const runs = await prisma.run.findMany({
    where: { status: { in: [...FINISHED_STATUSES] }, mode, player: { hidden: false } },
    include: { player: { select: { nickname: true } } },
  });
  const best = new Map<string, BestRun>();
  for (const run of runs) {
    const candidate: BestRun = { ...run, nickname: run.player.nickname };
    const current = best.get(run.playerId);
    if (!current || compareRuns(candidate, current) < 0) best.set(run.playerId, candidate);
  }
  return [...best.values()].sort(compareRuns);
}

// ---------- Turning a run into the API's RunState ----------

function roundM(value: number): number {
  return Math.round(value * 10) / 10;
}

function clockFor(run: Run, now: Date) {
  const elapsedMs = Math.min(CHASE_CONFIG.durationMs, Math.round(run.elapsedMs + runningMs(run, now)));
  return {
    durationMs: CHASE_CONFIG.durationMs,
    elapsedMs,
    remainingMs: CHASE_CONFIG.durationMs - elapsedMs,
    serverTime: now.toISOString(),
  };
}

export function questionView(run: Run, question: Question) {
  return {
    questionId: question.id,
    index: run.answered + 1,
    text: question.text,
    options: run.currentOptionOrder.map((original) => question.options[original]),
    category: question.category,
  };
}

export async function lastAnswerCard(run: Run) {
  const answer = await prisma.answer.findFirst({
    where: { runId: run.id },
    orderBy: { createdAt: "desc" },
    include: { question: true },
  });
  if (!answer) return null;
  return {
    correct: answer.correct,
    // The fact card shows the right option in the order the player saw it.
    correctIndex: run.currentOptionOrder.indexOf(answer.question.correctIndex),
    fact: answer.question.fact,
    ...(answer.question.learnMoreUrl ? { learnMoreUrl: answer.question.learnMoreUrl } : {}),
    gapDeltaM: roundM(answer.gapDeltaM),
    responseMs: answer.responseMs,
  };
}

async function resultFor(run: Run) {
  const best = await bestRunsByPlayer(run.mode);
  const others = best.filter((entry) => entry.playerId !== run.playerId);
  const me = { ...run, nickname: "" };
  const rank = others.filter((entry) => compareRuns(entry, me) < 0).length + 1;
  const myBest = best.find((entry) => entry.playerId === run.playerId);
  return {
    outcome: run.outcome,
    distanceM: roundM(run.gapM),
    survivedMs: run.survivedMs ?? run.elapsedMs,
    rank,
    personalBest: !myBest || myBest.id === run.id,
  };
}

export async function runState(run: Run, now = new Date()) {
  const base = {
    runId: run.id,
    mode: run.mode,
    modeState: run.modeState ?? {},
    status: run.status,
    // Live gap: the monster keeps closing in while the clock runs.
    gapM: roundM(Math.max(0, run.gapM - monsterGain(runningMs(run, now)))),
    streak: run.streak,
    answered: run.answered,
    correct: run.correct,
    clock: clockFor(run, now),
  };

  if (run.status === "question" && run.currentQuestionId) {
    const question = await prisma.question.findUniqueOrThrow({ where: { id: run.currentQuestionId } });
    return { ...base, question: questionView(run, question) };
  }
  if (run.status === "fact" && run.factOpenedAt) {
    return {
      ...base,
      lastAnswer: await lastAnswerCard(run),
      pauseEndsAt: new Date(run.factOpenedAt.getTime() + CHASE_CONFIG.factPauseCapMs).toISOString(),
    };
  }
  if (run.status === "escaped" || run.status === "eaten") {
    return { ...base, result: await resultFor(run) };
  }
  return base;
}

// ---------- Questions ----------

// Active questions for this run: untagged ones, plus ones tagged for the run's event.
export async function questionPool(run: Pick<Run, "eventId">): Promise<string[]> {
  let eventTag: string | null = null;
  if (run.eventId) {
    const event = await prisma.event.findUnique({ where: { id: run.eventId } });
    eventTag = event?.questionEventTag ?? null;
  }
  const questions = await prisma.question.findMany({
    where: {
      active: true,
      OR: eventTag ? [{ eventTag: null }, { eventTag }] : [{ eventTag: null }],
    },
    select: { id: true },
  });
  return questions.map((q) => q.id);
}

// Today's event in Sydney time, if any.
export async function currentEvent(now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Sydney",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now); // YYYY-MM-DD
  const date = new Date(`${today}T00:00:00.000Z`);
  return prisma.event.findFirst({ where: { startsOn: { lte: date }, endsOn: { gte: date } } });
}
