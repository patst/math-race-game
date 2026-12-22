/** Flat vector sprites, drawn around (0, 0) for a lane 100 wide. `half` is half the drawing box. */
const SHAPES = {
  red: { half: 72, svg: `<path d="M-24 -50 Q8 -66 38 -42 L42 54 Q8 74 -22 60Z" fill="#33364f"/>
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
  blue: { half: 72, svg: `<path d="M-26 -46 Q8 -66 42 -38 L44 54 Q8 74 -24 60Z" fill="#33364f"/><g fill="#17182b"><rect x="-39" y="-38" width="14" height="28" rx="5"/><rect x="25" y="-38" width="14" height="28" rx="5"/><rect x="-40" y="18" width="15" height="32" rx="5"/><rect x="25" y="18" width="15" height="32" rx="5"/></g><path d="M-12 -62 Q0 -67 12 -62 L30 -44 L33 -10 L30 14 L34 42 Q33 57 22 58 L-22 58 Q-33 57 -34 42 L-30 14 L-33 -10 L-30 -44Z" fill="#1f8fe0"/><path d="M12 -62 L30 -44 L33 -10 L30 14 L34 42 Q33 57 22 58 L16 58Z" fill="#1668b0"/><path d="M-13 -61 L-6 -64 L-5 58 L-13 58Z M13 -61 L6 -64 L5 58 L13 58Z" fill="#fff"/><path d="M-23 -14 Q0 -30 23 -14 L18 2 Q0 -6 -18 2Z" fill="#17304f"/><path d="M-23 -14 Q-12 -22 -4 -23 L-9 -3 L-18 2Z" fill="#7fb6e6"/><path d="M-18 2 Q0 -6 18 2 L17 28 Q0 33 -17 28Z" fill="#46abf0"/><path d="M-16 34 Q0 38 16 34 L19 43 L-19 43Z" fill="#17304f"/><path d="M-28 -44 l12 -10 l3 6 l-10 10Z M28 -44 l-12 -10 l-3 6 l10 10Z" fill="#fff3b0"/><rect x="-38" y="50" width="76" height="12" rx="4" fill="#123c66"/>` },
  green: { half: 72, svg: `<path d="M-14 -56 L46 -48 L46 58 L-20 66Z" fill="#33364f" opacity=".8"/><rect x="-36" y="-64" width="72" height="13" rx="4" fill="#ffd23f"/><rect x="-36" y="-64" width="72" height="5" rx="2" fill="#fff0a6"/><g fill="#17182b"><rect x="-42" y="-42" width="19" height="32" rx="6"/><rect x="23" y="-42" width="19" height="32" rx="6"/><rect x="-44" y="16" width="21" height="36" rx="6"/><rect x="23" y="16" width="21" height="36" rx="6"/></g><path d="M-28 -28H28M-28 32H28" stroke="#8d93ad" stroke-width="5"/><path d="M-7 -60 H7 L12 -22 L22 -4 L22 30 L14 54 H-14 L-22 30 L-22 -4 L-12 -22Z" fill="#23a455"/><path d="M2 -60 H7 L12 -22 L22 -4 L22 30 L14 54 H5Z" fill="#177a3d"/><ellipse cy="4" rx="13" ry="17" fill="#17182b"/><circle cy="5" r="11" fill="#fff"/><path d="M-9 1 Q0 -10 9 1 L7 5 Q0 0 -7 5Z" fill="#1e2140"/><path d="M-4 24 H4 V52 H-4Z" fill="#ffd23f"/><rect x="-38" y="50" width="76" height="14" rx="4" fill="#ffd23f"/><rect x="-38" y="50" width="76" height="5" rx="2" fill="#fff0a6"/>` },
  jet: { half: 72, svg: `<path d="M2 -66 L36 -10 L50 50 L20 66 L-14 64Z" fill="#33364f"/><g fill="#17182b"><rect x="-31" y="-26" width="12" height="24" rx="5"/><rect x="19" y="-26" width="12" height="24" rx="5"/><rect x="-37" y="18" width="13" height="28" rx="5"/><rect x="24" y="18" width="13" height="28" rx="5"/></g><path d="M0 -68 Q16 -44 22 -14 L44 44 L42 54 L20 50 L16 58 H-16 L-20 50 L-42 54 L-44 44 L-22 -14 Q-16 -44 0 -68Z" fill="#7b3fc4"/><path d="M0 -68 Q16 -44 22 -14 L44 44 L42 54 L20 50 L16 58 H4Z" fill="#572893"/><path d="M0 -68 Q8 -56 13 -42 Q0 -36 -13 -42 Q-8 -56 0 -68Z" fill="#ff8a1f"/><path d="M0 -32 Q13 -18 12 4 Q0 12 -12 4 Q-13 -18 0 -32Z" fill="#a9defa"/><path d="M0 -32 Q-13 -18 -12 4 L-5 8 Q-8 -14 0 -32Z" fill="#e4f6ff"/><path d="M-22 14 L-38 46 M22 14 L38 46" stroke="#ff8a1f" stroke-width="5" stroke-linecap="round"/><g fill="#c9cee0"><rect x="-15" y="44" width="13" height="20" rx="4"/><rect x="2" y="44" width="13" height="20" rx="4"/></g><g fill="#33364f"><rect x="-12" y="58" width="7" height="6"/><rect x="5" y="58" width="7" height="6"/></g>` },
  rocket: { half: 72, svg: `<path d="M4 -64 Q34 -30 32 14 L50 56 L22 58 L-10 64Z" fill="#33364f"/><g fill="#17182b"><rect x="-34" y="-16" width="13" height="26" rx="5"/><rect x="21" y="-16" width="13" height="26" rx="5"/></g><path d="M-20 10 L-42 40 L-42 58 L-18 46Z M20 10 L42 40 L42 58 L18 46Z" fill="#e5383b"/><path d="M20 10 L42 40 L42 58 L18 46Z" fill="#b91f2e"/><path d="M0 -70 Q26 -38 25 6 Q24 36 15 52 H-15 Q-24 36 -25 6 Q-26 -38 0 -70Z" fill="#fff"/><path d="M0 -70 Q26 -38 25 6 Q24 36 15 52 H6 Q16 20 14 -10 Q12 -46 0 -70Z" fill="#c9cee0"/><path d="M0 -70 Q13 -55 19 -36 Q0 -28 -19 -36 Q-13 -55 0 -70Z" fill="#e5383b"/><circle cy="-8" r="14" fill="#ffb703"/><circle cy="-8" r="10" fill="#4db5e0"/><path d="M-7 -12 Q-3 -17 3 -16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-22 22 Q0 30 22 22 L20 32 Q0 40 -20 32Z" fill="#ffb703"/><path d="M-13 50 H13 L18 64 H-18Z" fill="#6a7086"/><path d="M-4 26 H4 V58 H-4Z" fill="#e5383b"/>` },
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

/** A shape as a picture for the page, outside the road. */
export function spriteUrl(name: SpriteName): string {
  const { half, svg } = SHAPES[name];
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-half} ${-half} ${half * 2} ${half * 2}">${svg}</svg>`,
  )}`;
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
