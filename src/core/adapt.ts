import { LADDER } from '../content/packs';

/** Right answers in a row until it gets harder, and wrong ones until it gets easier. */
export const UP_AFTER = 4;
export const DOWN_AFTER = 2;

export interface Difficulty {
  /** Index into LADDER. */
  step: number;
  /** Answers in a row since the last change: above 0 right, below 0 wrong. */
  streak: number;
}

/** One step at a time, and only after a streak, so that a lucky guess changes nothing. */
export function adapt({ step, streak }: Difficulty, correct: boolean): Difficulty {
  const next = correct ? Math.max(0, streak) + 1 : Math.min(0, streak) - 1;
  if (next >= UP_AFTER) return { step: Math.min(LADDER.length - 1, step + 1), streak: 0 };
  if (next <= -DOWN_AFTER) return { step: Math.max(0, step - 1), streak: 0 };
  return { step, streak: next };
}
