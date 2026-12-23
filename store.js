/* Opslag: alles in IndexedDB op dit toestel.
   docs  = kledingstukken, dagen, looks, reizen, capsules (3-3-3), verdiende stickers, instellingen, gemeten kleuren per foto (tinten): {kind, id, data, m, del}
   fotos = {id, groot, klein, uitgeknipt}
   m (laatst gewijzigd) en del (verwijderd) zijn er voor het samenvoegen van back-ups en, later, synchronisatie. */
import { schoon } from './vorm.js';
export const KINDS = ['items', 'dagen', 'looks', 'reizen', 'meningen', 'settings', 'tinten', 'inspo', 'selfies', 'boeken', 'capsules', 'stickers'];
/* soorten die een eigen foto hebben: enkel die foto's blijven bewaard en gaan mee in de back-up */
export const MET_FOTO = ['items', 'inspo', 'selfies'];
export const S = Object.fromEntries(KINDS.map(k => [k, {}]));
let dbP = null;
const open = () => dbP || (dbP = new Promise((res, rej) => {
  const r = indexedDB.open('mijnkast', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('docs', { keyPath: ['kind', 'id'] }); r.result.createObjectStore('fotos', { keyPath: 'id' }); };
  r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); res(r.result); };
  r.onerror = () => { dbP = null; rej(r.error); };
}));
const tx = (stores, mode, fn) => open().then(db => new Promise((res, rej) => {
  const t = db.transaction(stores, mode); let uit;
  t.oncomplete = () => res(uit && 'result' in uit ? uit.result : undefined);
  t.onabort = t.onerror = () => rej(t.error || new Error('Opslaan mislukt'));
  uit = fn(t);
}));

export async function laad() {
  const alles = await tx(['docs'], 'readonly', t => t.objectStore('docs').getAll());
  KINDS.forEach(k => { S[k] = {}; });
  /* enkel in het geheugen: op het toestel wordt niets gewist, ook niet wat we hier overslaan */
  for (const d of alles) if (!d.del && S[d.kind]) { const data = schoon(d.kind, d.id, d.data); if (data) S[d.kind][d.id] = data; }
}

const kanaal = 'BroadcastChannel' in globalThis ? new BroadcastChannel('mijnkast') : null;
if (kanaal && kanaal.unref) kanaal.unref(); // enkel in Node (tests): laat het proces stoppen
export const bijWijziging = fn => { if (kanaal) kanaal.onmessage = fn; };
const meld = () => kanaal && kanaal.postMessage(1);

/* ook wat je zelf intikt of aanduidt gaat eerst door de vormcontrole */
const keur = (kind, id, data) => { const x = schoon(kind, id, data); if (!x) throw new Error('Dit kan ik niet bewaren: er klopt iets niet in de gegevens.'); return x; };
/* Pas na het echt bewaren verandert ook het geheugen: wat je ziet, staat opgeslagen. */
export async function put(kind, id, data, foto) {
  data = keur(kind, id, data);
  await tx(foto ? ['docs', 'fotos'] : ['docs'], 'readwrite', t => { t.objectStore('docs').put({ kind, id, data, m: Date.now() }); if (foto) t.objectStore('fotos').put(foto); });
  S[kind][id] = data; meld();
}
export async function putAlle(kind, rijen) {
  rijen = rijen.map(([id, data]) => [id, keur(kind, id, data)]);
  await tx(['docs'], 'readwrite', t => { const m = Date.now(); rijen.forEach(([id, data]) => t.objectStore('docs').put({ kind, id, data, m })); });
  rijen.forEach(([id, data]) => { S[kind][id] = data; }); meld();
}
export async function del(kind, id) {
  await tx(['docs'], 'readwrite', t => { t.objectStore('docs').put({ kind, id, data: null, m: Date.now(), del: true }); });
  delete S[kind][id]; meld();
}

export const foto = id => tx(['fotos'], 'readonly', t => t.objectStore('fotos').get(id));
export const alleDocs = () => tx(['docs'], 'readonly', t => t.objectStore('docs').getAll());
export const fotoIds = () => tx(['fotos'], 'readonly', t => t.objectStore('fotos').getAllKeys());
/* foto's van verwijderde stukken pas bij de volgende start opruimen, zodat "ongedaan maken" altijd kan */
export async function ruimFotosOp() {
  /* kijk naar alles wat bewaard is, ook naar beschadigde stukken die we niet tonen: hun foto blijft */
  const nodig = new Set((await alleDocs()).filter(d => !d.del && MET_FOTO.includes(d.kind) && d.data).map(d => d.data.fotoId)), weg = (await fotoIds()).filter(id => !nodig.has(id));
  if (weg.length) await tx(['fotos'], 'readwrite', t => { weg.forEach(id => t.objectStore('fotos').delete(id)); });
}
/* Alles in één transactie: mislukt er iets, dan blijft je kast zoals ze was. */
export async function zetTerug(docs, fotos, vervang) {
  const nu = new Map((await alleDocs()).map(d => [d.kind + '/' + d.id, d]));
  await tx(['docs', 'fotos'], 'readwrite', t => {
    const ds = t.objectStore('docs'), fs = t.objectStore('fotos');
    if (vervang) { ds.clear(); fs.clear(); }
    for (const d of docs) { const o = nu.get(d.kind + '/' + d.id); if (vervang || !o || d.m > o.m) ds.put(d); }
    fotos.forEach(f => fs.put(f));
  });
  await laad(); meld();
}
