/* Foto's licht houden: bijsnijden naar 3:4, twee WebP-versies, en de hoofdkleur voorstellen. */
import { KLEUREN } from './stylist.js';
export const B = 600, H = 800, MAX = 80 * 1024;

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

/* ---------- De echte tinten, voor Mini-Jij ---------- */
const hex = p => '#' + p.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const vanHex = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
export const kleurAfstand = (a, b) => afst(lab(vanHex(a)), lab(vanHex(b)));
/* pixels [r,g,b] → hoogstens 4 kleurgroepen als [hex, aandeel], de grootste eerst */
export function groepeer(px) {
  if (!px.length) return [];
  const l = px.map(lab), start = [l[0]];
  while (start.length < 5) { let ver = 12, w = null; for (const p of l) { const d = Math.min(...start.map(c => afst(p, c))); if (d > ver) { ver = d; w = p; } } if (!w) break; start.push(w); }
  let c = start, van = [];
  for (let k = 0; k < 7; k++) {
    van = l.map(p => { let b = 0, d = 1e9; c.forEach((x, i) => { const q = afst(p, x); if (q < d) { d = q; b = i; } }); return b; });
    c = c.map((x, i) => { const s = [0, 0, 0]; let n = 0; van.forEach((v, j) => { if (v === i) { s[0] += l[j][0]; s[1] += l[j][1]; s[2] += l[j][2]; n++; } }); return n ? s.map(v => v / n) : x; });
  }
  const g = c.map((x, i) => ({ x, l: px.filter((_, j) => van[j] === i) })).filter(a => a.l.length).sort((a, b) => b.l.length - a.l.length);
  /* schaduw en licht op dezelfde stof horen samen */
  const uit = []; for (const a of g) { const m = uit.find(b => Math.hypot(a.x[1] - b.x[1], a.x[2] - b.x[2]) < 9 && Math.abs(a.x[0] - b.x[0]) < 24); if (m) m.l = m.l.concat(a.l); else uit.push(a); }
  /* plooien maken stof donkerder dan ze is: neem het belichte deel */
  const stof = l => { const s = l.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).slice(Math.floor(l.length * .5), Math.ceil(l.length * .96)); return hex([0, 1, 2].map(i => s.reduce((t, p) => t + p[i], 0) / s.length)); };
  return uit.sort((a, b) => b.l.length - a.l.length).filter(a => a.l.length > px.length * .05).slice(0, 4).map(a => { const n = a.l.length; return [stof(a.l), +(n / px.length).toFixed(2)]; });
}
export function tintenVan(bron, geknipt = false) {
  const c = doek(48, 64); teken(c, bron, {}, geknipt);
  const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 48, 64).data, rand = geknipt ? null : lab(randkleur(c)), px = [], alle = [];
  for (let y = 0; y < 64; y++) for (let x = 0; x < 48; x++) {
    const i = (y * 48 + x) * 4; if (geknipt ? d[i + 3] < 230 : x < 8 || x > 39 || y < 8 || y > 55) continue;
    const p = [d[i], d[i + 1], d[i + 2]]; alle.push(p); if (!rand || afst(lab(p), rand) > 14) px.push(p);
  }
  return groepeer(px.length > alle.length * .12 ? px : alle);
}
/* [hoofdtint, tweede tint]: uit de foto, tenzij die te ver van de aangeduide kleur ligt */
export function kiesTinten(groepen, namen) {
  const bij = (k, weg) => {
    if (k.naam === 'meerkleurig') return (groepen.find(g => g[0] !== weg) || [])[0] || k.hex;
    const l = groepen.filter(g => g[0] !== weg).map(g => [g[0], kleurAfstand(g[0], k.hex)]), r = l.find(g => g[1] < 24) || l.sort((a, b) => a[1] - b[1])[0];
    return r && r[1] < 38 ? r[0] : k.hex;
  };
  const een = namen[0] ? bij(namen[0]) : (groepen[0] || [])[0], twee = namen[1] ? bij(namen[1], een) : (groepen.find(g => g[0] !== een && kleurAfstand(g[0], een) > 18) || [])[0];
  return [een, twee];
}
export function kleurNaam(x) { const p = lab(vanHex(x)); return PAL.reduce((a, [n, l]) => { const d = afst(p, l); return d < a[1] ? [n, d] : a; }, ['', 1e9])[0]; }

/* ---------- Inspiratiefoto ---------- */
/* volledig bewaren (niet bijsnijden), in dezelfde lichte maten */
export async function maakInspo(id, bron) {
  const schaal = (b, h) => { const f = Math.min(1, b / bron.width, h / bron.height), c = doek(Math.max(1, Math.round(bron.width * f)), Math.max(1, Math.round(bron.height * f))), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(bron, 0, 0, c.width, c.height); return c; };
  const [groot, klein] = await Promise.all([lichter(schaal(720, 1080), 110 * 1024, false), lichter(schaal(270, 400), 24 * 1024, false)]);
  return { id, groot, klein, uitgeknipt: false };
}
/* pixels die vanaf de rand vloeiend doorlopen, zijn achtergrond. d = RGBA, → 1 per pixel die achtergrond is */
export function achtergrond(d, b, h) {
  const l = Array.from({ length: b * h }, (_, i) => lab([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]])), weg = new Uint8Array(b * h), rij = [];
  /* enkel vanaf boven- en zijranden: onderaan loopt de outfit vaak uit beeld */
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (y === 0 || (x === 0 || x === b - 1) && y < h * .85) { weg[y * b + x] = 1; rij.push([y * b + x, y * b + x]); }
  while (rij.length) { const [i, bron] = rij.pop(), x = i % b, y = (i - x) / b; for (const [p, q] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const j = q * b + p; if (p < 0 || q < 0 || p >= b || q >= h || weg[j] || afst(l[i], l[j]) > 5 || afst(l[bron], l[j]) > 16) continue; weg[j] = 1; rij.push([j, bron]); } }
  return weg;
}
export function zonderAchtergrond(d, b, h) {
  const weg = achtergrond(d, b, h), uit = []; for (let i = 0; i < b * h; i++) if (!weg[i]) uit.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
  return uit;
}
export const isHuid = x => { const [L, a, b] = lab(vanHex(x)), t = Math.atan2(b, a) * 57.3, c = Math.hypot(a, b); return L > 30 && L < 90 && t > 32 && t < 67 && c > 13 && c < 46; };
export const punten = (bron, b, h, ...uit) => { const c = doek(b, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bron, ...uit, 0, 0, b, h); return g.getImageData(0, 0, b, h).data; };
export function kleurenVanInspo(bron) {
  const b = 60, h = Math.max(20, Math.min(120, Math.round(60 * bron.height / bron.width))), d = punten(bron, b, h, 0, 0, bron.width, bron.height), px = zonderAchtergrond(d, b, h);
  return groepeer(px.length > b * h * .08 ? px : Array.from({ length: b * h }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]));
}
/* de kleur rond een punt; x en y als deel van de foto */
export function kleurOp(bron, x, y, deel = .035) {
  const r = Math.max(3, bron.width * deel), d = punten(bron, 14, 14, Math.max(0, Math.min(bron.width - 2 * r, x * bron.width - r)), Math.max(0, Math.min(bron.height - 2 * r, y * bron.height - r)), 2 * r, 2 * r);
  return groepeer(Array.from({ length: 196 }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]))[0][0];
}
