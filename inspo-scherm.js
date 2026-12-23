/* Inspo-Match: kies een foto, de app duidt zelf de stukken aan en toont wat jij in je kast hebt. Bijsturen doe je door bolletjes te verslepen. */
import { S, put, del, foto } from './store.js';
import { SOORTEN } from './stylist.js';
import { openFoto, maakInspo, kleurenVanInspo, kleurOp, punten, achtergrond } from './foto.js';
import { masker } from './knip.js';
import { match, omschrijf, leesLook, GROEPEN, groepVan, soortGroep } from './inspo.js';
import { wacht, $, h, hoofd, ic, nieuwId, scherm, items, beeld, beelden, fotoUrl, toast, veilig, app, vandaag } from './hulp.js';
import { lookVan } from './looks.js';
import { pop, metTint } from './minijij.js';
import { tafereel, tril } from './plezier.js';

const PAS = [['aansluitend', 'Smal'], ['recht', 'Recht'], ['ruim', 'Wijd']];
const I = { id: null, actief: -1, doek: null, bezig: false, leest: null };
const nu = () => S.inspo[I.id], alle = () => Object.values(S.inspo).sort((a, b) => b.id.localeCompare(a.id));
const bewaar = async d => { await put('inspo', d.id, d); const y = scrollY; app.toon(); scrollTo(0, y); };
const icoonGroep = g => g === 'rok' ? 'midirok' : GROEPEN[g][1];
const metPas = s => ['top', 'jas', 'broek', 'rok', 'kleedje'].includes(groepVan(s)), naam = s => hoofd(s.soort || GROEPEN[groepVan(s)][0]), hou = f => { const y = scrollY; f(); scrollTo(0, y); };
const en = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l.at(-1);

/* de foto in het geheugen, om kleuren uit te prikken */
async function doek(d) {
  if (I.doek && I.doek.id === d.fotoId) return I.doek.c;
  const f = await foto(d.fotoId); if (!f) throw new Error('Deze foto vind ik niet meer.');
  const c = await openFoto(f.groot); I.doek = { id: d.fotoId, c }; return c;
}
/* welke stukken staan er op de foto? Zonder uitkniphulp (eerste keer offline) een ruwere gok. → [stukken, zeker] */
async function lees(c) {
  const b = 64, h = 96, d = punten(c, b, h, 0, 0, c.width, c.height), breed = c.width / c.height;
  try {
    const m = await Promise.race([masker(c), new Promise((_, r) => setTimeout(r, 12000, new Error('te traag')))]), v = new Uint8Array(b * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) v[y * b + x] = m.md.data[(Math.floor((y + .5) / h * m.N) * m.N + Math.floor((x + .5) / b * m.N)) * 4 + 3] > 127 ? 1 : 0;
    const l = leesLook(d, v, b, h, breed); if (l.length) return [l, true];
  } catch { /* dan maar op de achtergrondkleur */ }
  return [leesLook(d, achtergrond(d, b, h).map(x => 1 - x), b, h, breed), false];
}
async function zoekStukken(id) {
  const d0 = S.inspo[id]; if (!d0 || I.leest) return; I.leest = id; app.tab() === 'outfits' && hou(app.toon);
  let l = [], zeker = false; try { [l, zeker] = await lees(await doek(d0)); } catch (e) { console.warn(e); }
  I.leest = null;
  await beurt(async () => { const d = S.inspo[id]; if (d && !d.stukken.length && l.length) await put('inspo', id, { ...d, stukken: l.map(s => ({ ...s, soort: null, pasvorm: null, keus: null })) }); })();
  if (app.tab() !== 'outfits' || I.id !== id) return; hou(app.toon); tril('vast');
  if (!zeker) toast(!l.length ? 'Ik herken de outfit niet goed. Tik zelf op de kledingstukken.' : 'Dit is een ruwe gok. Versleep de bolletjes naar de juiste stukken.', null, null, 5000);
}
export async function nieuweInspo(bestand) {
  if (I.bezig) return; I.bezig = true;
  try {
    const c = await wacht('Foto openen…', openFoto(bestand)), f = await maakInspo('insp-' + nieuwId(), c), d = { id: nieuwId(), fotoId: f.id, kleuren: kleurenVanInspo(c), stukken: [], gemaakt: vandaag() };
    await put('inspo', d.id, d, f); I.id = d.id; I.actief = -1; I.doek = { id: f.id, c }; app.toon(); scrollTo(0, 0);
    zoekStukken(d.id);
  } finally { I.bezig = false; }
}
export async function plak() {
  if (!navigator.clipboard || !navigator.clipboard.read) return toast('Plakken lukt niet in deze browser. Kies de foto uit je galerij.', null, null, 5000);
  let l; try { l = await navigator.clipboard.read(); } catch { return toast('Ik mag je klembord niet lezen. Kies de foto uit je galerij.', null, null, 5000); }
  for (const x of l) { const t = x.types.find(t => t.startsWith('image/')); if (t) return nieuweInspo(await x.getType(t)); }
  toast('Er staat geen foto op je klembord. Kopieer eerst de afbeelding zelf, niet de link.', null, null, 5000);
}

