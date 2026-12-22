import { type CarId, CARS } from '../content/cars';
import { AGES, type Age, ladderFor, START_STEP } from '../content/packs';

/** Players are pictures instead of names: no typing, and no personal data. */
export const AVATARS = ['fox', 'cat', 'bear', 'frog', 'bunny', 'penguin'] as const;
export type AvatarId = (typeof AVATARS)[number];

export interface Profile {
  /** Also the player's id: every animal can be taken once. */
  avatar: AvatarId;
  age: Age;
  step: number;
  streak: number;
  coins: number;
  car: CarId;
  owned: CarId[];
}

export function createProfile(avatar: AvatarId, age: Age): Profile {
  return { avatar, age, step: START_STEP[age], streak: 0, coins: 0, car: 'red', owned: ['red'] };
}

/** Buys and picks a car. Returns false, and changes nothing, if there are not enough coins. */
export function buyCar(profile: Profile, id: CarId): boolean {
  const car = CARS.find((c) => c.id === id);
  if (!car || profile.owned.includes(id) || profile.coins < car.price) return false;
  profile.coins -= car.price;
  profile.owned.push(id);
  profile.car = id;
  return true;
}

/** Reads saved players. Anything damaged is repaired or left out, so the game always starts. */
export function parseProfiles(json: string | null): Profile[] {
  let data: unknown;
  try {
    data = JSON.parse(json ?? '');
  } catch {
    return [];
  }
  const { profiles: list, version } = (data ?? {}) as { profiles?: unknown; version?: unknown };
  if (!Array.isArray(list)) return [];
  const result: Profile[] = [];
  for (const p of list as Partial<Profile>[]) {
    if (!p || !AVATARS.includes(p.avatar!) || !AGES.includes(p.age!) || result.some((r) => r.avatar === p.avatar)) continue;
    const profile = createProfile(p.avatar!, p.age!);
    if (Number.isInteger(p.step)) profile.step = Math.min(ladderFor(p.age!).length - 1, Math.max(0, p.step!));
    if (Number.isInteger(p.streak)) profile.streak = p.streak!;
    // Before version 2, five-year-olds shared the harder steps of the others: start them afresh.
    if (p.age === 5 && !(Number(version) >= 2)) Object.assign(profile, { step: 0, streak: 0 });
    if (Number.isInteger(p.coins)) profile.coins = Math.max(0, p.coins!);
    if (Array.isArray(p.owned)) profile.owned = CARS.map((c) => c.id).filter((id) => id === 'red' || p.owned!.includes(id));
    if (profile.owned.includes(p.car!)) profile.car = p.car!;
    result.push(profile);
  }
  return result;
}

export const serializeProfiles = (profiles: readonly Profile[]): string => JSON.stringify({ version: 2, profiles });
