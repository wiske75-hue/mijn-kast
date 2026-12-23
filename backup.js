/* Back-up als gewone zip: gegevens.json + map fotos/. Foto's zijn al gecomprimeerd en worden enkel opgeslagen. */
import { KINDS, MET_FOTO, alleDocs, fotoIds, foto } from './store.js';
import { schoon } from './vorm.js';
const MAX = 60e6; // één bestand in de back-up is nooit zo groot
const enc = new TextEncoder(), dec = new TextDecoder();
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
export const crc32 = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };

export function maakZip(bestanden, d = new Date()) {
  const delen = [], centraal = []; let off = 0;
  const tijd = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dag = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
  for (const [naam, u] of bestanden) {
    const n = enc.encode(naam), crc = crc32(u), kop = (extra, sig) => {
      const b = new Uint8Array(extra ? 46 : 30), v = new DataView(b.buffer); let p = 0;
      const w = x => { v.setUint16(p, x, true); p += 2; }, l = x => { v.setUint32(p, x, true); p += 4; };
      l(sig); if (extra) w(20); w(20); w(0x800); w(0); w(tijd); w(dag); l(crc); l(u.length); l(u.length); w(n.length); w(0);
      if (extra) { w(0); w(0); w(0); l(0); l(off); }
      return b;
    };
    centraal.push(kop(true, 0x02014b50), n); delen.push(kop(false, 0x04034b50), n, u); off += 30 + n.length + u.length;
  }
  const cl = centraal.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, bestanden.length, true); e.setUint16(10, bestanden.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
  return new Blob([...delen, ...centraal, e.buffer], { type: 'application/zip' });
}
/* uitpakken met een grens: een klein bestand kan zich anders tot gigabytes opblazen */
async function pakUit(d, fout) {
  const r = new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), delen = []; let n = 0;
  for (let s; !(s = await r.read()).done;) { n += s.value.length; if (n > MAX) { r.cancel().catch(() => {}); throw fout(); } delen.push(s.value); }
  const u = new Uint8Array(n); let p = 0; for (const x of delen) { u.set(x, p); p += x.length; } return u;
}
export async function leesZip(blob) {
  if (blob.size > 2e9) throw new Error('Dit bestand is te groot voor een back-up.');
  const fout = () => new Error('Dit is geen geldig back-upbestand.');
  const u = new Uint8Array(await blob.arrayBuffer()), v = new DataView(u.buffer), uit = new Map();
  let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw fout();
  let p = v.getUint32(e + 16, true);
  try {
    for (let n = v.getUint16(e + 10, true); n--;) {
      if (v.getUint32(p, true) !== 0x02014b50) throw fout();
      const methode = v.getUint16(p + 10, true), crc = v.getUint32(p + 16, true), len = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), o = v.getUint32(p + 42, true);
      const naam = dec.decode(u.subarray(p + 46, p + 46 + nl)), start = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true);
      let d = u.subarray(start, start + len);
      if (len > MAX) throw fout();
      if (methode === 8) d = await pakUit(d, fout);
      else if (methode) throw fout();
      if (crc32(d) !== crc) throw new Error('Het back-upbestand is beschadigd.');
      uit.set(naam, d); p += 46 + nl + xl + cl;
    }
  } catch (x) { throw x instanceof RangeError || x instanceof TypeError ? fout() : x; }
  return uit;
}

export async function maakBackup() {
  const docs = await alleDocs(), bestanden = [], meta = [];
  const nodig = new Set(docs.filter(d => MET_FOTO.includes(d.kind) && !d.del).map(d => d.data.fotoId));
  for (const id of await fotoIds()) {
    if (!nodig.has(id)) continue;
    const f = await foto(id), ext = b => ({ 'image/jpeg': 'jpg', 'image/png': 'png' })[b.type] || 'webp', groot = `fotos/${id}.${ext(f.groot)}`, klein = `fotos/${id}-klein.${ext(f.klein)}`;
    meta.push({ id, groot, klein, uitgeknipt: f.uitgeknipt });
    bestanden.push([groot, new Uint8Array(await f.groot.arrayBuffer())], [klein, new Uint8Array(await f.klein.arrayBuffer())]);
  }
  bestanden.unshift(['gegevens.json', enc.encode(JSON.stringify({ app: 'mijn-kast', versie: 1, gemaakt: new Date().toISOString(), docs, fotos: meta }))]);
  return maakZip(bestanden);
}
export async function leesBackup(blob) {
  const z = await leesZip(blob); let g;
  try { g = JSON.parse(dec.decode(z.get('gegevens.json'))); } catch { g = null; }
  if (!g || g.app !== 'mijn-kast' || !Array.isArray(g.docs)) throw new Error('Dit is geen back-up van Mijn Kast.');
  if (g.versie > 1) throw new Error('Deze back-up komt uit een nieuwere versie van de app. Werk de app eerst bij.');
  /* alles wat binnenkomt eerst nakijken; een tijd in de toekomst zou later altijd winnen bij het samenvoegen */
  const nu = Date.now(), docs = g.docs.flatMap(d => {
    if (!d || !KINDS.includes(d.kind) || typeof d.id !== 'string' || !Number.isFinite(d.m)) return [];
    const data = d.del ? null : schoon(d.kind, d.id, d.data); if (!d.del && !data) return [];
    return [{ kind: d.kind, id: d.id, data, m: Math.min(d.m, nu), ...(d.del ? { del: true } : {}) }];
  }), weg = g.docs.length - docs.length;
  if (weg && !docs.some(d => !d.del)) throw new Error('Deze back-up is beschadigd: er zit niets bruikbaars in. Je kast blijft zoals ze is.');
  const blobVan = n => z.has(n) ? new Blob([z.get(n)], { type: n.endsWith('.jpg') ? 'image/jpeg' : n.endsWith('.png') ? 'image/png' : 'image/webp' }) : null;
  const fotos = (Array.isArray(g.fotos) ? g.fotos : []).filter(f => f && [f.id, f.groot, f.klein].every(x => typeof x === 'string')).map(f => ({ id: f.id, groot: blobVan(f.groot), klein: blobVan(f.klein), uitgeknipt: !!f.uitgeknipt })).filter(f => f.groot && f.klein);
  return { docs, fotos, weg, gemaakt: typeof g.gemaakt === 'string' ? g.gemaakt : '', aantal: docs.filter(d => d.kind === 'items' && !d.del).length };
}
