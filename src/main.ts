import '@fontsource/lilita-one';
import './ui/styles.css';
import { AGES, type Age } from './content/packs';
import { createGame, type Game, type GameEvent, stars, steer, step } from './core/game';
import type { Riddle } from './core/riddles';
import { createRng } from './core/rng';
import { isMuted, sounds, toggleMute, unlockSound } from './ui/sound';
import { RoadView } from './ui/view';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const app = $('app');
const view = new RoadView($<HTMLCanvasElement>('road'), app);
const rng = createRng((Date.now() ^ (Math.random() * 2 ** 32)) >>> 0);

type Screen = 'start' | 'play' | 'paused' | 'end';
let screen: Screen = 'start';
let game: Game = createGame(rng, 5);
/** Empty road behind the start screen. */
game.obstacles = [];

function show(next: Screen): void {
  screen = next;
  $('start').hidden = next !== 'start';
  $('paused').hidden = next !== 'paused';
  $('end').hidden = next !== 'end';
  $('hud').hidden = $('pips').hidden = next === 'start' || next === 'end';
}

function start(age: Age): void {
  unlockSound();
  game = createGame(rng, age);
  $('bar').classList.remove('show');
  $('flash').classList.remove('show');
  updateHud();
  show('play');
}

function updateHud(): void {
  $('score').textContent = String(game.score);
  $('pips').replaceChildren(
    ...game.riddles.map((_, i) => {
      const li = document.createElement('li');
      const result = game.results[i];
      li.className = result === undefined ? (i === game.results.length ? 'now' : '') : result ? 'ok' : 'no';
      return li;
    }),
  );
}

function showRiddle(r: Riddle): void {
  $('riddle').textContent = r.text;
  const dots: HTMLElement[] = [];
  if (r.dots) {
    const { a, add = 0, take = 0 } = r.dots;
    for (let i = 0; i < a + add; i++) {
      const dot = document.createElement('i');
      if (i >= a) dot.className = i === a ? 'b gap' : 'b';
      else if (i >= a - take) dot.className = 'off';
      dots.push(dot);
    }
  }
  $('dots').replaceChildren(...dots);
  $('bar').classList.add('show');
}

function showStars(): void {
  const n = stars(game.score, game.riddles.length);
  $('stars').setAttribute('aria-label', `${n} von 3 Sternen`);
  $('stars').innerHTML = [1, 2, 3]
    .map((i) => `<svg viewBox="0 0 100 96" class="${i <= n ? 'on' : ''}"><path d="M50 6 63 35 95 38 71 59 78 90 50 74 22 90 29 59 5 38 37 35Z"/></svg>`)
    .join('');
  $('result').textContent = `${game.score} von ${game.riddles.length} Punkten`;
}

function handle(event: GameEvent): void {
  sounds[event]();
  const riddle = game.riddles[game.index];
  if (event === 'riddle') showRiddle(riddle!);
  if (event === 'correct' || event === 'wrong') {
    // Both times the solved riddle is shown; only the right answer gets the "+1".
    $('riddle').textContent = riddle!.text.replace('?', String(riddle!.answer));
    if (event === 'correct') {
      $('flash').textContent = '+1';
      $('flash').classList.add('show');
    }
    updateHud();
  }
  if (event === 'done') {
    showStars();
    show('end');
  }
}

let last = performance.now();
function frame(now: number): void {
  // Long gaps (tab in the background) must not make the game jump.
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (screen === 'play') {
    const before = game.phase;
    step(game, rng, dt).forEach(handle);
    if (before === 'feedback' && game.phase !== 'feedback') {
      $('bar').classList.remove('show');
      $('flash').classList.remove('show');
    }
  } else if (screen === 'start') game.dist += dt * 0.25;
  view.draw(game, dt);
  requestAnimationFrame(frame);
}

function goTo(lane: number): void {
  if (screen !== 'play') return;
  const before = game.lane;
  steer(game, lane);
  if (game.lane !== before) sounds.steer();
}

// Swipe: one lane per swipe distance. Tap: straight to that lane.
const SWIPE = 32;
let touch: { id: number; x: number; swiped: boolean } | null = null;
app.addEventListener('pointerdown', (e) => {
  if (screen !== 'play' || (e.target as Element).closest('button')) return;
  touch = { id: e.pointerId, x: e.clientX, swiped: false };
});
app.addEventListener('pointermove', (e) => {
  if (touch?.id !== e.pointerId) return;
  const dx = e.clientX - touch.x;
  if (Math.abs(dx) < (touch.swiped ? SWIPE * 2.5 : SWIPE)) return;
  goTo(game.lane + Math.sign(dx));
  touch.x = e.clientX;
  touch.swiped = true;
});
app.addEventListener('pointerup', (e) => {
  if (touch?.id !== e.pointerId) return;
  if (!touch.swiped) goTo(view.laneAt(e.clientX));
  touch = null;
});
app.addEventListener('pointercancel', () => (touch = null));
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') goTo(game.lane - 1);
  else if (e.key === 'ArrowRight') goTo(game.lane + 1);
  else if (e.key === 'Escape') screen === 'play' ? pause() : screen === 'paused' && show('play');
});

function pause(): void {
  if (screen !== 'play') return;
  $('sound').textContent = isMuted() ? 'Ton einschalten' : 'Ton ausschalten';
  show('paused');
}
document.addEventListener('visibilitychange', () => document.hidden && pause());
$('pause').onclick = pause;
$('resume').onclick = () => show('play');
$('sound').onclick = () => {
  toggleMute();
  $('sound').textContent = isMuted() ? 'Ton einschalten' : 'Ton ausschalten';
};
const toStart = () => {
  $('bar').classList.remove('show');
  $('flash').classList.remove('show');
  game = createGame(rng, game.age);
  game.obstacles = [];
  show('start');
};
$('quit').onclick = toStart;
$('change').onclick = toStart;
$('again').onclick = () => start(game.age);

for (const age of AGES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = String(age);
  button.setAttribute('aria-label', `${age} Jahre`);
  button.onclick = () => start(age);
  $('ages').append(button);
}

// Canvas text does not trigger font loading by itself.
void document.fonts.load("40px 'Lilita One'", '0123456789');
if (import.meta.env.DEV) Object.assign(window, { race: () => game });
requestAnimationFrame(frame);
