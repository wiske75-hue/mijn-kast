/* Foto's licht houden: bijsnijden naar 3:4, twee WebP-versies, en de hoofdkleur voorstellen. */
import { KLEUREN } from './stylist.js';
export const B = 900, H = 1200, MAX = 120 * 1024;

const doek = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const naarBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));

/* Openen (rechtgezet volgens EXIF) en meteen verkleinen, zodat een foto van 50 megapixel het geheugen niet vult */
export async function openFoto(bestand) {
  let bmp;
  try { bmp = await createImageBitmap(bestand, { imageOrientation: 'from-image' }); }
  catch { throw new Error('Deze foto kan je browser niet openen. Probeer een JPG of PNG.'); }
  const f = Math.min(1, 2000 / Math.max(bmp.width, bmp.height)), c = doek(Math.max(1, Math.round(bmp.width * f)), Math.max(1, Math.round(bmp.height * f)));
  const g = c.getContext('2d'); g.fillStyle = '#fffdf8'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  return c;
}
/* gemiddelde randkleur, om lege randen onzichtbaar op te vullen */
export function randkleur(bron) {
  const c = doek(24, 24), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bron, 0, 0, 24, 24);
  const d = g.getImageData(0, 0, 24, 24).data, s = [0, 0, 0]; let n = 0;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (x < 1 || y < 1 || x > 22 || y > 22) { const i = (y * 24 + x) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; }
  return s.map(v => Math.round(v / n));
}
/* Gewone foto: zoom 1 vult het kader. Uitgeknipt stuk: zoom 1 past volledig in het kader, zonder achtergrond.
   x en y = verschuiving als deel van het kader. */
export function teken(doel, bron, { zoom = 1, x = 0, y = 0 } = {}, geknipt = false) {
  const g = doel.getContext('2d'), b = doel.width, h = doel.height, fx = b / bron.width, fy = h / bron.height;
  const s = (geknipt ? Math.min(fx, fy) * .9 : Math.max(fx, fy)) * zoom;
  g.clearRect(0, 0, b, h);
  if (!geknipt) { g.fillStyle = `rgb(${randkleur(bron)})`; g.fillRect(0, 0, b, h); }
  g.imageSmoothingQuality = 'high';
  g.drawImage(bron, (b - bron.width * s) / 2 + x * b, (h - bron.height * s) / 2 + y * h, bron.width * s, bron.height * s);
}
async function lichter(c, max, geknipt) {
  let type = 'image/webp', b = await naarBlob(c, type, .82);
  /* zonder WebP: PNG voor uitgeknipte stukken (doorzichtig), anders JPEG */
  if (!b || b.type !== type) { type = geknipt ? 'image/png' : 'image/jpeg'; b = await naarBlob(c, type, .82); }
  if (type !== 'image/png') for (let q = .72; b && b.size > max && q >= .38; q -= .1) b = await naarBlob(c, type, q);
  if (b && b.size > max && c.width > 300) { const k = doek(Math.round(c.width * .8), Math.round(c.height * .8)); k.getContext('2d').drawImage(c, 0, 0, k.width, k.height); return lichter(k, max, geknipt); }
  if (!b) throw new Error('De foto verkleinen lukte niet.');
  return b;
}
export async function maakFoto(id, bron, stand, geknipt = false) {
  const c = doek(B, H); teken(c, bron, stand, geknipt);
  const k = doek(360, 480), g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 360, 480);
  const [groot, klein] = await Promise.all([lichter(c, MAX, geknipt), lichter(k, 24 * 1024, geknipt)]);
  return { id, groot, klein, uitgeknipt: geknipt };
}

function lab([r, g, b]) {
  const l = [r, g, b].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const f = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const x = f((.4124 * l[0] + .3576 * l[1] + .1805 * l[2]) / .95047), y = f(.2126 * l[0] + .7152 * l[1] + .0722 * l[2]), z = f((.0193 * l[0] + .1192 * l[1] + .9505 * l[2]) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const afst = (a, b) => Math.hypot((a[0] - b[0]) * .7, a[1] - b[1], a[2] - b[2]);
const PAL = KLEUREN.filter(k => !['goud', 'zilver', 'meerkleurig'].includes(k.naam)).map(k => [k.naam, lab([1, 3, 5].map(i => parseInt(k.hex.slice(i, i + 2), 16)))]);
/* Meest voorkomende kleur: van het uitgeknipte stuk, of anders in het midden zonder de achtergrond aan de rand */
export function hoofdkleurVan(bron, geknipt = false) {
  const c = doek(48, 64); teken(c, bron, {}, geknipt);
  const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 48, 64).data, rand = geknipt ? null : lab(randkleur(c));
  const stem = {}, alle = {}; let voor = 0, tot = 0;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 48; x++) {
    const i = (y * 48 + x) * 4;
    if (geknipt ? d[i + 3] < 200 : x < 8 || x > 39 || y < 8 || y > 55) continue;
    const p = lab([d[i], d[i + 1], d[i + 2]]); let naam = '', best = 1e9;
    for (const [n, l] of PAL) { const q = afst(p, l); if (q < best) { best = q; naam = n; } }
    tot++; alle[naam] = (alle[naam] || 0) + 1;
    if (!rand || afst(p, rand) > 14) { voor++; stem[naam] = (stem[naam] || 0) + 1; }
  }
  const r = Object.entries(voor > tot * .12 ? stem : alle).sort((a, b) => b[1] - a[1])[0];
  return r ? r[0] : null;
}
