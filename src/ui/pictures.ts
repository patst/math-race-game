import type { AvatarId } from '../core/save';

const eyes = '<circle cx="36" cy="50" r="5"/><circle cx="64" cy="50" r="5"/>';
/** Animal faces in a 100 × 100 box, each on its own colour. */
const FACES: Record<AvatarId, string> = {
  fox: `<circle cx="50" cy="50" r="50" fill="#8fd0f5"/><path d="M18 14 42 32 24 52Z M82 14 58 32 76 52Z" fill="#b34a12"/><path d="M50 26Q80 26 84 50Q76 78 50 90Q24 78 16 50Q20 26 50 26Z" fill="#f07a24"/><path d="M16 50Q36 52 50 74Q64 52 84 50Q76 78 50 90Q24 78 16 50Z" fill="#fff"/><g fill="#1e2140">${eyes}<ellipse cx="50" cy="75" rx="7" ry="5"/></g>`,
  cat: `<circle cx="50" cy="50" r="50" fill="#ffb3c7"/><path d="M20 12 46 30 20 50Z M80 12 54 30 80 50Z" fill="#6a7086"/><ellipse cx="50" cy="56" rx="34" ry="31" fill="#8f95a8"/><path d="M44 26h12l-3 14h-6Z" fill="#6a7086"/><ellipse cx="50" cy="69" rx="15" ry="11" fill="#fff"/><g fill="#1e2140">${eyes}</g><path d="M45 63h10l-5 6Z" fill="#e5383b"/><path d="M12 62 30 65M12 74 30 71M88 62 70 65M88 74 70 71" stroke="#1e2140" stroke-width="2.500" stroke-linecap="round"/>`,
  bear: `<circle cx="50" cy="50" r="50" fill="#ffd98a"/><g fill="#7a4a28"><circle cx="24" cy="28" r="13"/><circle cx="76" cy="28" r="13"/></g><g fill="#c98d5e"><circle cx="24" cy="28" r="6"/><circle cx="76" cy="28" r="6"/></g><ellipse cx="50" cy="55" rx="35" ry="32" fill="#94602f"/><ellipse cx="50" cy="68" rx="16" ry="13" fill="#ecc89c"/><g fill="#1e2140">${eyes}<ellipse cx="50" cy="63" rx="7" ry="5"/></g><path d="M43 73Q50 79 57 73" stroke="#1e2140" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  frog: `<circle cx="50" cy="50" r="50" fill="#fff0a0"/><g fill="#3a9a4a"><circle cx="28" cy="32" r="16"/><circle cx="72" cy="32" r="16"/></g><ellipse cx="50" cy="60" rx="38" ry="27" fill="#4db85e"/><g fill="#fff"><circle cx="28" cy="31" r="10"/><circle cx="72" cy="31" r="10"/></g><g fill="#1e2140"><circle cx="30" cy="32" r="5.500"/><circle cx="70" cy="32" r="5.500"/></g><path d="M26 64Q50 84 74 64" stroke="#1e5a2a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#f59aa8"><circle cx="21" cy="60" r="5"/><circle cx="79" cy="60" r="5"/></g>`,
  bunny: `<circle cx="50" cy="50" r="50" fill="#b9e3a5"/><g fill="#fff"><ellipse cx="35" cy="25" rx="10" ry="22"/><ellipse cx="65" cy="25" rx="10" ry="22"/></g><g fill="#f7a9ba"><ellipse cx="35" cy="26" rx="4.500" ry="15"/><ellipse cx="65" cy="26" rx="4.500" ry="15"/></g><ellipse cx="50" cy="61" rx="32" ry="29" fill="#fff"/><g fill="#1e2140"><circle cx="37" cy="56" r="5"/><circle cx="63" cy="56" r="5"/></g><path d="M45 66h10l-5 6Z" fill="#e8607c"/><path d="M44 76h12v9h-12Z M50 76v9" fill="#fff" stroke="#8f95a8" stroke-width="2"/>`,
  penguin: `<circle cx="50" cy="50" r="50" fill="#c8b8f0"/><ellipse cx="50" cy="54" rx="36" ry="38" fill="#262a4d"/><path d="M50 40Q58 28 70 36Q82 50 72 72Q62 88 50 88Q38 88 28 72Q18 50 30 36Q42 28 50 40Z" fill="#fff"/><g fill="#1e2140">${eyes}</g><path d="M39 60Q50 54 61 60L50 73Z" fill="#ff9f1c"/>`,
};

export const face = (id: AvatarId): string => `<svg viewBox="0 0 100 100" aria-hidden="true">${FACES[id]}</svg>`;

export const COIN =
  '<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#c77700"/><circle cx="20" cy="18.500" r="17" fill="#ffb703"/><circle cx="20" cy="18.500" r="11.500" fill="#ffd95c"/><path d="M20 10l2.600 5.600 6 .7-4.400 4.200 1.100 6L20 23.600l-5.300 2.900 1.100-6-4.400-4.200 6-.7z" fill="#c77700"/></svg>';
export const BOLT = '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M14 1 2 18h8L8 31 22 12h-9z"/></svg>';
export const LOCK =
  '<svg class="lock" viewBox="0 0 40 44" aria-hidden="true"><path d="M11 20v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#1e2140" stroke-width="6"/><rect x="4" y="19" width="32" height="23" rx="6" fill="#1e2140"/><circle cx="20" cy="30" r="4" fill="#fff"/></svg>';
export const PLAY = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 6 34 20 11 34z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>';
export const CHECK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 21l8 9L33 11" fill="none" stroke="#17693a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
