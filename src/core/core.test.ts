import { describe, expect, it } from 'vitest';
import { boltsOf, CARS } from '../content/cars';
import { type Age, AGES, ladderFor, START_STEP } from '../content/packs';
import { adapt } from './adapt';
import { buyCar, createProfile, parseProfiles, serializeProfiles } from './save';
import { createGame, step, steer, stars, type Game } from './game';
import { nextRiddle, type Riddle, RIDDLES_PER_ROUND } from './riddles';
import { existsSync } from 'node:fs';
import { clipName, spokenTexts } from '../content/spoken';
import { createRng, type Rng } from './rng';

const seeds = Array.from({ length: 300 }, (_, i) => i);
const STEPS = ladderFor(8).map((_, i) => i);
const STEPS_5 = ladderFor(5).map((_, i) => i);
/** Every step there is, with an age that has it. */
const ALL: [Age, number][] = [...STEPS_5.map((s): [Age, number] => [5, s]), ...STEPS.map((s): [Age, number] => [8, s])];
const LIMIT = [10, 10, 10, 20, 20, 20];

/** Ten riddles of one step, as if the difficulty never changed. */
function createRound(rng: Rng, step: number, age: Age = 8): Riddle[] {
  const round: Riddle[] = [];
  for (let i = 0; i < RIDDLES_PER_ROUND; i++) round.push(nextRiddle(rng, age, step, i, new Set(round.map((r) => r.text))));
  return round;
}

/** Works out the answer from the text alone, independent of the generators. */
function solve(text: string): number {
  const calc = text.match(/^(\d+) ([+−]) (\d+) = \?$/);
  if (calc) return calc[2] === '+' ? Number(calc[1]) + Number(calc[3]) : Number(calc[1]) - Number(calc[3]);
  if (/^\d+$/.test(text)) return Number(text);
  const [a, b] = text.split(/\s+/).map(Number) as [number, number];
  expect(b).toBe(a + 1);
  return b + 1;
}

describe.each(ALL)('riddles for age %i on step %i', (age, step) => {
  it('are right, unique, in range, with three ascending signs', () => {
    for (const seed of seeds) {
      const round = createRound(createRng(seed), step, age);
      expect(round).toHaveLength(RIDDLES_PER_ROUND);
      expect(new Set(round.map((r) => r.text)).size).toBe(RIDDLES_PER_ROUND);
      for (const r of round) {
        expect(solve(r.text)).toBe(r.answer);
        expect(r.choices[r.correctLane]).toBe(r.answer);
        expect(r.choices[0]).toBeLessThan(r.choices[1]);
        expect(r.choices[1]).toBeLessThan(r.choices[2]);
        expect(r.choices[0]).toBeGreaterThanOrEqual(0);
        expect(r.choices[2]).toBeLessThanOrEqual(age === 5 ? 10 : LIMIT[step]!);
        if (r.dots) expect(r.dots.a + (r.dots.add ?? 0) - (r.dots.take ?? 0)).toBe(r.answer);
      }
    }
  });

  it('cannot be won by staying in one lane', () => {
    const perLane = [0, 0, 0];
    for (const seed of seeds) for (const r of createRound(createRng(seed), step, age)) perLane[r.correctLane]!++;
    for (const n of perLane) expect(n / (seeds.length * RIDDLES_PER_ROUND)).toBeLessThan(0.45);
  });
});

