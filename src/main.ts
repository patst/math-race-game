import '@fontsource/lilita-one';
import './ui/styles.css';
import { boltsOf, type CarId, carById, CARS } from './content/cars';
import { AGES } from './content/packs';
import { GARAGE_TEXT } from './content/spoken';
import { ANSWER_COINS, createGame, type Game, type GameEvent, stars, steer, step } from './core/game';
import { type Riddle, RIDDLES_PER_ROUND } from './core/riddles';
import { createRng } from './core/rng';
import { AVATARS, type AvatarId, buyCar, createProfile, parseProfiles, type Profile, serializeProfiles } from './core/save';
import { BOLT, CHECK, COIN, face, LOCK, PLAY } from './ui/pictures';
import { isMuted, sounds, toggleMute, unlockSound } from './ui/sound';
import { spriteUrl } from './ui/sprites';
import { RoadView } from './ui/view';
import { preloadSpeech, speak, stopSpeech } from './ui/voice';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const app = $('app');
const view = new RoadView($<HTMLCanvasElement>('road'), app);
const rng = createRng((Date.now() ^ (Math.random() * 2 ** 32)) >>> 0);

const SCREENS = ['players', 'create', 'delete', 'garage', 'paused', 'end'] as const;
type Screen = (typeof SCREENS)[number] | 'play';
let screen: Screen = 'players';

// Pull request previews live on the same address as the real game; the path keeps them apart.
const SAVE_KEY = `math-race.save:${location.pathname.replace(/index\.html$/, '')}`;
let players: Profile[] = [];
try {
  players = parseProfiles(localStorage.getItem(SAVE_KEY));
} catch {
  // Storage can be blocked; players are then only kept until the page is closed.
}
function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, serializeProfiles(players));
  } catch {
    // See above.
  }
}

let player: Profile = createProfile('fox', 5);
let game: Game = emptyRoad();

/** Behind the menus. */
function emptyRoad(): Game {
  const g = createGame(rng, 5, { step: 0, streak: 0 });
  g.obstacles = [];
  g.coins = [];
  return g;
}

function show(next: Screen): void {
  screen = next;
  if (next !== 'play') stopSpeech();
  for (const id of SCREENS) $(id).hidden = id !== next;
  $('hud').hidden = $('pips').hidden = next !== 'play' && next !== 'paused';
}

function clearRoad(): void {
  $('bar').classList.remove('show');
  $('flash').classList.remove('show');
}

function start(): void {
  unlockSound();
  game = createGame(rng, player.age, { step: player.step, streak: player.streak }, carById(player.car).speed);
  preloadCurrent();
  clearRoad();
  updateHud();
  show('play');
}

function preloadCurrent(): void {
  const { say } = game.riddles[game.index]!;
  void preloadSpeech([say.question, say.solved]);
}

function updateHud(): void {
  $('score').textContent = String(game.score);
  $('purse').textContent = String(player.coins);
  $('pips').replaceChildren(
    ...Array.from({ length: RIDDLES_PER_ROUND }, (_, i) => {
      const li = document.createElement('li');
      const result = game.results[i];
      li.className = result === undefined ? (i === game.results.length ? 'now' : '') : result ? 'ok' : 'no';
      return li;
    }),
  );
}

