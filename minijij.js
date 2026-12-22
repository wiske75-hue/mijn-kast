/* Mini-Jij in de app: kleedt het poppetje aan met je eigen stukken, meet de echte kleuren in je foto's en bewaart hoe het eruitziet. */
import { S, put, putAlle, foto } from './store.js';
import { KLEUR } from './stylist.js';
import { tintenVan, kiesTinten } from './foto.js';
import { poppetje, HAREN, HAARKLEUREN, HUIDEN, GEZICHT, STANDAARD } from './poppetje.js';
import { h, blad, items, open, chipje, app } from './hulp.js';

export const mij = () => ({ ...STANDAARD, ...(S.settings.avatar || {}) });
/* de tint uit je foto, bijgestuurd door de kleurnaam die je zelf aanduidde */
export function metTint(i) {
  const n = (i.kleuren || []).map(k => KLEUR[k]).filter(Boolean), [tint, tweede] = kiesTinten((S.tinten[i.fotoId] || {}).k || [], n);
  return { ...i, tint, tweede };
}
const teken = (ids, spul) => { const l = ids.map(id => S.items[id]).filter(Boolean); return poppetje(l.map(metTint), mij(), spul || {}, l.length ? `Mini-Jij draagt ${l.map(i => i.naam).join(', ')}` : 'Mini-Jij'); };
export const pop = (ids, spul, klas = '') => `<div class="pop ${klas}" data-pop="${h(ids.join())}" data-spul="${h(Object.keys(spul || {}).filter(k => spul[k]).join())}">${teken(ids, spul)}</div>`;
/* enkel hertekenen wat echt verandert, zodat swipen vlot blijft */
export function kleedAan(el, ids) {
  if (!el || el.dataset.pop === ids.join() && el.firstChild && !el.dataset.oud) return;
  delete el.dataset.oud; el.dataset.pop = ids.join(); el.innerHTML = teken(ids, Object.fromEntries((el.dataset.spul || '').split(',').filter(Boolean).map(k => [k, 1])));
}
const hertekenPop = () => document.querySelectorAll('[data-pop]').forEach(el => { el.dataset.oud = 1; kleedAan(el, el.dataset.pop.split(',').filter(Boolean)); });

/* Eén keer per foto, op de achtergrond. Bewaard los van het kledingstuk, dus "laatst gewijzigd" blijft kloppen. */
let bezig = false;
export async function meetTinten() {
  if (bezig) return; bezig = true;
  try {
    for (let l; (l = [...new Set(items().map(i => i.fotoId))].filter(id => id && !S.tinten[id]).slice(0, 10)).length;) {
      const rijen = [];
      for (const id of l) {
        let k = []; const f = await foto(id).catch(() => null);
        if (f) try { const b = await createImageBitmap(f.klein); k = tintenVan(b, f.uitgeknipt); b.close(); } catch { /* onleesbare foto: de kleurnaam volstaat */ }
        rijen.push([id, { k }]); await new Promise(r => setTimeout(r));
      }
      await putAlle('tinten', rijen); hertekenPop();
    }
  } finally { bezig = false; }
}

/* na elkaar bewaren, zodat een vlugge tweede keuze de eerste niet overschrijft */
let bewaring = Promise.resolve();
const bewaarMij = x => (bewaring = bewaring.catch(() => {}).then(() => put('settings', 'avatar', { ...mij(), ...x })));
export function toonMij() {
  const m = mij(), y = blad.open ? blad.scrollTop : 0, vb = document.querySelector('.held [data-pop]'), ids = vb ? vb.dataset.pop.split(',').filter(Boolean) : [];
  const g = (t, html) => `<fieldset class="veld"><legend>${t}</legend><div class="chips">${html}</div></fieldset>`, staal = (g, v, hex, naam, aan) => `<button type="button" class="staal" data-act="mij" data-g="${g}" data-v="${h(v)}" aria-pressed="${aan}" aria-label="${h(naam)}" style="background:${hex}"></button>`;
  open('Mijn Mini-Jij', `<div class="paskamer">${pop(ids, {})}</div>
    <label class="veld"><span>Hoe heet je? <span class="mut klein">(mag leeg blijven)</span></span><input id="mijnaam" name="mijnaam" maxlength="24" autocomplete="given-name" spellcheck="false" value="${h(m.naam)}"></label>
    ${g('Kapsel', Object.entries(HAREN).map(([k, t]) => chipje('mij', 'haar', k, t, m.haar === k)).join(''))}
    ${g(m.haar === 'hoofddoek' ? 'Kleur van de hoofddoek' : 'Haarkleur', Object.entries(HAARKLEUREN).map(([k, x]) => staal('haarkleur', k, x, k, m.haarkleur === k)).join(''))}
    ${g('Huidskleur', HUIDEN.map((x, n) => staal('huid', n, x, `Huidskleur ${n + 1} van ${HUIDEN.length}`, m.huid === n)).join(''))}
    ${g('Gezicht', Object.entries(GEZICHT).map(([k, t]) => chipje('mij', 'gezicht', k, t, m.gezicht === k)).join(''))}
    <div class="onder"><button class="knop hoofd breed" data-act="dicht">Klaar</button></div>`);
  document.querySelector('#mijnaam').onchange = async e => { await bewaarMij({ naam: e.target.value.trim() }); app.toon(); };
  blad.scrollTop = y;
}
export const acties = {
  'mini-jij': toonMij,
  mij: async d => { await bewaarMij({ [d.g]: d.g === 'huid' ? +d.v : d.v }); app.toon();
    /* intussen gesloten? Dan blijft het dicht. Intussen aan het typen? Dan blijft je tekst staan. */
    const veld = blad.open && blad.querySelector('#mijnaam'); if (!veld) return; const typt = document.activeElement === veld, tekst = veld.value; toonMij();
    const nieuw = blad.querySelector('#mijnaam'); if (tekst !== nieuw.value) { nieuw.value = tekst; if (!typt) nieuw.onchange({ target: nieuw }); } if (typt) return nieuw.focus({ preventScroll: true }); const b = blad.querySelector(`[data-g="${d.g}"][data-v="${CSS.escape(d.v)}"]`); if (b) b.focus({ preventScroll: true }); },
};
