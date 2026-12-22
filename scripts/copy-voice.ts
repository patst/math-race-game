/** Copies the voice clips this game needs from a 3d-quiz-game checkout: npm run voice -- <folder> */
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { clipName, spokenTexts } from '../src/content/spoken';

const source = join(process.argv[2] ?? '../3d-quiz-game', 'public/audio/de');
const target = 'public/audio/de';
const { clips } = JSON.parse(readFileSync(join(source, 'manifest.json'), 'utf8')) as { clips: Record<string, string> };
const idOf = new Map(Object.entries(clips).map(([id, text]) => [text, id]));

const texts = spokenTexts();
const missing = texts.filter((t) => !idOf.has(t));
if (missing.length > 0) {
  console.error(`3d-quiz-game has no clip for:\n${missing.join('\n')}`);
  process.exit(1);
}
mkdirSync(target, { recursive: true });
for (const file of readdirSync(target)) if (file.endsWith('.mp3')) rmSync(join(target, file));
for (const text of texts) copyFileSync(join(source, `${idOf.get(text)}.mp3`), join(target, clipName(text)));
console.log(`${texts.length} clips copied`);
