import { boltsOf, type CarId } from '../content/cars';
import { type Game, GATE_HIT, STUN_TIME } from '../core/game';
import { loadSprites, type SpriteName, type Sprites } from './sprites';

const FONT = "'Lilita One', 'Arial Black', sans-serif";
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** Draws the road from above. Everything that moves comes from the top towards the car. */
export class RoadView {
  private ctx: CanvasRenderingContext2D;
  private sprites: Sprites | null = null;
  private loading = 0;
  private w = 0;
  private h = 0;
  private laneW = 100;
  private roadX = 0;
  private carY = 0;
  private s = 1;
  /** Drawn position of the car in lanes; glides after the real lane. */
  private carLane = 1;

  constructor(private canvas: HTMLCanvasElement, private root: HTMLElement) {
    this.ctx = canvas.getContext('2d')!;
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
  }

  private resize(): void {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    if (!this.w || !this.h) return;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bar = Math.max(88, Math.min(150, this.h * 0.175));
    this.root.style.setProperty('--bar', `${bar}px`);
    this.laneW = Math.min((this.w * 0.78) / 3, this.h * 0.24, 170);
    this.s = Math.min(this.laneW / 100, (this.h - bar) / 520);
    this.roadX = (this.w - this.laneW * 3) / 2;
    // Room for the car above the riddle bar, so nothing jumps when the bar slides in.
    this.carY = this.h - bar - 92 * this.s;
    const ticket = ++this.loading;
    void loadSprites(this.s * dpr).then((sprites) => {
      if (ticket === this.loading) this.sprites = sprites;
    });
  }

  /** The lane under a tap, also beside the road. */
  laneAt(clientX: number): number {
    const x = clientX - this.canvas.getBoundingClientRect().left;
    return Math.min(2, Math.max(0, Math.floor((x - this.roadX) / this.laneW)));
  }

