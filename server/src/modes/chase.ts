// Rules for "chase" mode, from "Distance rules" in openapi.yaml. Keep database code out of here.
// Another mode would get its own file, picked by run.mode.

import { createHash, randomInt } from "node:crypto";

export const CHASE_CONFIG = {
  durationMs: 90_000, // length of a run (answering time only)
  startGapM: 40, // starting distance from the monster
  correctM: 20, // metres gained for a right answer
  speedBonusMaxM: 15, // for an instant answer, falling to 0 at speedBonusWindowMs
  speedBonusWindowMs: 5_000,
  streakThreshold: 3, // right answers in a row before streakMultiplier applies
  streakMultiplier: 1.5,
  wrongM: 30, // metres lost for a wrong answer
  monsterSpeedMps: 1,
  factPauseCapMs: 5_000, // max time the fact card pauses the clock
};

export const CHASE_INFO = {
  id: "chase",
  name: "Cave Chase",
  description: "Answer fast to outrun the monster for 90 seconds.",
  durationMs: CHASE_CONFIG.durationMs,
};

export type ChaseState = {
  gapM: number;
  streak: number;
};

export type AnswerScore = {
  gapDeltaM: number; // net change, after monsterGainM
  baseM: number;
  speedBonusM: number;
  streakMultiplier: number;
  monsterGainM: number;
  lungeM: number; // wrong-answer penalty
};

export type Outcome = "escaped" | "eaten";

export function monsterGain(answeringMs: number): number {
  return (answeringMs / 1000) * CHASE_CONFIG.monsterSpeedMps;
}

export function scoreAnswer(
  state: ChaseState,
  correct: boolean,
  responseMs: number,
): { state: ChaseState; score: AnswerScore } {
  const monsterGainM = monsterGain(responseMs);

  let baseM = 0;
  let speedBonusM = 0;
  let streakMultiplier = 1;
  let lungeM = 0;
  if (correct) {
    const speed = Math.max(0, 1 - responseMs / CHASE_CONFIG.speedBonusWindowMs);
    baseM = CHASE_CONFIG.correctM;
    speedBonusM = CHASE_CONFIG.speedBonusMaxM * speed;
    if (state.streak >= CHASE_CONFIG.streakThreshold) streakMultiplier = CHASE_CONFIG.streakMultiplier;
  } else {
    lungeM = CHASE_CONFIG.wrongM;
  }

  const gapM = Math.max(0, state.gapM - monsterGainM + (baseM + speedBonusM) * streakMultiplier - lungeM);
  return {
    state: { gapM, streak: correct ? state.streak + 1 : 0 },
    score: { gapDeltaM: gapM - state.gapM, baseM, speedBonusM, streakMultiplier, monsterGainM, lungeM },
  };
}

// Random pick from the least-asked questions, so every question comes up before any repeats.
export function nextQuestionId(allIds: string[], askedIds: string[]): string {
  const last = askedIds.at(-1);
  const candidates = allIds.length > 1 ? allIds.filter((id) => id !== last) : allIds;

  const timesAsked = (id: string) => askedIds.filter((askedId) => askedId === id).length;
  const fewest = Math.min(...candidates.map(timesAsked));
  const pool = candidates.filter((id) => timesAsked(id) === fewest);
  return pool[randomInt(pool.length)];
}

// The order a question's options are shown in: order[shownIndex] is the index in question.options.
// Worked out from the ids, so it stays the same for the whole run without being saved.
export function optionOrder(runId: string, questionId: string): number[] {
  const bytes = createHash("sha256").update(`${runId}:${questionId}`).digest();
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    const j = bytes[i] % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function isEaten(state: ChaseState): boolean {
  return state.gapM <= 0;
}

export function isEscaped(elapsedMs: number): boolean {
  return elapsedMs >= CHASE_CONFIG.durationMs;
}

// Runs the clock forward by runningMs, stopping early if the monster catches up or time runs out.
// Stopping early means a late request gets the same result as one sent on time.
export function settle(
  state: ChaseState,
  elapsedMs: number,
  runningMs: number,
): { state: ChaseState; elapsedMs: number; usedMs: number; outcome: Outcome | null } {
  const msUntilEaten = Math.ceil((state.gapM / CHASE_CONFIG.monsterSpeedMps) * 1000);
  const msUntilEscaped = CHASE_CONFIG.durationMs - elapsedMs;
  const usedMs = Math.min(runningMs, msUntilEaten, msUntilEscaped);

  // Set 0 directly when caught: subtracting can leave a tiny gap like 7e-15, and the run never ends.
  const gapM = usedMs === msUntilEaten ? 0 : Math.max(0, state.gapM - monsterGain(usedMs));
  const settled = { ...state, gapM };
  const total = elapsedMs + usedMs;
  const outcome = isEaten(settled) ? "eaten" : isEscaped(total) ? "escaped" : null;
  return { state: settled, elapsedMs: total, usedMs, outcome };
}
