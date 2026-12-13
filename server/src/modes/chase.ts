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
  // TODO(chase.monsterGain): seconds * CHASE_CONFIG.monsterSpeedMps
  throw new Error(`monsterGain(${answeringMs}) is not implemented yet`);
}

export function scoreAnswer(
  state: ChaseState,
  correct: boolean,
  responseMs: number,
): { state: ChaseState; score: AnswerScore } {
  // TODO(chase.scoreAnswer): Subtract monsterGain(responseMs) first; if gapM <= 0, the monster
  // already caught the player (gap stays 0, streak resets). Otherwise right: +correctM plus speed
  // bonus, times streakMultiplier once the new streak >= streakThreshold. Wrong: -wrongM, reset
  // the streak. The gap can't go below 0.
  throw new Error(`scoreAnswer(${JSON.stringify(state)}, ${correct}, ${responseMs}) is not implemented yet`);
}

export function nextQuestionId(allIds: string[], askedIds: string[]): string {
  // TODO(chase.nextQuestionId): Pick a random id from the least-asked ids in allIds (so once all
  // have been asked, reshuffle and start a new cycle), without repeating askedIds.at(-1) when
  // allIds.length > 1.
  throw new Error(`nextQuestionId(${allIds.length} ids, ${askedIds.length} asked) is not implemented yet`);
}

export function isEaten(state: ChaseState): boolean {
  // TODO(chase.isEaten): gapM <= 0
  throw new Error(`isEaten(${JSON.stringify(state)}) is not implemented yet`);
}

export function isEscaped(elapsedMs: number): boolean {
  // TODO(chase.isEscaped): elapsedMs >= CHASE_CONFIG.durationMs
  throw new Error(`isEscaped(${elapsedMs}) is not implemented yet`);
}
