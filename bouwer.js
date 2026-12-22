/* Het outfitblok op Vandaag: tik op een stuk en wissel het meteen, zonder naar de Studio te gaan. */
import { S } from './store.js';
import { PLEKKEN, plekVan, opVolgorde, leegVan, keuzesVoor, wissel } from './samenstel.js';
import { $, h, ic, items, beeld, beelden, scherm, toast } from './hulp.js';
import { stylistOpties } from './looks.js';
import { tril } from './plezier.js';

/* open = { plek, id }: het vakje waarvoor je nu kiest */
const U = { open: null, ids: [], dag: '', zet: null };
export const sluitKeuze = () => { U.open = null; };
const vak = (p, id) => { const i = id && S.items[id], aan = U.open && U.open.plek === p && (U.open.id || '') === (id || '');
  return `<button class="vak${i ? '' : ' leegvak'}" data-act="vak" data-plek="${p}" data-id="${h(id || '')}" aria-expanded="${!!aan}" aria-label="${i ? `${h(i.naam)}: wisselen` : `Kies ${PLEKKEN[p][1]}`}">${i ? beeld(i) : `<span class="beeld">${ic(PLEKKEN[p][2])}</span>`}<small>${i && i.categorie === 'kleedje' ? 'Kleedje' : PLEKKEN[p][0]}</small></button>`; };
const heeft = p => items().some(i => !i.gearchiveerd && !i.verborgen && plekVan(i) === p && !U.ids.includes(i.id));
function vakken() {
  const l = [...opVolgorde(U.ids, S.items).map(id => [plekVan(S.items[id]), id]), ...leegVan(U.ids, S.items).map(p => [p, null])].sort((a, b) => Object.keys(PLEKKEN).indexOf(a[0]) - Object.keys(PLEKKEN).indexOf(b[0]));
  const n = l.filter(x => x[0] === 'acc').length, bij = ['laag', 'jas', 'tas', 'acc'].filter(p => (p === 'acc' ? n < 3 : !l.some(x => x[0] === p)) && heeft(p));
  return `<div class="vakken">${l.map(([p, id]) => vak(p, id)).join('')}</div>${bij.length ? `<div class="veeg bijvakken">${bij.map(p => `<button class="chip" data-act="vak" data-plek="${p}" data-id="" aria-expanded="${!!(U.open && U.open.plek === p && !U.open.id)}">${ic('plus')}${PLEKKEN[p][0]}</button>`).join('')}</div>` : ''}`;
}
function keuze() {
  if (!U.open) return ''; const { plek, id } = U.open, l = keuzesVoor(plek, U.ids, id, items(), stylistOpties(U.dag));
  return `<div class="kop2"><h3>Kies ${PLEKKEN[plek][1]}</h3><button class="rond" data-act="vak-dicht" aria-label="Keuze sluiten">${ic('sluit')}</button></div>${l.length ? `<div class="veeg vakkeuzes">${l.map(x => `<button data-act="vak-kies" data-id="${h(x)}" aria-pressed="${x === id}" aria-label="${h(S.items[x].naam)}">${beeld(S.items[x], S.items[x].was === 'wasmand' ? 'In de was' : '')}</button>`).join('')}</div>` : '<p class="mut klein">Hier hangt nog niets van in je kast.</p>'}<div class="rij">${id ? `<button class="knop klein" data-act="vak-weg">Weglaten</button><button class="knop klein" data-act="open" data-id="${h(id)}">Dit stuk bekijken</button>` : ''}</div>`;
}
/* zet(ids) bewaart de nieuwe outfit en werkt Mini-Jij en de knoppen bij */
export function bouwer(ids, dag, zet) { if (U.dag !== dag) U.open = null; Object.assign(U, { ids, dag, zet }); if (U.open && U.open.id && !ids.includes(U.open.id)) U.open = null; return `<div id="bouw"><div id="vakken">${vakken()}</div><div id="vakkeuze"${U.open ? '' : ' hidden'}>${keuze()}</div></div>`; }
/* foto's die al op het scherm staan meteen hergebruiken: dan flikkert er niets */
function teken(ookKeuze) {
  const v = $('#vakken', scherm), k = $('#vakkeuze', scherm); if (!v) return;
  const oud = new Map([...$('#bouw', scherm).querySelectorAll('.beeld[data-foto] img')].map(i => [i.parentElement.dataset.foto, i])), vul = el => { el.querySelectorAll('.beeld[data-foto]').forEach(b => { const i = oud.get(b.dataset.foto); if (!i) return; const c = i.cloneNode(); c.style.animation = 'none'; b.classList.toggle('los', i.parentElement.classList.contains('los')); b.replaceChildren(c, ...b.querySelectorAll('.label')); b.removeAttribute('data-foto'); b.dataset.vol = 1; }); beelden(el); };
  /* data-foto blijft nodig om later opnieuw te hergebruiken */
  const merk = el => { const ids = [...el.querySelectorAll('.beeld[data-foto]')].map(b => [b, b.dataset.foto]); vul(el); ids.forEach(([b, f]) => { b.dataset.foto = f; }); };
  v.innerHTML = vakken(); merk(v);
  if (ookKeuze) { k.innerHTML = keuze(); k.hidden = !U.open; merk(k); } else k.querySelectorAll('.vakkeuzes button').forEach(b => b.setAttribute('aria-pressed', !!U.open && b.dataset.id === U.open.id));
}
let rij = Promise.resolve();
const naElkaar = f => { const p = rij.then(f); rij = p.catch(() => {}); return p; };
const kies = id => naElkaar(async () => {
  if (!U.open || id === U.open.id) return; const { plek, id: oud } = U.open, ids = wissel(U.ids, oud, id, S.items); if (await U.zet(ids) === false) return;
  const eerst = leegVan(U.ids, S.items); U.ids = ids; tril('tik');
  /* was dit vakje leeg, ga dan vanzelf naar het volgende lege; wissel je gewoon, dan blijft de rij staan */
  const leeg = leegVan(ids, S.items).filter(heeft), door = (!oud || leeg.some(p => !eerst.includes(p))) && leeg[0];
  if (door) U.open = { plek: door, id: null }; else if (!oud && PLEKKEN[plek][3] && !leeg.length) U.open = null; else U.open = { plek, id };
  const nieuw = !!door || !U.open || !oud; teken(nieuw);
});
export const acties = {
  vak: d => { const zelfde = U.open && U.open.plek === d.plek && (U.open.id || '') === d.id; U.open = zelfde ? null : { plek: d.plek, id: d.id || null }; teken(true); const k = $('#vakkeuze', scherm); if (U.open) k.scrollIntoView({ block: 'nearest', behavior: 'instant' }); },
  'vak-kies': d => kies(d.id), 'vak-dicht': () => { U.open = null; teken(true); },
  'vak-weg': () => naElkaar(async () => { if (!U.open || !U.open.id) return; const ids = wissel(U.ids, U.open.id, null, S.items); if (await U.zet(ids) === false) return toast('Een outfit heeft minstens één stuk nodig.'); U.ids = ids; U.open = null; teken(true); }),
  'bouw-leeg': () => naElkaar(async () => { await U.zet([]); U.ids = []; U.open = { plek: 'top', id: null }; teken(true); }),
};