  draw(game: Game, car: CarId, dt: number): void {
    const { ctx, sprites, w, h, laneW, roadX, carY, s } = this;
    if (!sprites) return;
    const roadW = laneW * 3;
    const y = (d: number) => carY - d * carY;
    const laneX = (lane: number) => roadX + (lane + 0.5) * laneW;
    const scroll = game.dist * carY;

    ctx.fillStyle = '#86c96f';
    ctx.fillRect(0, 0, w, h);
    this.scenery(sprites, scroll);

    // Kerbs, road and lane lines
    const kerb = 9 * s;
    ctx.fillStyle = '#fff';
    ctx.fillRect(roadX - kerb, 0, roadW + 2 * kerb, h);
    ctx.fillStyle = '#e5383b';
    const stripe = 27 * s;
    for (let ky = (scroll % (stripe * 2)) - stripe * 2; ky < h; ky += stripe * 2) {
      ctx.fillRect(roadX - kerb, ky, kerb, stripe);
      ctx.fillRect(roadX + roadW, ky, kerb, stripe);
    }
    ctx.fillStyle = '#4d5170';
    ctx.fillRect(roadX, 0, roadW, h);
    ctx.fillStyle = '#3f4360';
    ctx.fillRect(roadX, 0, 8 * s, h);
    ctx.fillStyle = '#fff';
    const dash = 76 * s;
    for (let ly = (scroll % dash) - dash; ly < h; ly += dash) {
      for (const i of [1, 2]) {
        ctx.beginPath();
        ctx.roundRect(roadX + i * laneW - 3 * s, ly, 6 * s, 44 * s, 3 * s);
        ctx.fill();
      }
    }

    for (const o of game.obstacles) {
      // Bumped things are pushed aside instead of being driven over.
      const away = o.hit ? 0.25 + Math.min(1, -(o.d - 0.12) * 4) * 0.35 : 0;
      ctx.globalAlpha = o.hit ? Math.max(0, Math.min(1, 1 + o.d * 2)) : 1;
      sprites.draw(ctx, o.kind, laneX(o.lane) + away * laneW * (o.lane === 0 ? -1 : 1), y(o.d), s, away);
      ctx.globalAlpha = 1;
    }

    for (const c of game.coins) this.coin(laneX(c.lane), y(c.d), c.d);

    this.carLane += (game.lane - this.carLane) * Math.min(1, dt * 12);
    const cx = laneX(this.carLane);
    const lean = (game.lane - this.carLane) * 0.22;
    const wobble = game.stun > 0 && !reducedMotion.matches ? Math.sin(game.stun * 22) * 0.2 * (game.stun / STUN_TIME) : 0;
    ctx.strokeStyle = '#ffffff73';
    ctx.lineWidth = 4 * s;
    ctx.lineCap = 'round';
    const trail = Math.min(1, game.speed * 2) * 60 * s;
    for (const side of [-19, 19]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * s, carY + 64 * s);
      ctx.lineTo(cx + side * s, carY + 64 * s + trail);
      ctx.stroke();
    }
    if (boltsOf(car) > 1) this.flame(cx, carY + 56 * s, boltsOf(car) * Math.min(1, game.speed * 3));
    sprites.draw(ctx, car, cx, carY, s, lean + wobble);
    if (game.gate) this.gate(game, y(game.gate.d - GATE_HIT) - 64 * s);
  }

  /** Turns while the road moves, so it stands out from the obstacles. */
  private coin(x: number, y: number, d: number): void {
    const { ctx, s } = this;
    const width = reducedMotion.matches ? 1 : Math.abs(Math.cos(d * 7)) * 0.75 + 0.25;
    for (const [r, colour, dy] of [[21, '#33364f', 5], [21, '#c77700', 0], [18, '#ffb703', -1], [11, '#ffe58a', -1]] as const) {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.ellipse(x, y + dy * s, r * s * width, r * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** The faster the car, the longer the flame. */
  private flame(x: number, top: number, power: number): void {
    const { ctx, s } = this;
    const flicker = reducedMotion.matches ? 1 : 0.88 + 0.12 * Math.sin(performance.now() / 45);
    for (const [size, colour] of [[1, '#ff6b1a'], [0.62, '#ffd23f']] as const) {
      const w = (8 + power * 2) * s * size;
      const len = (10 + power * 13) * s * size * flicker;
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(x - w, top);
      ctx.quadraticCurveTo(x - w, top + len * 0.5, x, top + len);
      ctx.quadraticCurveTo(x + w, top + len * 0.5, x + w, top);
      ctx.fill();
    }
  }

  /** Overhead motorway signs. `bottom` is their lower edge. */
  private gate(game: Game, bottom: number): void {
    const { ctx, laneW, roadX, s } = this;
    const { riddle, chosen } = game.gate!;
    const size = Math.min(laneW - 8, 104 * s);
    const top = bottom - size;
    ctx.fillStyle = '#1e214059';
    ctx.fillRect(roadX, bottom + 4 * s, laneW * 3, 22 * s);
    ctx.fillStyle = '#8d93ad';
    for (const px of [roadX - 20 * s, roadX + laneW * 3 + 6 * s]) {
      ctx.beginPath();
      ctx.roundRect(px, top - 8 * s, 14 * s, size + 14 * s, 4 * s);
      ctx.fill();
    }
    ctx.fillStyle = '#c9cee0';
    ctx.beginPath();
    ctx.roundRect(roadX - 24 * s, top - 14 * s, laneW * 3 + 48 * s, 14 * s, 5 * s);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${size * 0.66}px ${FONT}`;
    riddle.choices.forEach((n, lane) => {
      const right = chosen !== null && lane === riddle.correctLane;
      const x = roadX + lane * laneW + 4;
      ctx.fillStyle = right ? '#17693a' : chosen === null ? '#1456c8' : '#6a7086';
      ctx.strokeStyle = right ? '#ffd23f' : '#fff';
      ctx.lineWidth = (right ? 7 : 4) * Math.max(1, s);
      ctx.beginPath();
      ctx.roundRect(x, top, laneW - 8, size, 12 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText(String(n), x + (laneW - 8) / 2, top + size * 0.73);
    });
  }

  /** Endless roadside: what stands in a row depends only on the row's number. */
  private scenery(sprites: Sprites, scroll: number): void {
    const { ctx, w, h, roadX, laneW, s } = this;
    const verge = roadX - 9 * s;
    const gap = 120 * s;
    const firstRow = Math.floor((scroll - h) / gap) - 2;
    const lastRow = Math.ceil(scroll / gap) + 2;
    for (let row = firstRow; row <= lastRow; row++) {
      const y = scroll - row * gap;
      for (const side of [0, 1]) {
        const at = (px: number) => (side ? w - px : px);
        const r = hash(row * 2 + side);
        const wide = verge > 190 * s;
        let name: SpriteName = r < 0.45 ? 'tree' : r < 0.75 ? 'bush' : 'flower';
        if (wide && row % 5 === side * 2) name = r < 0.35 ? 'pond' : r < 0.7 ? 'houseRed' : 'houseBlue';
        const big = name === 'pond' || name.startsWith('house');
        const x = big ? verge * 0.5 : name === 'tree' && !wide ? verge * 0.2 : verge * (0.15 + hash(row + 99 + side * 50) * 0.6);
        sprites.draw(ctx, name, at(x), y, s);
        if (wide && !big) sprites.draw(ctx, r < 0.5 ? 'flower' : 'tree', at(verge * (0.9 - r * 0.7)), y + gap * 0.5, s);
      }
    }
    // A strip of darker grass along the kerb
    ctx.fillStyle = '#7abd63';
    ctx.fillRect(verge - 6 * s, 0, 6 * s, h);
    ctx.fillRect(roadX + laneW * 3 + 9 * s, 0, 6 * s, h);
  }
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