describe('age 5', () => {
  it('has its own steps: no minus, nothing above 10, dots for every plus, some numbers to find', () => {
    for (const step of STEPS_5) for (const seed of seeds) {
      const round = createRound(createRng(seed), step, 5);
      expect(round.some((r) => r.listen)).toBe(true);
      for (const r of round) {
        expect(r.text + r.say.question).not.toMatch(/−|minus/);
        for (const n of [r.answer, ...r.choices, ...r.text.match(/\d+/g)!.map(Number)]) expect(n).toBeLessThanOrEqual(10);
        if (r.text.includes('+')) expect(r.dots).toBeDefined();
      }
    }
  });
  it('stays there while climbing during rounds', () => {
    for (const s0 of STEPS_5) for (const seed of seeds.slice(0, 20)) {
      const { game } = play(s0, seed, perfect, 1, 5);
      expect([game.score, game.earned, game.difficulty.step]).toEqual([10, 88, 2]);
      expect(game.riddles.filter((r) => r.text.includes('−') || r.answer > 10)).toEqual([]);
    }
  });
  it('is not changed for the other ages', () => {
    for (const age of [6, 7, 8] as const) for (const step of STEPS) {
      expect(seeds.some((seed) => createRound(createRng(seed), step, age).some((r) => r.listen))).toBe(false);
    }
  });
});

function play(step0: number, seed: number, drive: (g: Game) => void, carSpeed = 1, age: Age = 8) {
  const rng = createRng(seed);
  const game = createGame(rng, age, { step: step0, streak: 0 }, carSpeed);
  let bumps = 0;
  let seconds = 0;
  let last = 0;
  let thinking = 0;
  while (game.phase !== 'done') {
    drive(game);
    if (game.phase === 'riddle' && game.index === 0) thinking += 1 / 60;
    for (const e of step(game, rng, 1 / 60)) if (e === 'bump') bumps++;
    // Plain checks: expect() on every frame made these tests many times slower.
    if (game.score < last) throw new Error('points went down');
    last = game.score;
    // Nothing on the road ahead while a riddle is on.
    if (game.phase === 'riddle' && (game.obstacles.some((o) => !o.hit && o.d >= 0) || game.coins.some((c) => c.d >= 0))) {
      throw new Error('something is on the road during a riddle');
    }
    if ((seconds += 1 / 60) > 600) throw new Error('round never ends');
  }
  return { game, bumps, seconds, thinking };
}

/** Avoids everything, collects every coin and knows every answer. */
function perfect(g: Game): void {
  if (g.gate) return steer(g, g.gate.riddle.correctLane);
  const coin = g.coins.filter((c) => c.d > -0.09).sort((a, b) => a.d - b.d)[0];
  if (coin && !g.obstacles.some((o) => o.lane === coin.lane && Math.abs(o.d) < 0.2)) steer(g, coin.lane);
}

describe('a round', () => {
  it.each(CARS)('$id car: a perfect driver gets 10 points and all coins, and never bumps', ({ speed }) => {
    for (const s0 of STEPS) for (const seed of seeds.slice(0, 12)) {
      const { game, bumps } = play(s0, seed, perfect, speed);
      // 19 rows with 2 coins each, and 5 for every right answer: the same in every car.
      expect([game.score, bumps, game.earned]).toEqual([10, 0, 88]);
      expect(new Set(game.riddles.map((r) => r.text)).size).toBe(10);
    }
  });

  it('is always 10 riddles, also when everything is wrong', () => {
    const { game, seconds } = play(1, 7, (g) => g.gate && steer(g, (g.gate.riddle.correctLane + 1) % 3));
    expect(game.score).toBe(0);
    expect(game.results).toEqual(Array(10).fill(false));
    expect(game.difficulty.step).toBe(0);
    expect(seconds).toBeLessThan(300);
  });

  it('gives the same time to think in every car', () => {
    const times = CARS.map((c) => play(0, 3, perfect, c.speed).thinking);
    expect(Math.max(...times) - Math.min(...times)).toBeLessThan(0.7);
  });

  it('gives one to three stars', () => {
    expect([0, 5, 6, 8, 9, 10].map((n) => stars(n, 10))).toEqual([1, 1, 2, 2, 3, 3]);
  });
});

