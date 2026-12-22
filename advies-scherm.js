/* "Jouw kleuren" en "Wat ontbreekt er nog?": kaarten in Kast-Inzichten, met elk hun venster */
import { S, put } from './store.js';
import { KLEUR, KLEURTYPES, SOORTEN, bijGezicht } from './stylist.js';
import { HAAR, OGEN, METAAL, WIT, bepaalKleurtype, paletVan } from './kleuradvies.js';
import { zoekGaten, kleurenVoor, partnersVan } from './gaten.js';
import { HUIDEN } from './poppetje.js';
import { openFoto, kleurOp, kleurAfstand } from './foto.js';
import { $, h, hoofd, ic, items, beeld, open, blad, app, toast, veilig, chipje } from './hulp.js';
import { profiel } from './looks.js';

const bewaar = async x => put('settings', 'profiel', { ...profiel(), ...x });
const naamBol = k => `<li><i style="background:${KLEUR[k].hex}"></i>${h(hoofd(k))}</li>`, palet = l => `<ul class="palet">${l.map(naamBol).join('')}</ul>`;

/* ---------- Jouw kleuren ---------- */
export function kleurKaart() {
  const p = profiel(), t = KLEURTYPES[p.kleurtype]; if (!t) return `<section class="kaart"><h2>Jouw kleuren</h2><p>Zoek met je huid, haar en ogen uit welke kleuren het best bij jou passen. De stylist houdt er dan rekening mee.</p><button class="knop" data-act="kl-open">Mijn kleuren zoeken</button></section>`;
  const l = items().filter(i => !i.gearchiveerd && bijGezicht(i) && (i.kleuren || []).length), n = l.filter(i => t.ja.includes(i.kleuren[0])).length;
  return `<section class="kaart"><h2>Jouw kleuren: ${t.naam}</h2><p class="mut klein">${t.uitleg}</p>${palet(t.ja)}${l.length ? `<p>${n} van de ${l.length} stukken die je dicht bij je gezicht draagt, ${n === 1 ? 'heeft' : 'hebben'} zo'n kleur.</p>` : ''}<button class="knop" data-act="kl-open">Mijn kleuren bekijken</button></section>`;
}
const K = { toon: '', foto: null, stap: 0, uitsnede: null, vanFoto: false };
function toonKleuren() {
  const p = profiel(), k = p.kenmerken || {}, r = bepaalKleurtype(k), y = blad.open ? blad.scrollTop : 0, kijk = KLEURTYPES[K.toon] ? K.toon : r ? r.type : p.kleurtype, t = KLEURTYPES[kijk], x = kijk && paletVan(kijk, k.ogen);
  const g = (titel, uitleg, html) => `<fieldset class="veld"><legend>${titel}</legend>${uitleg ? `<p class="mut klein">${uitleg}</p>` : ''}<div class="chips">${html}</div></fieldset>`, staal = (veld, v, hex, naam, aan) => `<button type="button" class="kenmerk" data-act="kl-zet" data-g="${veld}" data-v="${h(v)}" aria-pressed="${aan}"><i style="background:${hex}"></i>${h(hoofd(naam))}</button>`;
  const mist = [[HAAR[k.haar], OGEN[k.ogen], Number.isInteger(k.huid)].filter(Boolean).length < 2 && 'twee van huid, haar en ogen', !METAAL[k.metaal] && !WIT[k.wit] && 'één van de twee proefjes'].filter(Boolean).join(' en ');
  open('Mijn kleuren', `${r ? `<p><b>${KLEURTYPES[r.type].naam}</b> past het best bij wat je invulde: ${h(r.waarom.join(', '))}.${r.tweede ? ` <b>${KLEURTYPES[r.tweede].naam}</b> ligt er dicht bij, bekijk die ook eens.` : ''}</p>` : `<p>Duid hieronder ${mist} aan, dan stel ik een palet voor. Ken je je kleurtype al, kies het dan meteen.</p>`}
    <div class="chips" role="group" aria-label="Kleurtype bekijken">${Object.entries(KLEURTYPES).map(([v, t]) => chipje('kl-type', 'toon', v, t.naam, v === kijk)).join('')}</div>
    ${t ? `<section class="type"><b>${t.naam}: ${h(t.uitleg.toLowerCase())}</b>${palet(x.best)}${x.ogen.length ? `<p class="klein"><b>Laat je ogen opvallen:</b> ${h(x.ogen.join(', '))}.</p>` : ''}
      <p class="klein"><b>Kan ook:</b> ${h(x.ook.join(', '))}.</p><p class="klein"><b>Liever niet vlak bij je gezicht:</b> ${h(x.ver.join(', '))}. In een broek, schoenen of tas kan het gerust.</p></section>
      ${p.kleurtype === kijk ? `<p class="mut klein">De stylist gebruikt dit palet nu. Alle andere kleuren blijven gewoon mogelijk.</p><button class="knop" data-act="kl-weg">Geen kleurtype gebruiken</button>` : `<button class="knop hoofd" data-act="kl-kies" data-v="${kijk}">${t.naam} gebruiken</button>`}` : ''}
    <h3>Mijn kenmerken</h3><div class="rij"><button class="knop" data-act="kl-foto" data-camera="1">${ic('camera')}Foto nemen</button><button class="knop" data-act="kl-foto">${ic('beeld')}Foto kiezen</button></div>
    <p class="mut klein">${K.vanFoto ? 'Dit las ik af van je foto. Licht kan kleuren veranderen, dus kijk het even na.' : 'Met een foto vul ik huid, haar en ogen voor je in. Ze blijft op je toestel en wordt niet bewaard.'}</p>
    ${g('Huid', '', HUIDEN.map((hex, n) => staal('huid', n, hex, `${n + 1}`, k.huid === n)).join(''))}${g('Haar', 'Geverfd? Kies de kleur die je nu hebt.', Object.entries(HAAR).map(([v, o]) => staal('haar', v, o.hex, v, k.haar === v)).join(''))}${g('Ogen', '', Object.entries(OGEN).map(([v, o]) => staal('ogen', v, o.hex, v, k.ogen === v)).join(''))}
    ${g('Proefje 1: goud of zilver?', 'Hou bij daglicht een gouden en een zilveren juweel naast je gezicht. Wat oogt het frist?', Object.entries(METAAL).map(([v, o]) => chipje('kl-zet', 'metaal', v, o[0], k.metaal === v)).join(''))}
    ${g('Proefje 2: welk wit?', 'Hou een helderwit en een roomwit kledingstuk onder je kin. Waarbij ziet je huid er het egaalst uit?', Object.entries(WIT).map(([v, o]) => chipje('kl-zet', 'wit', v, o[0], k.wit === v)).join(''))}
    <p class="mut klein">Dit is een inschatting, geen vaste regel. Draag vooral wat je graag ziet.</p>`);
  blad.scrollTop = y;
}
/* Foto: tik op wang, haar en oog. Bij het oog eerst dichterbij, want dat is klein. */
const STAP = [['huid', 'Tik op je wang', 'Kies een plek zonder schaduw of blos.'], ['haar', 'Tik op je haar', 'Kies een plek zonder glans.'], ['ogen', 'Tik op je oog', 'Daarna zie je het van dichtbij.']];
export async function kleurFoto(bestand) { K.foto = await openFoto(bestand); K.stap = 0; K.uitsnede = null; K.gemeten = {}; toonFoto(); }
function toonFoto() {
  const [, titel, uitleg] = STAP[K.stap], u = K.uitsnede, f = K.foto;
  open(u ? 'Tik op de kleur van je oog' : titel, `<p class="mut">Stap ${K.stap + 1} van ${STAP.length}. ${u ? 'Naast het zwarte midden.' : uitleg}</p><canvas id="kleurfoto" class="kleurfoto" role="img" aria-label="Je foto"></canvas>
    ${u ? '<button class="knop" data-act="kl-terug">Andere plek kiezen</button>' : ''}<button class="knop" data-act="kl-sla">Deze stap overslaan</button><p class="mut klein">Lukt tikken niet? Sla de stappen over en kies je kleuren in de lijst.</p>`, { sluit: () => { K.foto = null; } });
  const c = $('#kleurfoto'), [x, y, b, hg] = u || [0, 0, f.width, f.height]; c.width = Math.round(Math.min(900, Math.max(600, b))); c.height = Math.round(c.width * hg / b); c.getContext('2d').drawImage(f, x, y, b, hg, 0, 0, c.width, c.height);
  c.onclick = veilig(async e => {
    const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, veld = STAP[K.stap][0];
    if (veld === 'ogen' && !u) { const m = Math.min(f.width, f.height) / 6; K.uitsnede = [Math.max(0, Math.min(f.width - m, px * f.width - m / 2)), Math.max(0, Math.min(f.height - m, py * f.height - m / 2)), m, m]; return toonFoto(); }
    const kleur = kleurOp(c, px, py, veld === 'ogen' ? .02 : .025), keuze = veld === 'huid' ? HUIDEN.map((x, n) => [n, x]) : Object.entries(veld === 'haar' ? HAAR : OGEN).map(([n, o]) => [n, o.hex]);
    K.gemeten[veld] = keuze.reduce((a, [n, x]) => { const d = kleurAfstand(kleur, x); return d < a[1] ? [n, d] : a; }, [null, 1e9])[0]; await volgende();
  });
}
async function volgende() {
  K.uitsnede = null; if (++K.stap < STAP.length) return toonFoto();
  K.foto = null; const m = K.gemeten; K.vanFoto = Object.keys(m).length > 0; K.toon = ''; if (K.vanFoto) await bewaar({ kenmerken: { ...profiel().kenmerken, ...m } });
  app.toon(); toonKleuren(); blad.scrollTop = 0; toast(K.vanFoto ? 'Ingevuld. Kijk je kenmerken even na.' : 'Kies je kleuren hieronder in de lijst.');
}

