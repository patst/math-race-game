import { describe, expect, it } from 'vitest';
import { AGES, PACKS } from '../content/packs';
import { createGame, step, steer, stars, type Game } from './game';
import { createRound, RIDDLES_PER_ROUND } from './riddles';
import { existsSync } from 'node:fs';
import { clipName, spokenTexts } from '../content/spoken';
import { createRng } from './rng';

const seeds = Array.from({ length: 300 }, (_, i) => i);
const LIMIT = { 5: 10, 6: 10, 7: 10, 8: 20 } as const;

/** Works out the answer from the text alone, independent of the generators. */
function solve(text: string): number {
  const calc = text.match(/^(\d+) ([+−]) (\d+) = \?$/);
  if (calc) return calc[2] === '+' ? Number(calc[1]) + Number(calc[3]) : Number(calc[1]) - Number(calc[3]);
  const [a, b] = text.split(/\s+/).map(Number) as [number, number];
  expect(b).toBe(a + 1);
  return b + 1;
}

describe.each(AGES)('riddles for age %i', (age) => {
  it('are right, unique, in range, with three ascending signs', () => {
    for (const seed of seeds) {
      const round = createRound(createRng(seed), age);
      expect(round).toHaveLength(RIDDLES_PER_ROUND);
      expect(new Set(round.map((r) => r.text)).size).toBe(RIDDLES_PER_ROUND);
      for (const r of round) {
        expect(solve(r.text)).toBe(r.answer);
        expect(r.choices[r.correctLane]).toBe(r.answer);
        expect(r.choices[0]).toBeLessThan(r.choices[1]);
        expect(r.choices[1]).toBeLessThan(r.choices[2]);
        expect(r.choices[0]).toBeGreaterThanOrEqual(0);
        expect(r.choices[2]).toBeLessThanOrEqual(LIMIT[age]);
        if (r.dots) expect(r.dots.a + (r.dots.add ?? 0) - (r.dots.take ?? 0)).toBe(r.answer);
      }
    }
  });

  it('cannot be won by staying in one lane', () => {
    const perLane = [0, 0, 0];
    for (const seed of seeds) for (const r of createRound(createRng(seed), age)) perLane[r.correctLane]!++;
    for (const n of perLane) expect(n / (seeds.length * RIDDLES_PER_ROUND)).toBeLessThan(0.45);
  });
});

function play(age: (typeof AGES)[number], seed: number, drive: (g: Game) => void) {
  const rng = createRng(seed);
  const game = createGame(rng, age);
  let bumps = 0;
  let seconds = 0;
  let last = 0;
  while (game.phase !== 'done') {
    drive(game);
    for (const e of step(game, rng, 1 / 60)) if (e === 'bump') bumps++;
    expect(game.score).toBeGreaterThanOrEqual(last); // points only ever go up
    last = game.score;
    // No obstacle ahead while a riddle is on.
    if (game.phase === 'riddle') expect(game.obstacles.every((o) => o.hit || o.d < 0)).toBe(true);
    if ((seconds += 1 / 60) > 600) throw new Error('round never ends');
  }
  return { game, bumps, seconds };
}

describe('voice', () => {
  it('has a clip for everything that can be spoken (npm run voice -- <3d-quiz-game folder>)', () => {
    const texts = spokenTexts();
    expect(texts.length).toBeGreaterThan(100);
    expect(texts.filter((t) => !existsSync(`public/audio/de/${clipName(t)}`))).toEqual([]);
    expect(new Set(texts.map(clipName)).size).toBe(texts.length);
  });

  it('says the same riddle that is shown', () => {
    for (const age of AGES) for (const seed of seeds) for (const r of createRound(createRng(seed), age)) {
      const shown = r.text.match(/\d+/g)!.map(Number);
      const asked = r.say.question.match(/\d+/g)!.map(Number);
      expect(asked).toEqual(r.text.includes('=') ? shown : shown.slice(-1));
      expect(r.say.question.includes('minus')).toBe(r.text.includes('−'));
      expect(r.say.solved.match(/\d+/g)!.map(Number)).toEqual([...asked, r.answer]);
    }
  });
});

describe('a round', () => {
  it.each(AGES)('age %i: a perfect driver gets 10 points and never bumps', (age) => {
    for (const seed of seeds.slice(0, 40)) {
      const { game, bumps } = play(age, seed, (g) => {
        if (g.gate) return steer(g, g.gate.riddle.correctLane);
        const row = Math.min(...g.obstacles.filter((o) => o.d > -0.12).map((o) => o.d));
        const blocked = g.obstacles.filter((o) => Math.abs(o.d - row) < 0.01).map((o) => o.lane);
        if (blocked.includes(g.lane)) steer(g, [0, 1, 2].find((l) => !blocked.includes(l))!);
      });
      expect([game.score, bumps]).toEqual([10, 0]);
    }
  });

  it.each(AGES)('age %i: always wrong still finishes with 0 points', (age) => {
    const { game, seconds } = play(age, 7, (g) => g.gate && steer(g, (g.gate.riddle.correctLane + 1) % 3));
    expect(game.score).toBe(0);
    expect(game.results).toEqual(Array(10).fill(false));
    expect(seconds).toBeLessThan(300);
  });

  it('gives younger children more time', () => {
    const time = AGES.map((a) => PACKS[a].lead + PACKS[a].travel);
    expect(time).toEqual([...time].sort((a, b) => b - a));
  });

  it('gives one to three stars', () => {
    expect([0, 5, 6, 8, 9, 10].map((s) => stars(s, 10))).toEqual([1, 1, 2, 2, 3, 3]);
  });
});