function showRiddle(r: Riddle): void {
  // A number to listen for stays hidden; in its place the speaker button gets big.
  $('riddle').textContent = r.listen ? '' : r.text;
  $('bar').classList.toggle('listen', !!r.listen);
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

/** Shows and says the current riddle. Without sound, a number to listen for is shown after all. */
async function ask(delay = 0): Promise<void> {
  if (game.phase !== 'riddle') return;
  const riddle = game.riddles[game.index]!;
  showRiddle(riddle);
  const heard = await speak(riddle.say.question, delay);
  if (!heard && riddle.listen && riddle === game.riddles[game.index]) reveal(riddle);
}

function reveal(r: Riddle): void {
  $('bar').classList.remove('listen');
  $('riddle').textContent = r.text.replace('?', String(r.answer));
}

function showResult(): void {
  const n = stars(game.score, RIDDLES_PER_ROUND);
  $('stars').setAttribute('aria-label', `${n} von 3 Sternen`);
  $('stars').innerHTML = [1, 2, 3]
    .map((i) => `<svg viewBox="0 0 100 96" class="${i <= n ? 'on' : ''}"><path d="M50 6 63 35 95 38 71 59 78 90 50 74 22 90 29 59 5 38 37 35Z"/></svg>`)
    .join('');
  $('result').textContent = `${game.score} von ${RIDDLES_PER_ROUND} Punkten`;
  $('earned').innerHTML = `+${game.earned} ${COIN}`;
  const goal = nextCar();
  $('goal').innerHTML = goal ? meter(goal.id) : '';
  $('to-garage').innerHTML = `<img alt="" src="${spriteUrl(player.car)}" />`;
  $('to-garage').classList.toggle('can', !!goal && player.coins >= goal.price);
}

/** Saved at once, so nothing is lost when the tablet is put away in the middle of a round. */
function earn(coins: number): void {
  player.coins += coins;
  save();
  $('purse').textContent = String(player.coins);
  const pill = $('purse').parentElement!;
  pill.classList.remove('bump');
  void pill.offsetWidth; // restarts the animation
  pill.classList.add('bump');
}

function handle(event: GameEvent): void {
  sounds[event]();
  if (event === 'coin') earn(1);
  if (event === 'next') preloadCurrent();
  const riddle = game.riddles[game.index];
  if (event === 'riddle') void ask(0.4); // after the chime
  if (event === 'correct' || event === 'wrong') {
    // Both times the solved riddle is shown; only the right answer gets the "+1".
    reveal(riddle!);
    if (event === 'correct') {
      earn(ANSWER_COINS);
      $('flash').classList.add('show');
    }
    void speak(riddle!.say.solved, 0.45);
    player.step = game.difficulty.step;
    player.streak = game.difficulty.streak;
    save();
    updateHud();
  }
  if (event === 'done') {
    showResult();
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
  } else if (screen !== 'paused') game.dist += dt * 0.25;
  view.draw(game, player.car, dt);
  requestAnimationFrame(frame);
}

function goTo(lane: number): void {
  if (screen !== 'play') return;
  const before = game.lane;
  steer(game, lane);
  if (game.lane !== before) sounds.steer();
}

// Swipe: one lane, however long it is; lift the finger for the next one. Tap: straight to that lane.
const SWIPE = 32;
let touch: { id: number; x: number; swiped: boolean } | null = null;
app.addEventListener('pointerdown', (e) => {
  if (screen !== 'play' || (e.target as Element).closest('button')) return;
  touch = { id: e.pointerId, x: e.clientX, swiped: false };
});
app.addEventListener('pointermove', (e) => {
  if (touch?.id !== e.pointerId || touch.swiped) return;
  const dx = e.clientX - touch.x;
  if (Math.abs(dx) < SWIPE) return;
  goTo(game.lane + Math.sign(dx));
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
  else if (e.key === 'Escape') screen === 'play' ? pause() : screen === 'paused' && resume();
});

function pause(): void {
  if (screen !== 'play') return;
  $('sound').textContent = isMuted() ? 'Ton einschalten' : 'Ton ausschalten';
  show('paused');
}
document.addEventListener('visibilitychange', () => document.hidden && pause());
$('pause').onclick = pause;
const resume = () => {
  unlockSound();
  show('play');
  void ask();
};
$('resume').onclick = resume;
$('speak').onclick = () => {
  unlockSound();
  void ask();
};
$('sound').onclick = () => {
  toggleMute();
  $('sound').textContent = isMuted() ? 'Ton einschalten' : 'Ton ausschalten';
};
const toGarage = () => {
  clearRoad();
  game = emptyRoad();
  openGarage();
};
$('quit').onclick = toGarage;
$('to-garage').onclick = toGarage;
$('again').onclick = start;

// ── Players ──
let removing = false;

function button(html: string, label: string, onclick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = html;
  b.setAttribute('aria-label', label);
  b.onclick = onclick;
  return b;
}

function openPlayers(): void {
  if (players.length === 0) return openCreate();
  const cards = players.map((p) =>
    button(
      `${face(p.avatar)}<span class="money">${p.coins} ${COIN}</span>${removing ? '<span class="x">✕</span>' : ''}`,
      `${ANIMAL[p.avatar]}, ${p.coins} Münzen${removing ? ', löschen' : ''}`,
      () => {
        player = p;
        if (!removing) {
          unlockSound();
          return openGarage(true);
        }
        $('delete-face').innerHTML = face(p.avatar);
        show('delete');
      },
    ),
  );
  if (!removing && players.length < AVATARS.length) {
    const add = button('+', 'Neuer Spieler', openCreate);
    add.className = 'add';
    cards.push(add);
  }
  $('player-list').replaceChildren(...cards);
  $('remove').textContent = removing ? 'Fertig' : 'Spieler löschen';
  show('players');
}
$('remove').onclick = () => {
  removing = !removing;
  openPlayers();
};
$('delete-no').onclick = () => {
  removing = false;
  openPlayers();
};
$('delete-yes').onclick = () => {
  players = players.filter((p) => p !== player);
  removing = false;
  save();
  openPlayers();
};

const ANIMAL: Record<AvatarId, string> = { fox: 'Fuchs', cat: 'Katze', bear: 'Bär', frog: 'Frosch', bunny: 'Hase', penguin: 'Pinguin' };
let picked: AvatarId = 'fox';

function openCreate(): void {
  const free = AVATARS.filter((a) => !players.some((p) => p.avatar === a));
  picked = free[0]!;
  const faces = free.map((a) =>
    button(face(a), ANIMAL[a], () => {
      picked = a;
      mark();
    }),
  );
  const mark = () => faces.forEach((b, i) => b.setAttribute('aria-pressed', String(free[i] === picked)));
  mark();
  $('avatars').replaceChildren(...faces);
  $('create-back').hidden = players.length === 0;
  show('create');
}
$('create-back').onclick = openPlayers;
$('ages').replaceChildren(
  ...AGES.map((age) =>
    button(String(age), `${age} Jahre`, () => {
      unlockSound();
      player = createProfile(picked, age);
      players.push(player);
      save();
      openGarage(true);
    }),
  ),
);

// ── Garage ──
let shown: CarId = 'red';

/** The cheapest car still to be had. */
const nextCar = () => CARS.find((c) => !player.owned.includes(c.id));

/** How far the coins go towards a car, readable without numbers. */
function meter(id: CarId): string {
  const { price } = carById(id);
  const percent = Math.min(100, (player.coins / price) * 100);
  return `<div class="meter">${COIN}<div class="track"><div class="fill" style="width:${percent}%"></div></div><img alt="" src="${spriteUrl(id)}" /></div>`;
}

function openGarage(speakIt = false): void {
  shown = player.car;
  $('garage-back').innerHTML = face(player.avatar);
  drawGarage();
  show('garage');
  if (speakIt) void speak(GARAGE_TEXT, 0.3);
}

function drawGarage(): void {
  $('garage-purse').textContent = String(player.coins);
  $('lanes').replaceChildren(
    ...CARS.map((car) => {
      const bolts = boltsOf(car.id);
      const owned = player.owned.includes(car.id);
      const can = !owned && player.coins >= car.price;
      const lane = button(
        `<span class="road"><span class="car">${bolts > 1 ? '<span class="flame"></span>' : ''}<img alt="" src="${spriteUrl(car.id)}" /></span>${owned ? '' : LOCK}</span>` +
          `<span class="bolts">${CARS.map((_, i) => (i < bolts ? BOLT.replace('<svg', '<svg class="on"') : BOLT)).join('')}</span>` +
          `<span class="tag${can ? ' can' : ''}">${owned ? CHECK : `${COIN}${car.price}`}</span>`,
        `Auto ${bolts}, Tempo ${bolts} von ${CARS.length}, ${owned ? 'gehört dir' : `${car.price} Münzen`}`,
        () => {
          shown = car.id;
          if (owned) {
            player.car = car.id;
            save();
          }
          sounds.steer();
          mark();
        },
      );
      lane.className = 'lane';
      // Shown further apart than they really are, so the difference is easy to see.
      lane.style.setProperty('--t', `${[2.4, 1.5, 0.95, 0.62, 0.4][bolts - 1]}s`);
      lane.style.setProperty('--f', String(bolts));
      return lane;
    }),
  );
  mark();
}

function mark(): void {
  [...$('lanes').children].forEach((lane, i) => lane.setAttribute('aria-pressed', String(CARS[i]!.id === shown)));
  const go = $<HTMLButtonElement>('go');
  const car = carById(shown);
  const owned = player.owned.includes(shown);
  go.disabled = !owned && player.coins < car.price;
  go.innerHTML = owned ? PLAY : go.disabled ? meter(shown) : `${COIN} ${car.price}`;
  go.setAttribute('aria-label', owned ? 'Los' : go.disabled ? `Noch ${car.price - player.coins} Münzen` : `Für ${car.price} Münzen kaufen`);
}
$('go').onclick = () => {
  if (player.owned.includes(shown)) return start();
  if (!buyCar(player, shown)) return;
  save();
  sounds.buy();
  drawGarage();
};
$('garage-back').onclick = openPlayers;
$('purse-icon').innerHTML = $('garage-coin').innerHTML = COIN;
$('flash').innerHTML = `+1 <span>+${ANSWER_COINS} ${COIN}</span>`;
void navigator.storage?.persist?.().catch(() => false);
openPlayers();

// Canvas text does not trigger font loading by itself.
void document.fonts.load("40px 'Lilita One'", '0123456789');
if (import.meta.env.DEV) Object.assign(window, { race: () => game, me: () => player });
requestAnimationFrame(frame);
