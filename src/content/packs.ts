import type { Rng } from '../core/rng';

/**
 * Question levels taken over from patst/3d-quiz-game (src/modules/challenges/math-*), where they
 * are mapped to the Lower Saxony curriculum. The names say which type and level they come from.
 *
 * That game has no time pressure, this one does. So each age starts with questions from roughly
 * one school year below what the curriculum mapping would allow.
 */
export type Age = 5 | 6 | 7 | 8;
export const AGES: readonly Age[] = [5, 6, 7, 8];

export interface Question {
  /** With "?" where the answer goes. */
  text: string;
  answer: number;
  /** Spoken German for the question and for the solved riddle. Needs a clip, see voice.ts. */
  say: { question: string; solved: string };
  /** Smallest and largest number that may appear on a sign. */
  min: number;
  max: number;
  /** Shown as dots, so the child can count: two groups, or `take` of `a` crossed out. */
  dots?: { a: number; add?: number; take?: number };
}
export type QuestionLevel = (rng: Rng) => Question;

function add(a: number, b: number, max: number, dots: boolean): Question {
  return {
    text: `${a} + ${b} = ?`, answer: a + b, min: 0, max,
    say: { question: `Was ist ${a} plus ${b}?`, solved: `${a} plus ${b} ist ${a + b}.` },
    ...(dots && { dots: { a, add: b } }),
  };
}
function sub(a: number, b: number, max: number, dots: boolean): Question {
  return {
    text: `${a} − ${b} = ?`, answer: a - b, min: 0, max,
    say: { question: `Was ist ${a} minus ${b}?`, solved: `${a} minus ${b} ist ${a - b}.` },
    ...(dots && { dots: { a, take: b } }),
  };
}
function pair(rng: Rng, maxSum: number): [number, number] {
  const sum = rng.int(2, maxSum);
  const a = rng.int(1, sum - 1);
  return [a, sum - a];
}
function minuend(rng: Rng, min: number, max: number): [number, number] {
  const a = rng.int(min, max);
  return [a, rng.int(1, a - 1)];
}

/** Next number, up to 10: "4  5  ?" */
export const neighbors1: QuestionLevel = (rng) => {
  const n = rng.int(2, 9);
  return {
    text: `${n - 1}   ${n}   ?`, answer: n + 1, min: 1, max: 10,
    say: { question: `Welche Zahl kommt nach ${n}?`, solved: `Nach ${n} kommt ${n + 1}.` },
  };
};
/** Sum up to 5, with dots. Signs may go up to 10, or 5 would always hang on the right. */
export const addition1: QuestionLevel = (rng) => add(...pair(rng, 5), 10, true);
/** Sum up to 10, with dots. */
export const addition2: QuestionLevel = (rng) => add(...pair(rng, 10), 10, true);
/** Sum up to 10, numbers only. */
export const addition3: QuestionLevel = (rng) => add(...pair(rng, 10), 10, false);
/** Up to 20 without carrying (12 + 5). */
export const addition4: QuestionLevel = (rng) => {
  const ones = rng.int(0, 8);
  return add(10 + ones, rng.int(1, 9 - ones), 20, false);
};
/** Take away from up to 5, with dots. */
export const subtraction1: QuestionLevel = (rng) => sub(...minuend(rng, 2, 5), 5, true);
/** Take away from up to 10, numbers only. */
export const subtraction3: QuestionLevel = (rng) => sub(...minuend(rng, 3, 10), 10, false);
/** Up to 20 without borrowing (17 − 5). */
export const subtraction4: QuestionLevel = (rng) => {
  const ones = rng.int(1, 9);
  return sub(10 + ones, rng.int(1, ones), 20, false);
};
/** Up to 20 with carrying (8 + 5). */
export const addition5: QuestionLevel = (rng) => {
  const a = rng.int(2, 9);
  return add(a, rng.int(Math.max(1, 10 - a), 9), 20, false);
};
/** Up to 20 with borrowing (13 − 5). */
export const subtraction5: QuestionLevel = (rng) => {
  const ones = rng.int(1, 8);
  return sub(10 + ones, rng.int(ones + 1, 9), 20, false);
};
/** Doubles up to 5 + 5. */
export const double1: QuestionLevel = (rng) => {
  const n = rng.int(1, 5);
  return add(n, n, 10, false);
};

export interface Step {
  questions: readonly QuestionLevel[];
  /** Seconds the riddle is on screen before the signs come into view. */
  lead: number;
  /** Seconds from the signs coming into view until the car reaches them. */
  travel: number;
  /** Driving speed between riddles, in screens (top edge to car) per second. */
  cruise: number;
  /** Seconds after which the question is spoken a second time; not set = only once. */
  repeat?: number;
  /** Chance that a row of obstacles blocks two lanes instead of one. */
  doubleRow: number;
}

/**
 * From easy to hard. The game moves along these steps by how well a child does (core/adapt.ts);
 * the age only decides where a new player starts.
 */
export const LADDER: readonly Step[] = [
  { questions: [addition1, neighbors1], lead: 3.5, travel: 6.5, repeat: 5.5, cruise: 0.36, doubleRow: 0 },
  { questions: [addition2, addition1, subtraction1], lead: 3, travel: 6, repeat: 5, cruise: 0.4, doubleRow: 0 },
  { questions: [addition3, subtraction3, double1], lead: 2.5, travel: 5.5, cruise: 0.45, doubleRow: 0.3 },
  { questions: [addition4, subtraction4, addition3, subtraction3], lead: 2.5, travel: 5, cruise: 0.5, doubleRow: 0.4 },
  { questions: [addition4, addition5, subtraction4], lead: 2.5, travel: 5, cruise: 0.5, doubleRow: 0.4 },
  // Carrying and borrowing need more thinking, so there is more time again.
  { questions: [addition5, subtraction5], lead: 2.5, travel: 6, cruise: 0.5, doubleRow: 0.4 },
];

/** Index into LADDER. */
export const START_STEP: Record<Age, number> = { 5: 0, 6: 1, 7: 2, 8: 3 };

const MINUS: readonly QuestionLevel[] = [subtraction1, subtraction3, subtraction4, subtraction5];

/** The questions of a step for one age. Five-year-olds never get minus, however far they climb. */
export function questionsFor(step: number, age: Age): readonly QuestionLevel[] {
  const { questions } = LADDER[step]!;
  return age === 5 ? questions.filter((q) => !MINUS.includes(q)) : questions;
}
