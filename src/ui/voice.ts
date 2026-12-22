import { clipName } from '../content/spoken';
import { ctx, isMuted } from './sound';

/**
 * Reads riddles aloud with recorded clips, so it sounds the same on every device. If a clip cannot
 * be loaded, a German voice installed on the device takes over (never an online one).
 */
const clips = new Map<string, Promise<AudioBuffer | null>>();
let playing: AudioBufferSourceNode | null = null;
/** Goes up with every request, so a clip that arrives late stays silent. */
let request = 0;

function load(text: string): Promise<AudioBuffer | null> {
  const audio = ctx;
  if (!audio) return Promise.resolve(null);
  let clip = clips.get(text);
  if (!clip) {
    clip = fetch(`${import.meta.env.BASE_URL}audio/de/${clipName(text)}`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => audio.decodeAudioData(data))
      .catch(() => {
        clips.delete(text); // try again next time
        return null;
      });
    clips.set(text, clip);
  }
  return clip;
}

export async function preloadSpeech(texts: readonly string[]): Promise<void> {
  await Promise.all(texts.map(load));
}

/** Resolves to false if the text cannot be heard, so that it has to be shown instead. */
export async function speak(text: string, delay = 0): Promise<boolean> {
  stopSpeech();
  if (isMuted()) return false;
  const mine = request;
  const due = performance.now() + delay * 1000;
  const buffer = await load(text);
  if (mine !== request) return true; // something newer is being said
  if (!buffer || !ctx) return deviceVoice(text);
  playing = ctx.createBufferSource();
  playing.buffer = buffer;
  playing.connect(ctx.destination);
  playing.start(ctx.currentTime + Math.max(0, due - performance.now()) / 1000);
  return ctx.state === 'running';
}

export function stopSpeech(): void {
  request++;
  playing?.stop();
  playing = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

function deviceVoice(text: string): boolean {
  if (!('speechSynthesis' in window)) return false;
  const voice = speechSynthesis.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith('de'));
  if (!voice) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  speechSynthesis.speak(utterance);
  return true;
}
