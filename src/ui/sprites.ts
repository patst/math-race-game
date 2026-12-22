/** Flat vector sprites, drawn around (0, 0) for a lane 100 wide. `half` is half the drawing box. */
const SHAPES = {
  car: { half: 72, svg: `<path d="M-24 -50 Q8 -66 38 -42 L42 54 Q8 74 -22 60Z" fill="#33364f"/>
<g fill="#17182b"><rect x="-37" y="-42" width="13" height="28" rx="5"/><rect x="24" y="-42" width="13" height="28" rx="5"/><rect x="-38" y="20" width="14" height="31" rx="5"/><rect x="24" y="20" width="14" height="31" rx="5"/></g>
<path d="M-20 -58 Q0 -68 20 -58 Q30 -50 30 -30 L31 44 Q31 58 20 59 L-20 59 Q-31 58 -31 44 L-30 -30 Q-30 -50 -20 -58Z" fill="#e5383b"/>
<path d="M12 -61 Q30 -54 30 -30 L31 44 Q31 58 20 59 L15 59Z" fill="#b91f2e"/>
<path d="M-7 -64 h14 V59 h-14Z" fill="#fff"/>
<path d="M-22 -20 Q0 -32 22 -20 L18 -4 Q0 -11 -18 -4Z" fill="#a9defa"/><path d="M-22 -20 Q-12 -26 -4 -27 L-9 -8 L-18 -4Z" fill="#e4f6ff"/>
<path d="M-18 -4 Q0 -11 18 -4 L18 26 Q0 31 -18 26Z" fill="#f25c54"/>
<circle cy="11" r="12" fill="#ffd23f"/><path d="M-9 7 Q0 -4 9 7 L7 11 Q0 6 -7 11Z" fill="#1e2140"/>
<path d="M-17 31 Q0 36 17 31 L20 42 L-20 42Z" fill="#6fb4dc"/>
<rect x="-35" y="52" width="70" height="11" rx="4" fill="#1e2140"/><rect x="-35" y="52" width="70" height="4" rx="2" fill="#4a4e78"/>
<ellipse cx="-20" cy="-53" rx="6" ry="4" fill="#fff3b0"/><ellipse cx="20" cy="-53" rx="6" ry="4" fill="#fff3b0"/>` },
  tree: { half: 44, svg: `<ellipse cx="9" cy="11" rx="31" ry="29" fill="#5a9c4c"/><circle r="29" fill="#2f7d4a"/><circle cx="-5" cy="-6" r="20" fill="#43985a"/><circle cx="-10" cy="-11" r="9" fill="#6bb873"/>` },
  bush: { half: 28, svg: `<ellipse cx="4" cy="6" rx="17" ry="14" fill="#5a9c4c"/><circle cx="-6" r="11" fill="#43985a"/><circle cx="7" cy="2" r="12" fill="#2f7d4a"/><circle cx="4" cy="-2" r="6" fill="#6bb873"/>` },
  flower: { half: 10, svg: `<circle cx="-4" r="4" fill="#fff"/><circle cx="4" r="4" fill="#fff"/><circle cy="-4" r="4" fill="#fff"/><circle cy="4" r="4" fill="#fff"/><circle r="3" fill="#ffb703"/>` },
  rock: { half: 52, svg: `<path d="M-28 22 Q-30 -10 -2 -22 Q36 -20 48 14 Q44 40 10 42 Q-20 42 -28 22Z" fill="#33364f"/><path d="M-38 12 L-30 -16 L-8 -30 L20 -26 L36 -4 L34 20 L12 31 L-20 30Z" fill="#8f95a8"/><path d="M36 -4 L34 20 L12 31 L-20 30 L-4 12 L18 6Z" fill="#6a7086"/><path d="M-30 -16 L-8 -30 L20 -26 L4 -12 L-18 -4Z" fill="#c3c8d6"/>` },
  works: { half: 92, svg: `<rect x="-40" y="-62" width="84" height="92" rx="10" fill="#2b2d42"/><path d="M-32 -48 L-6 -56 L30 -50 L36 -20 L30 16 L-10 22 L-34 8Z" fill="#8a5a3b"/><path d="M-22 -36 L4 -44 L24 -34 L26 -6 L-6 6 L-24 -6Z" fill="#5f3b26"/><rect x="-42" y="34" width="92" height="24" rx="5" fill="#33364f"/><rect x="-46" y="26" width="92" height="24" rx="5" fill="#fff"/><path d="M-40 26h16l-12 24h-10v-12zM-8 26h16l-12 24h-16zM24 26h16l-12 24h-16z" fill="#e5383b"/><circle cx="-38" cy="24" r="7" fill="#ffb703"/><circle cx="38" cy="24" r="7" fill="#ffb703"/><g transform="translate(-28 -70)"><ellipse cx="6" cy="6" rx="19" ry="17" fill="#33364f"/><rect x="-16" y="-16" width="32" height="32" rx="6" fill="#e8590c"/><circle r="12" fill="#ff7a1f"/><circle r="8.500" fill="#fff"/><circle r="5" fill="#ff7a1f"/></g><g transform="translate(28 -70)"><ellipse cx="6" cy="6" rx="19" ry="17" fill="#33364f"/><rect x="-16" y="-16" width="32" height="32" rx="6" fill="#e8590c"/><circle r="12" fill="#ff7a1f"/><circle r="8.500" fill="#fff"/><circle r="5" fill="#ff7a1f"/></g>` },
  log: { half: 56, svg: `<rect x="-38" y="-6" width="84" height="26" rx="11" fill="#33364f"/><rect x="-44" y="-15" width="86" height="28" rx="12" fill="#9a6238"/><path d="M-32 -7H22M-22 3H30" stroke="#6e4324" stroke-width="4" stroke-linecap="round"/><ellipse cx="38" cy="-1" rx="9" ry="14" fill="#e3b98a"/><ellipse cx="38" cy="-1" rx="4" ry="7" fill="#b98350"/>` },
  houseRed: { half: 80, svg: `<path d="M-54 -34H72V64H-54Z" fill="#5a9c4c"/><rect x="-66" y="-46" width="126" height="48" fill="#e5673b"/><rect x="-66" y="2" width="126" height="48" fill="#c24f28"/><rect x="-70" y="-3" width="134" height="9" rx="3" fill="#fff"/><rect x="24" y="-34" width="20" height="22" fill="#8d93ad"/><rect x="28" y="-30" width="12" height="14" fill="#33364f"/>` },
  houseBlue: { half: 80, svg: `<path d="M-54 -34H72V64H-54Z" fill="#5a9c4c"/><rect x="-66" y="-46" width="126" height="48" fill="#3f7fd1"/><rect x="-66" y="2" width="126" height="48" fill="#2c62ab"/><rect x="-70" y="-3" width="134" height="9" rx="3" fill="#fff"/><rect x="24" y="-34" width="20" height="22" fill="#8d93ad"/><rect x="28" y="-30" width="12" height="14" fill="#33364f"/>` },
  pond: { half: 120, svg: `<path d="M-110 -40 Q-60 -90 20 -86 Q110 -60 112 10 Q90 84 0 86 Q-104 80 -114 20Z" fill="#e9d8a0"/><path d="M-98 -34 Q-50 -76 18 -73 Q98 -50 99 8 Q80 70 0 73 Q-92 66 -101 16Z" fill="#4db5e0"/><path d="M-50 -20q18 -12 36 0t36 0M-20 26q18 -12 36 0t36 0" fill="none" stroke="#c9eefb" stroke-width="5" stroke-linecap="round"/>` },
} as const;
export type SpriteName = keyof typeof SHAPES;

export interface Sprites {
  draw(ctx: CanvasRenderingContext2D, name: SpriteName, x: number, y: number, scale: number, angle?: number): void;
}

/** Draws every shape once into its own canvas; `resolution` is device pixels per sprite unit. */
export async function loadSprites(resolution: number): Promise<Sprites> {
  const ready = new Map<SpriteName, HTMLCanvasElement>();
  await Promise.all(
    (Object.keys(SHAPES) as SpriteName[]).map(async (name) => {
      const { half, svg } = SHAPES[name];
      const size = Math.ceil(half * 2 * resolution);
      const img = new Image(size, size);
      img.src = `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-half} ${-half} ${half * 2} ${half * 2}">${svg}</svg>`,
      )}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      canvas.getContext('2d')!.drawImage(img, 0, 0, size, size);
      ready.set(name, canvas);
    }),
  );
  return {
    draw(ctx, name, x, y, scale, angle = 0) {
      const half = SHAPES[name].half * scale;
      ctx.save();
      ctx.translate(x, y);
      if (angle) ctx.rotate(angle);
      ctx.drawImage(ready.get(name)!, -half, -half, half * 2, half * 2);
      ctx.restore();
    },
  };
}
