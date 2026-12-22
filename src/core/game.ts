import { type Age, ladderFor } from '../content/packs';
import { adapt, type Difficulty } from './adapt';
import { nextRiddle, type Riddle, RIDDLES_PER_ROUND } from './riddles';
import type { Rng } from './rng';

/**
 * Pure game rules, no drawing. Distances (`d`) are measured from the car: 0 is at the car,
 * 1 is the top edge of the screen. That way the game plays the same on every screen size.
 */
export type ObstacleKind = 'rock' | 'works' | 'log';
export interface Obstacle { kind: ObstacleKind; lane: number; d: number; hit: boolean }
export interface RoadCoin { lane: number; d: number }
export interface Gate { d: number; riddle: Riddle; chosen: number | null }
export type Phase = 'drive' | 'riddle' | 'feedback' | 'done';
export type GameEvent = 'riddle' | 'correct' | 'wrong' | 'bump' | 'coin' | 'next' | 'done';

export interface Game {
  age: Age;
  /** Changes during the round with every answer. */
  difficulty: Difficulty;
  /** Speed factor of the car. */
  carSpeed: number;
  phase: Phase;
  /** Seconds in the current phase. */
  t: number;
  lane: number;
  score: number;
  /** Coins earned in this round. */
  earned: number;
  /** Riddles so far, the current one last. */
  riddles: Riddle[];
  index: number;
  results: boolean[];
  obstacles: Obstacle[];
  coins: RoadCoin[];
  gate: Gate | null;
  /** Distance driven, for the scenery. */
  dist: number;
  speed: number;
  /** Seconds left of slowing down after a bump. */
  stun: number;
}

export const GATE_START = 1.2;
/** The nose of the car reaches the signs. */
export const GATE_HIT = 0.14;
export const HIT_RANGE = 0.12;
const COIN_RANGE = 0.09;
const COINS_PER_ROW = 2;
/** Coins for a right answer, on top of the point. */
export const ANSWER_COINS = 5;
export const STUN_TIME = 1;
/** Long enough to hear the solution. */
export const FEEDBACK_TIME = { correct: 2.4, wrong: 3.2 };

export function createGame(rng: Rng, age: Age, difficulty: Difficulty, carSpeed = 1): Game {
  const game: Game = {
    age, difficulty, carSpeed, phase: 'drive', t: 0, lane: 1, score: 0, earned: 0, riddles: [], index: 0, results: [],
    obstacles: [], coins: [], gate: null, dist: 0, speed: ladderFor(age)[difficulty.step]!.cruise * carSpeed, stun: 0,
  };
  startDrive(game, rng, 1);
  return game;
}

export function steer(game: Game, lane: number): void {
  if (game.phase !== 'done') game.lane = Math.min(2, Math.max(0, lane));
}

function startDrive(game: Game, rng: Rng, rows: number): void {
  game.phase = 'drive';
  game.t = 0;
  game.riddles.push(nextRiddle(rng, game.age, game.difficulty.step, game.index, new Set(game.riddles.map((r) => r.text))));
  for (let i = 0; i < rows; i++) {
    const d = 1.2 + i * 0.65;
    // Often in the way of the car, so that steering is needed.
    const first = i === 0 && rng.next() < 0.6 ? game.lane : rng.int(0, 2);
    const lanes = [first];
    if (rng.next() < ladderFor(game.age)[game.difficulty.step]!.doubleRow) lanes.push((first + rng.int(1, 2)) % 3);
    for (const lane of lanes) {
      game.obstacles.push({ kind: rng.pick(['rock', 'works', 'log'] as const), lane, d, hit: false });
    }
    // Always in a free lane, so coins show the way and never lead into something.
    const lane = rng.pick([0, 1, 2].filter((l) => !lanes.includes(l)));
    for (let c = 0; c < COINS_PER_ROW; c++) game.coins.push({ lane, d: d + c * 0.16 });
  }
}

export function step(game: Game, rng: Rng, dt: number): GameEvent[] {
  if (game.phase === 'done') return [];
  const events: GameEvent[] = [];
  const pack = ladderFor(game.age)[game.difficulty.step]!;
  const cruise = pack.cruise * game.carSpeed;
  game.t += dt;
  game.stun = Math.max(0, game.stun - dt);

  const target =
    game.phase === 'feedback' ? 0.1
    : game.gate ? (GATE_START - GATE_HIT) / pack.travel
    : game.stun > 0 ? cruise * 0.25
    : cruise;
  game.speed += (target - game.speed) * Math.min(1, dt * 6);
  const move = game.speed * dt;
  game.dist += move;
  for (const o of game.obstacles) o.d -= move;
  game.obstacles = game.obstacles.filter((o) => o.d > -0.7);
  if (game.gate) game.gate.d -= move;
  for (const c of game.coins) c.d -= move;
  game.coins = game.coins.filter((c) => {
    const taken = c.lane === game.lane && Math.abs(c.d) < COIN_RANGE;
    if (taken) {
      game.earned++;
      events.push('coin');
    }
    return !taken && c.d > -0.7;
  });

  if (game.phase === 'drive') {
    const bump = game.obstacles.find((o) => !o.hit && o.lane === game.lane && Math.abs(o.d) < HIT_RANGE);
    if (bump) {
      bump.hit = true;
      game.stun = STUN_TIME;
      events.push('bump');
    }
    // The road is always clear while a riddle is on.
    if (game.stun === 0 && game.obstacles.every((o) => o.hit || o.d < -HIT_RANGE) && game.coins.every((c) => c.d < 0)) {
      game.phase = 'riddle';
      game.t = 0;
      events.push('riddle');
    }
  } else if (game.phase === 'riddle') {
    if (!game.gate) {
      if (game.t >= pack.lead) game.gate = { d: GATE_START, riddle: game.riddles[game.index]!, chosen: null };
    } else if (game.gate.d <= GATE_HIT) {
      const correct = game.lane === game.gate.riddle.correctLane;
      game.gate.chosen = game.lane;
      game.results.push(correct);
      if (correct) {
        game.score++;
        game.earned += ANSWER_COINS;
      }
      game.difficulty = adapt(game.difficulty, correct, ladderFor(game.age).length);
      game.phase = 'feedback';
      game.t = 0;
      events.push(correct ? 'correct' : 'wrong');
    }
  } else if (game.t >= (game.results.at(-1) ? FEEDBACK_TIME.correct : FEEDBACK_TIME.wrong)) {
    game.gate = null;
    game.index++;
    if (game.index >= RIDDLES_PER_ROUND) {
      game.phase = 'done';
      events.push('done');
    } else {
      startDrive(game, rng, 2);
      events.push('next');
    }
  }
  return events;
}

/** Everyone who finishes gets at least one star. */
export function stars(score: number, total: number): 1 | 2 | 3 {
  return score >= total * 0.9 ? 3 : score >= total * 0.6 ? 2 : 1;
}
