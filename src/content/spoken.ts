import { createRng } from '../core/rng';
import { AGES, ladderFor } from './packs';

/** Said in the garage, where the cars stand from slow to fast. */
export const GARAGE_TEXT = 'schnell, schneller, am schnellsten.';

/** File name of a sentence: "Was ist 1 plus 2?" → "was-ist-1-plus-2.mp3" */
export function clipName(text: string): string {
  return `${text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.mp3`;
}

/** Every sentence the game can say. The packs are small, so many tries find all questions. */
export function spokenTexts(): string[] {
  const texts = new Set<string>([GARAGE_TEXT]);
  for (const level of new Set(AGES.flatMap(ladderFor).flatMap((step) => step.questions))) {
    const rng = createRng(1);
    for (let i = 0; i < 20_000; i++) {
      const { say } = level(rng);
      texts.add(say.question).add(say.solved);
    }
  }
  return [...texts].sort();
}
