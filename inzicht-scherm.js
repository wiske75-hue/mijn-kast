/* Kast-Inzichten: kleurbubbels, stijlbalans, beste investeringen en kandidaten om door te geven */
import { S, put } from './store.js';
import { KLEUR } from './stylist.js';
import { kleurBalans, stijlBalans, besteInvesteringen, miskopen, pakBubbels } from './inzicht.js';
import { $, h, euro, ic, items, keer, laatst, dagNr, dagPlus, vandaag, beeld, app, toast, veilig } from './hulp.js';
import { kleurKaart, gatenKaart } from './advies-scherm.js';
let balk = () => '';
export const zetBalk = f => { balk = f; };
const pct = x => `${Math.round(x * 100)}%`;
let gekozen = '', kb = null;
/* wit of donker schrift, wat het best leesbaar is op die kleur */
const donker = hex => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b < .179; };
function uitleg() {
  const g = kb.groepen.find(x => x.naam === gekozen) || kb.groepen[0];
  return `<b>${h(g.naam)}: ${g.n} ${g.n === 1 ? 'stuk' : 'stukken'}, ${pct(g.deel)} van je kast</b><span>${g.draagDeel == null ? 'Noteer wat je draagt, dan zie je ook hoe vaak je deze kleur echt aandoet.' : `Goed voor ${pct(g.draagDeel)} van alle keren dat je iets droeg.`}</span><button class="knop" data-act="i-toon" data-v="${h(g.naam)}">Bekijk deze stukken</button>`;
}
export function inzichten() {
  const l = items().filter(i => !i.gearchiveerd); kb = kleurBalans(l, keer);
  const st = stijlBalans(l), top = besteInvesteringen(l, keer), mis = miskopen(l, { nu: dagNr(vandaag()), laatst, dagNr });
  if (!kb.groepen.some(g => g.naam === gekozen)) gekozen = (kb.groepen[0] || {}).naam;
  const B = 340, p = kb.groepen.length ? pakBubbels(kb.groepen.map(g => g.n), B) : null, a = kb.groepen.slice(0, 2);
  const zin = !a.length ? '' : `${pct(a[0].deel)} van je kast is ${a[0].naam.toLowerCase()}${a[1] ? `, ${pct(a[1].deel)} is ${a[1].naam.toLowerCase()}` : ''}.`;
  return `${balk()}${gatenKaart()}${kleurKaart()}<section class="kaart"><h2>Kleurbalans</h2>${p ? `<p>${h(zin)}</p>
      <div class="bubbel" style="aspect-ratio:${B}/${Math.ceil(p.hoogte)}">${kb.groepen.map((g, i) => { const b = p.bubbels[i], P = (v, m) => (v / m * 100).toFixed(2) + '%'; return `<button data-act="i-bubbel" data-v="${h(g.naam)}" aria-pressed="${g.naam === gekozen}" aria-label="${h(g.naam)}, ${pct(g.deel)}" class="${g.hex ? '' : 'bont'}" style="left:${P(b.x, B)};top:${P(b.y, p.hoogte)};width:${P(b.r * 2, B)};${g.hex ? `background:${g.hex};` : ''}color:${g.hex && donker(g.hex) ? '#fff' : '#000'};animation-delay:${i * 60}ms">${b.r > 25 ? `<b>${pct(g.deel)}</b>` : ''}${b.r > 48 ? `<small>${h(g.naam)}</small>` : ''}</button>`; }).join('')}</div>
      <div id="bubbeluitleg" aria-live="polite">${uitleg()}</div>
      <ul class="legende">${kb.groepen.map(g => `<li><button data-act="i-bubbel" data-v="${h(g.naam)}"><i class="${g.hex ? '' : 'bont'}" style="background:${g.hex}"></i>${h(g.naam)}<b>${pct(g.deel)}</b></button></li>`).join('')}</ul>
      ${kb.teVeel ? `<p class="let"><b>Je hebt veel ${h(kb.teVeel.naam.toLowerCase())}, maar draagt het weinig.</b> Het is ${pct(kb.teVeel.deel)} van je kast en ${pct(kb.teVeel.draagDeel)} van wat je draagt.</p>` : ''}` : '<p class="mut">Voeg kledingstukken met een kleur toe om je balans te zien.</p>'}</section>
    <section class="kaart"><h2>Stijlbalans</h2>${st.totaal ? `<p class="mut klein">Een stuk kan bij meerdere stijlen passen.</p><div class="staven">${st.stijlen.map(s => `<div><span>${h(s.naam)}</span><b>${pct(s.n / st.totaal)}</b><i><em style="width:${s.n / st.totaal * 100}%"></em></i></div>`).join('')}</div>` : '<p class="mut">Duid bij je kledingstukken een stijl aan.</p>'}</section>
    <section class="kaart"><h2>Beste investeringen</h2>${top.length ? `<p class="mut klein">Laagste kost per keer, vanaf 3 keer gedragen.</p><div class="lijst">${top.map(({ i, kost }, n) => `<button class="regel" data-act="open" data-id="${h(i.id)}">${beeld(i)}<span><b>${n + 1}. ${h(i.naam)}</b><small>${keer(i)}× gedragen, gekocht voor ${euro(i.prijsCent)}</small></span><b class="kost">${euro(kost)}</b></button>`).join('')}</div>` : '<p class="mut">Vul de aankoopprijs in en noteer wat je draagt. Vanaf 3 keer gedragen verschijnen hier je favorieten.</p>'}</section>
    <section class="kaart"><h2>Voor Vinted of de Kringwinkel?</h2>${mis.length ? `<p class="mut klein">Al meer dan 6 maanden niet gedragen, ook niet in hun eigen seizoen.</p><div class="lijst">${mis.slice(0, 12).map(({ i, dagen, nooit }) => `<div class="regel"><button class="regel vol" data-act="open" data-id="${h(i.id)}">${beeld(i)}<span><b>${h(i.naam)}</b><small>${nooit ? 'Nog nooit gedragen' : `${Math.floor(dagen / 30.4)} maanden niet gedragen`}${i.prijsCent ? ` · ${euro(i.prijsCent)}` : ''}</small></span></button><button class="mini" data-act="i-kans" data-id="${h(i.id)}">Nog een kans</button></div>`).join('')}</div>${mis.length > 12 ? `<p class="mut klein">En nog ${mis.length - 12} andere.</p>` : ''}` : '<p class="mut">Geen kandidaten. Stukken die je langer dan 6 maanden hebt en al die tijd niet draagt, verschijnen hier.</p>'}</section>`;
}
export const acties = {
  'i-bubbel': (d, b) => { gekozen = d.v; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#bubbeluitleg').innerHTML = uitleg(); },
  'i-kans': async d => { const i = S.items[d.id]; await put('items', d.id, { ...i, kansTot: dagPlus(vandaag(), 90) }); app.toon(); toast(`${i.naam} krijgt nog 3 maanden`, 'Ongedaan maken', veilig(async () => { await put('items', d.id, { ...S.items[d.id], kansTot: null }); app.toon(); })); },
};
export const kleurenVan = naam => (kb.groepen.find(g => g.naam === naam) || { kleuren: [] }).kleuren;