/* ---------- Wat ontbreekt er nog? ---------- */
const G = { sleutel: null, uit: null };
export function gatenNu() {
  const l = items().filter(i => !i.gearchiveerd && !i.verborgen), s = [S.settings.profiel, ...l];
  if (!G.sleutel || G.sleutel.length !== s.length || s.some((x, n) => x !== G.sleutel[n])) { G.sleutel = s; G.uit = zoekGaten(l, profiel()); } return G.uit;
}
export const gatRij = x => `<button class="regel" data-act="gat" data-soort="${h(x.soort)}" data-v="${x.kleur}"><span class="soortbol">${ic(x.soort, KLEUR[x.kleur].hex)}</span><span><b>${h(hoofd(x.soort))} in ${x.kleur}</b><small>${h(x.reden)}</small></span>${ic('rechts')}</button>`;
export function gatenKaart() {
  const r = gatenNu(), p = profiel(), niet = p.nietNodig.length, minder = p.doelen.includes('minder');
  if (r.teWeinig) return `<section class="kaart"><h2>Wat ontbreekt er nog?</h2><p>Voeg nog ${r.teWeinig} ${r.teWeinig === 1 ? 'stuk' : 'stukken'} toe, dan kijk ik waar je kast gaten heeft.</p></section>`;
  return `<section class="kaart"><h2>Wat ontbreekt er nog?</h2>${r.balans ? `<p class="let">${h(r.balans)}</p>` : ''}
    ${r.basis.length ? `<h3>Hiervoor heb je nog niets</h3><div class="lijst">${r.basis.map(gatRij).join('')}</div>` : '<p>Voor werk, een gewone dag en een feestje kan je in elk seizoen een outfit maken.</p>'}
    ${r.sterker.length ? `<h3>Dit combineert met veel</h3>${minder ? '<p class="mut klein">Je wil minder kopen. Zie dit dus als een lijstje voor als je toch iets nodig hebt.</p>' : ''}<div class="lijst">${r.sterker.map(gatRij).join('')}</div>` : ''}
    ${r.onbekend ? `<p class="mut klein">Bij ${r.onbekend} ${r.onbekend === 1 ? 'stuk is' : 'stukken is'} geen seizoen of gelegenheid ingevuld. ${r.onbekend === 1 ? 'Dat telt' : 'Die tellen'} overal mee, dus misschien mis ik een gat.</p>` : ''}
    ${niet ? '<button class="knop" data-act="gat-terug">Verborgen tips terugzetten</button>' : ''}</section>`;
}
function toonGat(soort, kleur) {
  const r = gatenNu(), x = [...r.basis, ...r.sterker].find(x => x.soort === soort); if (!x) return;
  const p = profiel(), l = items(), alle = kleurenVoor(l, soort, p, x.stijl ? x.kleur : ''), eerst = [x.kleur, ...alle.filter(k => k.kleur !== x.kleur && !k.ver && !k.liefstNiet && !k.heb).slice(0, 5).map(k => k.kleur)], rest = alle.filter(k => !eerst.includes(k.kleur)), nu = alle.find(k => k.kleur === kleur) || alle.find(k => k.kleur === x.kleur), bij = partnersVan(l, soort, nu.kleur), y = blad.open && blad.querySelector('.gatkop') ? blad.scrollTop : 0, t = KLEURTYPES[p.kleurtype], gezicht = bijGezicht({ soort, categorie: SOORTEN[soort].cat });
  const chip = k => `<button type="button" class="chip" data-act="gat-kleur" data-soort="${h(soort)}" data-v="${k}" aria-pressed="${k === nu.kleur}"><i style="background:${KLEUR[k].hex}"></i>${h(hoofd(k))}</button>`;
  const zegt = nu.heb ? 'Dit heb je al in deze kleur.' : nu.liefstNiet ? 'Deze kleur staat bij wat je liever niet draagt.' : nu.ver ? `Minder geschikt vlak bij je gezicht voor type ${t.naam}.` : nu.jouw && gezicht ? `Zit in je palet ${t.naam}.` : '';
  open(hoofd(soort), `<div class="gatkop"><span class="soortbol">${ic(soort, KLEUR[nu.kleur].hex)}</span><p><b>In ${nu.kleur}</b><br>${h(x.groep === 'basis' ? x.reden : x.stijl ? `Een typisch stuk voor ${hoofd(x.reden.split('. ')[0])}.` : 'Een basisstuk dat je nog niet hebt.')}</p></div>${zegt ? `<p class="mut">${h(zegt)}</p>` : ''}
    <fieldset class="veld"><legend>${t && gezicht ? 'Het best voor jou en je kast' : 'Het best bij je kast'}</legend><div class="chips">${eerst.map(chip).join('')}</div></fieldset>
    <details${rest.some(k => k.kleur === nu.kleur) ? ' open' : ''}><summary>Andere kleuren</summary><div><div class="chips">${rest.map(k => chip(k.kleur)).join('')}</div></div></details>
    <h3 role="status">${bij.length ? `Past bij ${bij.length} ${bij.length === 1 ? 'stuk' : 'stukken'} uit je kast` : 'Past in deze kleur bij niets uit je kast'}</h3>${bij.length ? `<div class="gatbij">${bij.slice(0, 12).map(i => `<button data-act="open" data-id="${h(i.id)}" aria-label="${h(i.naam)}">${beeld(i)}</button>`).join('')}</div>${bij.length > 12 ? `<p class="mut klein">En nog ${bij.length - 12} andere.</p>` : ''}` : ''}
    <button class="knop" data-act="gat-niet" data-soort="${h(soort)}">Dit heb ik niet nodig</button>`);
  blad.scrollTop = y;
}
const focus = s => { const b = $(s, blad); if (b) b.focus({ preventScroll: true }); };
export const acties = {
  'kl-open': () => { K.toon = ''; K.vanFoto = false; toonKleuren(); }, 'kl-type': d => { K.toon = d.v; toonKleuren(); focus(`[data-act=kl-type][data-v=${d.v}]`); },
  'kl-kies': async d => { const oud = profiel().kleurtype; await bewaar({ kleurtype: d.v }); app.toon(); toonKleuren(); toast(`De stylist gebruikt nu palet ${KLEURTYPES[d.v].naam}`, 'Ongedaan maken', veilig(async () => { await bewaar({ kleurtype: oud }); app.toon(); if ($('.kenmerk', blad)) toonKleuren(); })); },
  'kl-weg': async () => { const oud = profiel().kleurtype; await bewaar({ kleurtype: '' }); K.toon = oud; app.toon(); toonKleuren(); toast('De stylist gebruikt geen kleurtype meer', 'Ongedaan maken', veilig(async () => { await bewaar({ kleurtype: oud }); app.toon(); if ($('.kenmerk', blad)) toonKleuren(); })); },
  'kl-zet': async d => { const k = { ...profiel().kenmerken }, v = d.g === 'huid' ? +d.v : d.v; if (k[d.g] === v) delete k[d.g]; else k[d.g] = v; K.toon = ''; await bewaar({ kenmerken: k }); toonKleuren(); focus(`[data-act=kl-zet][data-g=${d.g}][data-v="${d.v}"]`); },
  'kl-sla': volgende, 'kl-terug': () => { K.uitsnede = null; toonFoto(); },
  gat: d => toonGat(d.soort, d.v), 'gat-kleur': d => { toonGat(d.soort, d.v); focus(`[data-act=gat-kleur][data-v=${d.v}]`); },
  'gat-niet': async d => { const r = gatenNu(), x = [...r.basis, ...r.sterker].find(x => x.soort === d.soort), oud = profiel().nietNodig; await bewaar({ nietNodig: [...new Set([...oud, ...x.sleutels])] }); blad.close(); app.toon(); toast('Begrepen, dat toon ik niet meer', 'Ongedaan maken', veilig(async () => { await bewaar({ nietNodig: oud }); app.toon(); })); },
  'gat-terug': async () => { const oud = profiel().nietNodig; await bewaar({ nietNodig: [] }); app.toon(); toast('Alle tips staan er weer', 'Ongedaan maken', veilig(async () => { await bewaar({ nietNodig: oud }); app.toon(); })); },
};