const start = () => `<section class="leeg inspoleeg">${tafereel('lijst')}<h2>Zie iets moois, draag het zelf</h2><p class="mut">Kies een screenshot van Pinterest of Instagram. Ik herken de outfit en leg jouw eigen stukken ernaast.</p><button class="knop hoofd groot" data-act="in-foto">${ic('beeld')}Foto kiezen</button><button class="knop" data-act="in-plak">Gekopieerde foto plakken</button><p class="mut klein">Staat de app op het startscherm van je Android-toestel? Dan kan je een foto ook rechtstreeks delen met Mijn Kast. Alles blijft op je toestel.</p></section>`;
const vorige = l => l.length ? `<section class="blok"><h2>Mijn inspiratie <span class="mut">${l.length}</span></h2><div class="inspolijst">${l.map(d => `<button class="polaroid" data-act="in-open" data-id="${h(d.id)}" aria-pressed="${d.id === I.id}" aria-label="Inspiratie openen"><span class="beeld" data-foto="${h(d.fotoId)}">${ic('beeld')}</span></button>`).join('')}</div></section>` : '';

function stukRij(r, n, d) {
  const s = d.stukken[n], aan = n === I.actief, it = S.items[r.id], g = groepVan(s), soorten = Object.keys(SOORTEN).filter(x => SOORTEN[x].f > .5 && soortGroep(x) === g);
  const status = !it ? 'Hiervoor heb je nog niets' : r.mist && !s.keus ? `Komt in de buurt: ${it.naam}` : it.naam;
  return `<div class="zoekstuk${aan ? ' aan' : ''}"><div class="zkop"><button data-act="in-actief" data-n="${n}" aria-expanded="${aan}"><i class="staal mini-staal" style="background:${h(s.kleur)}"></i><span><b>${h(naam(s))}</b><small>${h(status)}</small></span><span class="bij">${aan ? 'Klaar' : 'Bijsturen'}</span></button></div>
    ${aan ? `<div class="zbin"><p class="klein"><b>Wat is het?</b></p><div class="chips">${Object.entries(GROEPEN).map(([k, [t]]) => `<button class="chip" data-act="in-groep" data-n="${n}" data-v="${k}" aria-pressed="${k === g}">${t}</button>`).join('')}</div>
      ${metPas(s) ? `<p class="klein"><b>Pasvorm</b> <span class="mut">mag je overslaan</span></p><div class="seg">${PAS.map(([v, t]) => `<button data-act="in-pas" data-n="${n}" data-v="${v}" aria-pressed="${s.pasvorm === v}">${t}</button>`).join('')}</div>` : ''}
      ${soorten.length > 1 ? `<p class="klein"><b>Preciezer</b> <span class="mut">mag je overslaan</span></p><div class="chips">${soorten.map(x => `<button class="chip" data-act="in-soort" data-n="${n}" data-v="${h(x)}" aria-pressed="${s.soort === x}">${ic(x)}${h(hoofd(x))}</button>`).join('')}</div>` : ''}
      <p class="klein"><b>Kleur</b> <span class="mut">of versleep het bolletje op de foto</span></p><div class="stalen">${d.kleuren.map(([k]) => `<button class="staal" data-act="in-kleur" data-n="${n}" data-v="${h(k)}" aria-pressed="${k === s.kleur}" aria-label="Kleur ${h(k)}" style="background:${h(k)}"></button>`).join('')}</div>
      <button class="mini" data-act="in-min" data-n="${n}">Staat niet op de foto</button></div>` : ''}
    ${r.keuzes.length ? `<div class="keuzes" data-rol="${n}">${r.keuzes.map(k => `<button data-act="in-keus" data-n="${n}" data-id="${h(k.id)}" aria-pressed="${k.id === r.id}" aria-label="${h(S.items[k.id].naam)}">${beeld(S.items[k.id], S.items[k.id].was === 'wasmand' ? 'In de was' : '')}</button>`).join('')}</div>` : ''}</div>`;
}
function gemis(m) {
  if (!m.rijen.length) return '';
  const l = m.mist.filter(r => !r.zoek.keus).map(r => omschrijf(r.zoek)), mv = l.length === 1 && !/^een /.test(l[0]);
  if (!l.length) return '<p class="gemisin vol"><b>Je hebt alles in huis!</b> Deze outfit hangt al in je kast.</p>';
  if (l.length === 1 && m.rijen.length > 1) return `<p class="gemisin"><b>Nog één stuk</b>${h(hoofd(l[0]))} ${mv ? 'zouden' : 'zou'} de outfit compleet maken.</p>`;
  return l.length === m.rijen.length ? `<p class="gemisin"><b>Dit ligt nog ver van je kast</b>Ik vind geen goede match voor ${h(en(l))}.</p>` : `<p class="gemisin"><b>Nog ${l.length} stukken</b>Je mist ${h(en(l))}.</p>`;
}
export function toonInspo(kop) {
  const l = alle(); if (I.id && !nu()) I.id = null;
  const d = nu(), rol = Object.fromEntries([...scherm.querySelectorAll('[data-rol]')].map(e => [e.dataset.rol, e.scrollLeft]));
  if (!d) { scherm.innerHTML = kop + start() + vorige(l); beelden(scherm); return; }
  const leest = I.leest === d.id, m = match(d.stukken, items().map(metTint)), ids = m.itemIds, x = h(ids.join()), vast = ids.length > 1 && !!lookVan(ids), over = Object.entries(GROEPEN).filter(([k]) => k === 'extra' || !d.stukken.some(s => groepVan(s) === k));
  scherm.innerHTML = `${kop}<section class="slot inspo"><div class="splits"><div class="helft"><p>Inspiratie</p><div class="inspofoto${leest ? ' leest' : ''}"><div id="prik"><img id="inspobeeld" alt="Je inspiratiefoto" draggable="false">${d.stukken.map((s, n) => s.punt ? `<button class="punt${n === I.actief ? ' aan' : ''}" data-n="${n}" aria-label="${h(naam(s))}: versleep of gebruik de pijltjes" style="left:${s.punt[0] * 100}%;top:${s.punt[1] * 100}%;--k:${h(s.kleur)}">${ic(s.soort || icoonGroep(groepVan(s)))}</button>` : '').join('')}</div></div></div>
    <div class="helft"><p>Jouw versie</p><div class="spiegel">${pop(ids, {})}<p class="procent${m.procent >= 80 ? ' top' : ''}">${leest ? 'Even kijken…' : m.rijen.length ? `${m.procent}% match` : 'Tik op de foto'}</p></div></div></div>
    ${leest ? '<p class="mut klein midden" role="status">Ik zoek de kledingstukken op je foto. De eerste keer duurt dat iets langer.</p>' : `<p class="mut klein midden">${m.rijen.length ? 'Versleep een bolletje als het niet juist ligt, of tik op een stuk dat ik miste.' : 'Tik op elk kledingstuk dat je wil namaken.'}</p>`}
    ${ids.length ? `<div class="rij"><button class="knop hoofd" data-act="draag-outfit" data-via="inspo" data-ids="${x}">Dit wordt het</button><button class="knop hartknop" data-act="hart" data-ids="${x}" aria-pressed="${vast}">${ic('hart')}${vast ? 'Bewaard' : 'Bewaren'}</button></div>` : ''}
    ${m.rijen.length ? `<div class="zoekstukken">${m.rijen.map((r, n) => stukRij(r, n, d)).join('')}</div>` : ''}
    ${leest ? '' : `<fieldset class="veld"><legend>${m.rijen.length ? 'Nog iets toevoegen' : 'Of kies wat je ziet'}</legend><div class="chips veeg">${over.map(([k, [t]]) => `<button class="chip" data-act="in-bij" data-v="${k}">${ic(icoonGroep(k))}${t}</button>`).join('')}</div></fieldset>${m.rijen.length ? '' : '<button class="knop" data-act="in-lees">Zoek de stukken voor mij</button>'}`}
    ${gemis(m)}
    ${ids.length ? `<button class="knop" data-act="naar-studio" data-ids="${x}">Verder in de slotmachine</button>` : ''}
    <div class="rij"><button class="knop smal" data-act="in-foto">Andere foto</button><button class="knop smal" data-act="in-plak">Plakken</button><button class="knop smal rood" data-act="in-weg">Verwijderen</button></div></section>${vorige(l)}`;
  beelden(scherm); scherm.querySelectorAll('[data-rol]').forEach(e => { e.scrollLeft = rol[e.dataset.rol] || 0; });
  fotoUrl(d.fotoId, 'groot').then(r => { const i = $('#inspobeeld'); if (r && i && nu() && nu().id === d.id) i.src = r.url; });
  if (!leest) bolletjes($('#prik'), d);
}
/* bolletjes verslepen, of ernaast tikken om een stuk toe te voegen */
function bolletjes(vak, d) {
  const deel = e => { const r = vak.getBoundingClientRect(), k = v => Math.max(.01, Math.min(.99, v)); return [k((e.clientX - r.left) / r.width), k((e.clientY - r.top) / r.height)]; };
  const laat = veilig(async (n, p) => { const c = await doek(d), [x, y] = p.map(v => +v.toFixed(3)); await wijzig(n, { kleur: kleurOp(c, x, y), punt: [x, y], keus: null }); });
  let net = 0; doek(d).catch(() => {});
  vak.querySelectorAll('.punt').forEach(b => {
    const n = +b.dataset.n;
    b.onpointerdown = e => {
      if (e.button) return; e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); const van = [e.clientX, e.clientY]; let sleep = false, p = null;
      b.onpointermove = e => { if (!sleep && Math.hypot(e.clientX - van[0], e.clientY - van[1]) < 6) return; if (!sleep) { sleep = true; tril('tik'); b.classList.add('sleept'); } p = deel(e); b.style.left = p[0] * 100 + '%'; b.style.top = p[1] * 100 + '%'; if (I.doek && I.doek.id === d.fotoId) b.style.setProperty('--k', kleurOp(I.doek.c, ...p)); };
      b.onpointerup = b.onpointercancel = e => { b.onpointermove = b.onpointerup = b.onpointercancel = null; net = Date.now(); b.classList.remove('sleept'); if (sleep && p) { tril('los'); laat(n, p); } else if (e.type === 'pointerup') { acties['in-actief']({ n, naar: 1 }); } };
    };
    b.onkeydown = e => { const s = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key], q = nu(); if (s && q && q.stukken[n].punt) { e.preventDefault(); laat(n, q.stukken[n].punt.map((v, i) => Math.max(.01, Math.min(.99, v + s[i])))).then(() => { const k = scherm.querySelector(`.punt[data-n="${n}"]`); if (k) k.focus({ preventScroll: true }); }); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); acties['in-actief']({ n, naar: 1 }); } };
  });
  vak.onclick = veilig(async e => {
    if (e.target.closest('.punt') || Date.now() - net < 350) return; const [x, y] = deel(e), c = await doek(d);
    /* koos je het stuk hieronder al, maar ligt er nog geen bolletje? Dan is deze tik daarvoor */
    const q = nu(), a = q && q.id === d.id && q.stukken[I.actief]; if (a && !a.punt) return laat(I.actief, [x, y]);
    await voegToe(null, [x, y], kleurOp(c, x, y));
  });
}
/* snelle tikken netjes na elkaar, zodat geen enkele verloren gaat */
let rij = Promise.resolve();
const beurt = f => (...a) => { const p = rij.then(() => f(...a)); rij = p.catch(() => {}); return p; };
const wijzig = beurt((n, w) => { const d = nu(); if (d && d.stukken[n]) return bewaar({ ...d, stukken: d.stukken.map((s, i) => i === n ? { ...s, ...w } : s) }); });
/* eerste gok: de grootste kleur die nog geen ander stuk kreeg */
const vrijeKleur = d => (d.kleuren.find(([k]) => !d.stukken.some(s => s.kleur === k)) || d.kleuren[0] || ['#96989b'])[0];
/* groep leeg? Dan leid ik ze af uit de hoogte op de foto en wat er al is */
const voegToe = beurt(async (groep, punt, kleur) => {
  const d = nu(); if (!d) return; const heeft = k => d.stukken.some(s => groepVan(s) === k), y = punt ? punt[1] : 0;
  const g = groep || (y > .86 ? ['schoenen', 'tas'] : y > .55 ? heeft('rok') || heeft('kleedje') ? ['tas', 'schoenen'] : ['broek', 'tas'] : heeft('kleedje') ? ['jas', 'tas'] : ['top', 'jas', 'tas']).find(k => !heeft(k)) || 'extra';
  I.actief = d.stukken.length; tril('tik'); await bewaar({ ...d, stukken: [...d.stukken, { groep: g, soort: null, pasvorm: null, kleur: kleur || vrijeKleur(d), punt, keus: null }] });
  if (!punt) toast('Tik nu op dat stuk op de foto', null, null, 2500); naarRij(I.actief);
});
const naarRij = n => { const r = scherm.querySelectorAll('.zoekstuk')[n]; if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
export const acties = {
  'in-plak': plak, 'in-open': d => { I.id = d.id; I.actief = -1; app.toon(); scrollTo(0, 0); }, 'in-lees': () => zoekStukken(I.id),
  'in-actief': d => { I.actief = I.actief === +d.n ? -1 : +d.n; hou(app.toon); if (d.naar && I.actief >= 0) naarRij(I.actief); },
  'in-bij': d => voegToe(d.v, null, null),
  'in-groep': d => wijzig(+d.n, { groep: d.v, soort: null, pasvorm: null, keus: null }),
  'in-soort': ({ n, v }) => { const s = nu().stukken[+n]; return wijzig(+n, { groep: soortGroep(v), soort: s.soort === v ? null : v, keus: null }); },
  'in-kleur': d => wijzig(+d.n, { kleur: d.v, punt: null, keus: null }), 'in-pas': d => { const s = nu().stukken[+d.n]; return wijzig(+d.n, { pasvorm: s.pasvorm === d.v ? null : d.v, keus: null }); }, 'in-keus': d => { tril('tik'); return wijzig(+d.n, { keus: d.id }); },
  'in-min': beurt(async d => { const v = nu(); if (!v) return; I.actief = -1; await bewaar({ ...v, stukken: v.stukken.filter((_, i) => i !== +d.n) }); }),
  'in-weg': beurt(async () => { const d = nu(); if (!d) return; await del('inspo', d.id); I.id = null; I.actief = -1; app.toon(); scrollTo(0, 0); toast('Inspiratie verwijderd', 'Ongedaan maken', veilig(async () => { await put('inspo', d.id, d); I.id = d.id; app.toon(); })); }),
};