describe('difficulty', () => {
  const run = (answers: string, step0: number) => [...answers].reduce((d, a) => adapt(d, a === '+', STEPS.length), { step: step0, streak: 0 }).step;
  it('goes up after 4 right in a row and down after 2 wrong in a row', () => {
    expect(run('+++', 1)).toBe(1);
    expect(run('++++', 1)).toBe(2);
    expect(run('+++-+++', 1)).toBe(1);
    expect(run('--', 1)).toBe(0);
    expect(run('-+-+-', 1)).toBe(1);
    expect(run('++++++++++', 1)).toBe(3); // at most two steps in one round
  });
  it('stays on the ladder', () => {
    expect(run('--------', 0)).toBe(0);
    expect(run('+'.repeat(60), 0)).toBe(STEPS.length - 1);
  });
  it('starts by age, from easy to hard', () => {
    expect(AGES.map((a) => START_STEP[a])).toEqual([0, 1, 2, 3]);
  });
});

describe('players', () => {
  it('buy cars with coins, once, and only with enough of them', () => {
    const p = createProfile('cat', 5);
    p.coins = 60;
    expect(buyCar(p, 'jet')).toBe(false);
    expect(buyCar(p, 'blue')).toBe(true);
    expect([p.coins, p.car, p.owned]).toEqual([10, 'blue', ['red', 'blue']]);
    expect(buyCar(p, 'blue')).toBe(false);
    expect(p.coins).toBe(10);
  });
  it('are the same after saving and loading', () => {
    const p = { ...createProfile('frog', 7), coins: 33, step: 4, streak: -1 };
    expect(parseProfiles(serializeProfiles([p]))).toEqual([p]);
  });
  it('at age 5 start afresh on the easier steps, and keep coins and cars', () => {
    const old = { avatar: 'fox', age: 5, step: 4, streak: 2, coins: 70, car: 'blue', owned: ['red', 'blue'] };
    const [p] = parseProfiles(JSON.stringify({ version: 1, profiles: [old, { ...old, avatar: 'cat', age: 7 }] }));
    expect(p).toEqual({ ...old, step: 0, streak: 0 });
    expect(parseProfiles(JSON.stringify({ version: 1, profiles: [{ ...old, age: 7 }] }))[0]!.step).toBe(4);
    const now = { ...p!, step: 2, streak: 1 };
    expect(parseProfiles(serializeProfiles([now]))).toEqual([now]);
  });
  it('survive damaged data', () => {
    for (const bad of [null, '', '{', 'null', '[]', '{"profiles":5}', '{"profiles":[null,{"avatar":"dog","age":5}]}']) expect(parseProfiles(bad)).toEqual([]);
    const odd = parseProfiles('{"profiles":[{"avatar":"fox","age":6,"coins":-4,"step":99,"car":"jet","owned":["x"]}]}');
    expect(odd).toEqual([{ ...createProfile('fox', 6), step: STEPS.length - 1 }]);
  });
  it('see faster cars with more bolts and higher prices', () => {
    for (let i = 1; i < CARS.length; i++) {
      expect(CARS[i]!.speed).toBeGreaterThan(CARS[i - 1]!.speed);
      expect(CARS[i]!.price).toBeGreaterThan(CARS[i - 1]!.price);
      expect(boltsOf(CARS[i]!.id)).toBe(i + 1);
    }
  });
});

describe('voice', () => {
  it('has a clip for everything that can be spoken (npm run voice -- <3d-quiz-game folder>)', () => {
    const texts = spokenTexts();
    expect(texts.length).toBeGreaterThan(100);
    expect(texts.filter((t) => !existsSync(`public/audio/de/${clipName(t)}`))).toEqual([]);
    expect(new Set(texts.map(clipName)).size).toBe(texts.length);
  });

  it('says the same riddle that is shown', () => {
    for (const [age, step] of ALL) for (const seed of seeds) for (const r of createRound(createRng(seed), step, age)) {
      const shown = r.text.match(/\d+/g)!.map(Number);
      const asked = r.say.question.match(/\d+/g)!.map(Number);
      expect(asked).toEqual(r.text.includes('=') || r.listen ? shown : shown.slice(-1));
      expect(r.say.question.includes('minus')).toBe(r.text.includes('−'));
      expect(r.say.solved.match(/\d+/g)!.map(Number)).toEqual(r.listen ? [r.answer] : [...asked, r.answer]);
    }
  });
});
