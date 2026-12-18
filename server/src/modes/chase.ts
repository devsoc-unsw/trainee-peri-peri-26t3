// Rules for "chase" mode, from "Distance rules" in openapi.yaml. Keep database code out of here.
// Another mode would get its own file, picked by run.mode.

export const CHASE_CONFIG = {
  durationMs: 90_000, // length of a run (answering time only)
  startGapM: 40, // starting distance from the monster
  correctM: 20, // metres gained for a right answer
  speedBonusMaxM: 15, // for an instant answer, falling to 0 at speedBonusWindowMs
  speedBonusWindowMs: 5_000,
  streakThreshold: 3, // consecutive right answers needed for streakMultiplier to apply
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

export function monsterGain(answeringMs: number): number {
  return (Math.max(0, answeringMs) / 1000) * CHASE_CONFIG.monsterSpeedMps;
}

// Speed bonus falls linearly from speedBonusMaxM (instant answer) to 0 at speedBonusWindowMs.
export function speedBonus(responseMs: number): number {
  const { speedBonusMaxM, speedBonusWindowMs } = CHASE_CONFIG;
  const fraction = 1 - Math.max(0, responseMs) / speedBonusWindowMs;
  return Math.max(0, speedBonusMaxM * fraction);
}

export function scoreAnswer(
  state: ChaseState,
  correct: boolean,
  responseMs: number,
): { state: ChaseState; score: AnswerScore } {
  const monsterGainM = monsterGain(responseMs);
  const gapAfterMonster = state.gapM - monsterGainM;

  // The monster caught the player before they answered.
  if (gapAfterMonster <= 0) {
    return {
      state: { gapM: 0, streak: 0 },
      score: {
        gapDeltaM: -state.gapM,
        baseM: 0,
        speedBonusM: 0,
        streakMultiplier: 1,
        monsterGainM,
        lungeM: 0,
      },
    };
  }

  if (correct) {
    const streak = state.streak + 1;
    const multiplier = streak >= CHASE_CONFIG.streakThreshold ? CHASE_CONFIG.streakMultiplier : 1;
    const baseM = CHASE_CONFIG.correctM;
    const speedBonusM = speedBonus(responseMs);
    const gapM = gapAfterMonster + (baseM + speedBonusM) * multiplier;
    return {
      state: { gapM, streak },
      score: {
        gapDeltaM: gapM - state.gapM,
        baseM,
        speedBonusM,
        streakMultiplier: multiplier,
        monsterGainM,
        lungeM: 0,
      },
    };
  }

  const gapM = Math.max(0, gapAfterMonster - CHASE_CONFIG.wrongM);
  return {
    state: { gapM, streak: 0 },
    score: {
      gapDeltaM: gapM - state.gapM,
      baseM: 0,
      speedBonusM: 0,
      streakMultiplier: 1,
      monsterGainM,
      lungeM: CHASE_CONFIG.wrongM,
    },
  };
}

export function nextQuestionId(allIds: string[], askedIds: string[]): string {
  if (allIds.length === 0) throw new Error("No active questions");

  const counts = new Map<string, number>();
  for (const id of allIds) counts.set(id, 0);
  for (const id of askedIds) {
    if (counts.has(id)) counts.set(id, counts.get(id)! + 1);
  }

  const lastAsked = askedIds.at(-1);
  const pool = allIds.length > 1 ? allIds.filter((id) => id !== lastAsked) : allIds;
  const fewest = Math.min(...pool.map((id) => counts.get(id)!));
  const candidates = pool.filter((id) => counts.get(id) === fewest);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function isEaten(state: ChaseState): boolean {
  return state.gapM <= 0;
}

export function isEscaped(elapsedMs: number): boolean {
  return elapsedMs >= CHASE_CONFIG.durationMs;
}
