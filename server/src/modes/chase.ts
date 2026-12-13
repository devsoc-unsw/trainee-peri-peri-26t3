// Game rules for the "chase" mode: a monster chases you, right answers pull you ahead.
// Rules come from openapi.yaml ("Distance rules"). Routes call these functions; keep them free of
// database code so they're easy to reason about.
//
// Adding a game mode later: make a new file next to this one (e.g. modes/sprint.ts) exporting the
// same kinds of functions, and pick the file based on run.mode.

/** The numbers behind the rules. Tweak these to balance the game. */
export const CHASE_CONFIG = {
  durationMs: 90_000, // length of a run (answering time only)
  startGapM: 40, // starting distance from the monster
  correctM: 20, // metres gained for a right answer
  speedBonusMaxM: 15, // extra metres for a really fast answer...
  speedBonusWindowMs: 5_000, // ...shrinking to 0 at 5 seconds
  streakThreshold: 3, // right answers in a row before the multiplier starts
  streakMultiplier: 1.5,
  wrongM: 30, // metres lost for a wrong answer
  monsterSpeedMps: 1, // metres the monster gains per second of answering time
  factPauseCapMs: 5_000, // longest the fact card can pause the clock
};

/** What GET /modes returns for this mode. */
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
  gapDeltaM: number; // total change, including the monster catching up
  baseM: number;
  speedBonusM: number;
  streakMultiplier: number;
  monsterGainM: number;
  lungeM: number; // the penalty for a wrong answer
};

/** Distance the monster closes in `answeringMs` of answering time. */
export function monsterGain(answeringMs: number): number {
  // TODO(chase.monsterGain): metres = seconds * CHASE_CONFIG.monsterSpeedMps
  throw new Error(`monsterGain(${answeringMs}) is not implemented yet`);
}

/** Score one answer and return the new state plus a breakdown for the fact card. */
export function scoreAnswer(
  state: ChaseState,
  correct: boolean,
  responseMs: number,
): { state: ChaseState; score: AnswerScore } {
  // TODO(chase.scoreAnswer): Subtract monsterGain(responseMs). Right: +20 m, plus up to +15 m if under
  // 5 s, times 1.5 once the streak is 3+, streak + 1. Wrong: -30 m, streak back to 0. Gap can't go below 0.
  throw new Error(`scoreAnswer(${JSON.stringify(state)}, ${correct}, ${responseMs}) is not implemented yet`);
}

/**
 * Pick the next question for a run. Questions never run out: once every id in `allIds` has been
 * asked this run, start over (but don't repeat the question that was just asked).
 */
export function nextQuestionId(allIds: string[], askedIds: string[]): string {
  // TODO(chase.nextQuestionId): Pick a random id from allIds that isn't in askedIds. If none are left,
  // pick from all of them again, skipping the last one in askedIds.
  throw new Error(`nextQuestionId(${allIds.length} ids, ${askedIds.length} asked) is not implemented yet`);
}

/** The monster caught you. */
export function isEaten(state: ChaseState): boolean {
  // TODO(chase.isEaten): true when the gap is 0 or less
  throw new Error(`isEaten(${JSON.stringify(state)}) is not implemented yet`);
}

/** You survived the whole run. */
export function isEscaped(elapsedMs: number): boolean {
  // TODO(chase.isEscaped): true when elapsedMs has reached CHASE_CONFIG.durationMs
  throw new Error(`isEscaped(${elapsedMs}) is not implemented yet`);
}
