import { type Age, type Question, questionsFor } from '../content/packs';
import type { Rng } from './rng';

export const RIDDLES_PER_ROUND = 10;

export interface Riddle extends Question {
  /** Signs from left to right, ascending. */
  choices: [number, number, number];
  correctLane: number;
}

/**
 * Three ascending numbers near the answer. The lane of the answer is chosen first: picking random
 * neighbours and sorting them would put the answer in the middle about two times out of three,
 * and a child could win by not steering at all.
 */
export function withChoices(rng: Rng, q: Question): Riddle {
  const lanes = [0, 1, 2].filter((lane) => q.answer - lane >= q.min && q.answer + (2 - lane) <= q.max);
  const correctLane = rng.pick(lanes);
  const below = near(rng, correctLane, q.answer - q.min).map((d) => q.answer - d);
  const above = near(rng, 2 - correctLane, q.max - q.answer).map((d) => q.answer + d);
  const choices = [...below, q.answer, ...above].sort((a, b) => a - b) as [number, number, number];
  return { ...q, choices, correctLane };
}

/** `count` different distances, from 1 up to 3 at most. */
function near(rng: Rng, count: number, room: number): number[] {
  const distances = Array.from({ length: Math.min(3, room) }, (_, i) => i + 1);
  return rng.shuffle(distances).slice(0, count);
}

/** The next riddle. Question types take turns, and no question in `seen` comes again. */
export function nextRiddle(rng: Rng, age: Age, step: number, index: number, seen: ReadonlySet<string>): Riddle {
  const questions = questionsFor(step, age);
  for (let tries = 0; ; tries++) {
    // Move on to the next type after a while, in case one has run out of new questions.
    const q = questions[(index + Math.floor(tries / 50)) % questions.length]!(rng);
    if (!seen.has(q.text) || tries > 1000) return withChoices(rng, q);
  }
}
