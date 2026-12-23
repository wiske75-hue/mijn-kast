/* Beste outfits: de sterkste combinaties uit je hele kast, per gelegenheid en seizoen */
import { S } from './store.js';
import { besteOutfits, SEIZOENEN, seizoenVan, KLEUR } from './stylist.js';
import { $, h, hoofd, ic, scherm, vandaag, items, beeld, beelden, open } from './hulp.js';
import { leegeKast } from './plezier.js';
import { profiel, stylistOpties, collage, plaats, lookNaam, voorstelKaart } from './looks.js';

const GEL = ['werk', 'casual', 'feestelijk'], B = { gel: '', seizoen: '', sleutel: null, lijst: [], mist: [] };
const zelfde = (a, b) => a && a.length === b.length && a.every((x, n) => x === b[n]);
/* De lijst blijft staan zolang je kast, stijl en keuze dezelfde zijn: een hartje mag de kaarten niet dooreen gooien. */
function bereken() {
  const seizoen = B.seizoen || seizoenVan(), kast = items().filter(i => !i.gearchiveerd && !i.verborgen), sleutel = [B.gel, seizoen, S.settings.profiel, ...kast];
  if (zelfde(B.sleutel, sleutel)) return seizoen;
  const r = besteOutfits(kast, { ...stylistOpties(vandaag()), seizoen }, B.gel ? [B.gel] : GEL);
  Object.assign(B, { sleutel, lijst: r.outfits, mist: r.mist }); return seizoen;
}
const nietGoed = ids => (S.meningen['look-' + [...ids].sort().join().slice(0, 200)] || {}).goed === false;
const inWas = ids => ids.map(id => S.items[id]).filter(i => i && i.was === 'wasmand');
const kleurenVan = ids => [...new Set(ids.map(id => S.items[id]).filter(i => i && i.categorie !== 'accessoire' && i.categorie !== 'tas').map(i => (i.kleuren || [])[0]).filter(k => KLEUR[k]))].slice(0, 3).join(', ');
const chip = (soort, v, t, aan) => `<button class="chip" data-act="b-${soort}" data-v="${v}" aria-pressed="${aan}">${t}</button>`;

export function toonBeste(kop) {
  const seizoen = bereken(), l = B.lijst.filter(o => o.itemIds.every(id => S.items[id]) && !nietGoed(o.itemIds)), waar = `${B.gel ? `${B.gel}, ` : ''}${seizoen}`;
  scherm.innerHTML = `${kop}<div class="chips veeg" role="group" aria-label="Gelegenheid">${chip('gel', '', 'Alles', !B.gel)}${GEL.map(g => chip('gel', g, hoofd(g), B.gel === g)).join('')}</div>
    <div class="chips veeg" role="group" aria-label="Seizoen">${SEIZOENEN.map(s => chip('seizoen', s, hoofd(s), s === seizoen)).join('')}</div>
    <p class="mut klein aantal" role="status">${l.length === 1 ? '1 outfit' : `${l.length} outfits`} · ${h(waar)}</p>
    ${l.length ? `<div class="rooster beste-outfits">${l.map((o, n) => { const was = inWas(o.itemIds).length; return `<button class="stuk look" data-act="b-open" data-ids="${h(o.itemIds.join())}"><span class="vlak v-${['lila', 'pist', 'boter', 'perzik'][n % 4]}">${collage(plaats(o.itemIds))}</span><b>${h(lookNaam(o.itemIds))}</b><small>${h([B.gel ? '' : hoofd(o.gelegenheid), kleurenVan(o.itemIds), was && 'deels in de was'].filter(Boolean).join(' · '))}</small></button>`; }).join('')}</div>
      ${profiel().stijlen.length ? '' : '<div class="balk"><span>Kies je stijl, dan stem ik deze outfits daarop af.</span><button class="knop" data-act="stijl">Stijl kiezen</button></div>'}`
      : !items().length ? leegeKast('Hier komen je beste outfits', 'Voeg eerst kledingstukken toe. Ik zoek dan welke combinaties het sterkst zijn.') : `<section class="leeg"><h2>Nog geen sterke outfit</h2><p class="mut">${B.mist.length ? `Ik mis nog ${h(B.mist.join(' en '))} voor deze keuze.` : 'Ik toon hier enkel wat echt goed samengaat, met schoenen erbij. Kies een andere gelegenheid of een ander seizoen, of voeg kleren toe.'}</p><button class="knop hoofd" data-act="nieuw">Kledingstuk toevoegen</button></section>`}`;
  beelden(scherm);
  /* het gekozen seizoen of de gekozen gelegenheid altijd in beeld */
  scherm.querySelectorAll('.chips.veeg').forEach(c => { const b = $('[aria-pressed=true]', c); if (b) c.scrollLeft = b.offsetLeft + b.offsetWidth - c.offsetLeft - c.clientWidth + 16; });
}
function toonEen(ids) {
  const o = B.lijst.find(o => o.itemIds.join() === ids); if (!o) return;
  const was = inWas(o.itemIds), n = B.lijst.indexOf(o);
  open(lookNaam(o.itemIds), `${was.length ? `<p class="let">In de was: ${h(was.map(i => i.naam).join(', '))}.</p>` : ''}<div class="voorstellen onder-elkaar">${voorstelKaart(o, vandaag(), n)}</div>
    <div class="lijst">${o.itemIds.map(id => S.items[id]).filter(Boolean).map(i => `<button class="regel" data-act="open" data-id="${h(i.id)}">${beeld(i)}<span><b>${h(i.naam)}</b><small>${h(i.merk || hoofd(i.soort) || '')}</small></span></button>`).join('')}</div>
    <button class="knop" data-act="naar-studio" data-ids="${h(ids)}">Aanpassen in de studio</button>`);
}
const kies = (veld, v) => { const y = scrollY; B[veld] = v; toonHuidig(); scrollTo(0, y); const b = $(`[data-act="b-${veld}"][data-v="${v}"]`, scherm); if (b) b.focus({ preventScroll: true }); };
let toonHuidig = () => {}; export const bijTonen = f => { toonHuidig = f; };
export const acties = { 'b-gel': d => kies('gel', d.v), 'b-seizoen': d => kies('seizoen', d.v), 'b-open': d => toonEen(d.ids) };
