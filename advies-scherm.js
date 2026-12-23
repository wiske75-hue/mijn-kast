/* Stijlquiz, "Mijn stijlprofiel" met de vier seizoenspaletten, en "Wat ontbreekt er nog?" */
import { S, put } from './store.js';
import { KLEUR, KLEURTYPES, SOORTEN, bijGezicht } from './stylist.js';
import { HAAR, OGEN, METAAL, WIT, bepaalKleurtype, paletVan } from './kleuradvies.js';
import { LENGTE, BOUW, VERHOUDING, ACCENT, TECHNIEKEN, stijlwijzer } from './figuur.js';
import { zoekGaten, kleurenVoor, partnersVan } from './gaten.js';
import { HUIDEN } from './poppetje.js';
import { openFoto, kleurOp, kleurAfstand } from './foto.js';
import { $, h, hoofd, ic, items, beeld, open, blad, app, toast, veilig } from './hulp.js';
import { profiel } from './looks.js';
import { HALZEN, TAILLES, teken, besteVormen } from './vormen.js';
import { nogTeDoen } from './vorm-scherm.js';

const bewaar = async x => put('settings', 'profiel', { ...profiel(), ...x });
const naamBol = k => `<li><i style="background:${KLEUR[k].hex}"></i>${h(hoofd(k))}</li>`, palet = l => `<ul class="palet">${l.map(naamBol).join('')}</ul>`;

/* ---------- Stijlquiz: één vraag per scherm, een tik gaat meteen verder ---------- */
const opties = (l, vorm) => Object.entries(l).map(([v, o]) => ({ v, naam: o[0], uitleg: o[1], vorm: vorm && o[2] })), stalen = l => Object.entries(l).map(([v, o]) => ({ v, naam: hoofd(v), hex: o.hex }));
const VRAGEN = [
  ['huid', 'Welke huidskleur komt het dichtst?', 'Kijk naar je kaak of je hals, bij daglicht.', () => HUIDEN.map((hex, n) => ({ v: n, naam: `Tint ${n + 1}`, hex })), 'Huid'],
  ['haar', 'Welke haarkleur heb je nu?', 'Geverfd? Kies de kleur die je nu hebt.', () => stalen(HAAR), 'Haar'],
  ['ogen', 'Welke kleur hebben je ogen?', '', () => stalen(OGEN), 'Ogen'],
  ['metaal', 'Goud of zilver?', 'Hou een gouden en een zilveren juweel naast je gezicht. Wat oogt het frist?', () => opties(METAAL).map(o => ({ v: o.v, naam: o.naam })), 'Juwelen'],
  ['wit', 'Welk wit staat je het best?', 'Hou iets helderwit en iets roomwit onder je kin. Waarbij ziet je huid er het egaalst uit?', () => opties(WIT).map(o => ({ v: o.v, naam: o.naam })), 'Wit'],
  ['lengte', 'Hoe groot ben je?', '', () => opties(LENGTE), 'Lengte'],
  ['bouw', 'Welke lichaamsbouw lijkt het meest op de jouwe?', 'Kijk recht in de spiegel, naar je schouders, taille en heupen.', () => opties(BOUW, true), 'Lichaamsbouw'],
  ['verhouding', 'Hoe zijn je benen tegenover je bovenlijf?', '', () => opties(VERHOUDING), 'Verhouding'],
  ['accent', 'Wat laat je het liefst zien?', '', () => opties(ACCENT), 'Laat ik graag zien'],
];
const K = { toon: '', foto: null, stap: 0, uitsnede: null, vanFoto: false, n: 0, los: false };
const beantwoord = (k, n) => k[VRAGEN[n][0]] !== undefined && k[VRAGEN[n][0]] !== '', aantal = () => VRAGEN.filter((_, n) => beantwoord(profiel().kenmerken || {}, n)).length;
/* schouders, taille en heupen als eenvoudige vorm */
const vormpje = ([s, t, u]) => { const x = b => [24 - b / 2, 24 + b / 2], [a, b] = x(s), [c, d] = x(t), [e, f] = x(u); return `<svg viewBox="0 0 48 60" width="44" height="55" aria-hidden="true"><path d="M${a} 6Q24 1 ${b} 6Q${b} 18 ${d} 28Q${d + 1} 36 ${f} 46L${f - 2} 57H${e + 2}L${e} 46Q${c - 1} 36 ${c} 28Q${a} 18 ${a} 6Z" fill="var(--lila)" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/></svg>`; };
function toonVraag() {
  const [veld, titel, uitleg, maak] = VRAGEN[K.n], k = profiel().kenmerken || {}, l = maak(), kleur = l[0].hex, klaar = beantwoord(k, K.n);
  open(titel, `${K.los ? '' : `<div class="quizstap"><p class="mut klein">Vraag ${K.n + 1} van ${VRAGEN.length}</p><span class="voortgang" role="progressbar" aria-label="Stijlquiz" aria-valuemin="0" aria-valuemax="${VRAGEN.length}" aria-valuenow="${K.n}"><i style="width:${K.n / VRAGEN.length * 100}%"></i></span></div>`}
    ${uitleg ? `<p>${uitleg}</p>` : ''}${K.vanFoto && K.n < 3 ? '<p class="let">Dit las ik af van je foto. Licht kan kleuren veranderen, dus kijk het even na.</p>' : ''}
    <div class="${kleur ? 'quizkleuren' : 'quizlijst'}" role="group" aria-label="${h(titel)}">${l.map(o => `<button class="quizkeuze" data-act="sq-kies" data-v="${h(o.v)}" aria-pressed="${klaar && String(k[veld]) === String(o.v)}">${o.hex ? `<i style="background:${o.hex}"></i>` : o.vorm ? vormpje(o.vorm) : ''}<span><b>${h(o.naam)}</b>${o.uitleg ? `<small>${h(o.uitleg)}</small>` : ''}</span></button>`).join('')}</div>
    ${K.n === 0 && !K.vanFoto ? `<div class="rij"><button class="knop" data-act="kl-foto" data-camera="1">${ic('camera')}Foto nemen</button><button class="knop" data-act="kl-foto">${ic('beeld')}Foto kiezen</button></div><p class="mut klein">Met een foto vul ik huid, haar en ogen voor je in. Ze blijft op je toestel en wordt niet bewaard.</p>` : ''}
    ${K.los ? '<button class="knop" data-act="kl-open">Terug naar mijn stijlprofiel</button>' : `<div class="rij">${K.n ? '<button class="knop" data-act="sq-vorige">Vorige vraag</button>' : ''}<button class="knop" data-act="sq-volgende">${klaar ? 'Volgende vraag' : 'Vraag overslaan'}</button></div>`}`);
}
async function verder() {
  if (K.los) return toonProfiel(); if (++K.n < VRAGEN.length) return toonVraag();
  /* klaar: het palet meteen gebruiken als er nog geen gekozen was */
  const r = bepaalKleurtype(profiel().kenmerken), eerst = r && !profiel().kleurtype; if (eerst) await bewaar({ kleurtype: r.type });
  K.toon = ''; app.toon(); toonProfiel(); toast(aantal() ? eerst ? `Klaar. De stylist gebruikt nu palet ${KLEURTYPES[r.type].naam}.` : 'Klaar. De stylist houdt hier nu rekening mee.' : 'Je sloeg alle vragen over. Je kan later altijd herbeginnen.');
}
const start = () => { const m = S.settings.avatar || {}, k = profiel().kenmerken || {}; Object.assign(K, { n: 0, los: false, vanFoto: false });
  /* wat Mini-Jij al weet, vullen we alvast in */
  const bij = { ...(k.huid === undefined && Number.isInteger(m.huid) ? { huid: m.huid } : {}), ...(!k.haar && HAAR[m.haarkleur] && m.haar !== 'hoofddoek' ? { haar: m.haarkleur } : {}) };
  return Object.keys(bij).length ? bewaar({ kenmerken: { ...k, ...bij } }).then(toonVraag) : toonVraag(); };
/* knop op Vandaag */
export function profielKnop() {
  const p = profiel(), k = p.kenmerken || {}, n = aantal(), t = KLEURTYPES[p.kleurtype], wat = [t && `Palet ${t.naam}`, LENGTE[k.lengte] && LENGTE[k.lengte][0].toLowerCase(), BOUW[k.bouw] && BOUW[k.bouw][0].toLowerCase()].filter(Boolean).join(', ');
  return `<button class="la swipeknop" data-act="${n || t ? 'kl-open' : 'sq-start'}"><span>${ic('mij')}</span><span><b>${n || t ? 'Mijn stijlprofiel' : 'Doe de stijlquiz'}</b><small>${n || t ? h(wat || 'Je kleuren en wat bij je past') : 'Negen korte vragen over je kleuren en je figuur'}</small></span>${ic('rechts')}</button>`;
}

/* ---------- Mijn stijlprofiel ---------- */
export function kleurKaart() {
  const p = profiel(), t = KLEURTYPES[p.kleurtype]; if (!t) return `<section class="kaart"><h2>Jouw kleuren</h2><p>Zoek met een korte quiz uit welk seizoenspalet en welke stukken het best bij jou passen. De stylist houdt er dan rekening mee.</p><button class="knop" data-act="sq-start">Stijlquiz starten</button><button class="knop" data-act="kl-open">Vier paletten bekijken</button></section>`;
  const l = items().filter(i => !i.gearchiveerd && bijGezicht(i) && (i.kleuren || []).length), n = l.filter(i => t.ja.includes(i.kleuren[0])).length;
  return `<section class="kaart"><h2>Jouw kleuren: ${t.naam}</h2><p class="mut klein">${t.uitleg}</p>${palet(t.ja)}${l.length ? `<p>${n} van de ${l.length} stukken die je dicht bij je gezicht draagt, ${n === 1 ? 'heeft' : 'hebben'} zo'n kleur.</p>` : ''}<button class="knop" data-act="kl-open">Mijn stijlprofiel bekijken</button></section>`;
}
/* halslijnen en tailles die bij je passen, getekend */
function vormBlok(k) {
  const a = besteVormen('hals', k), b = besteVormen('taille', k), n = nogTeDoen().length, rij = (veld, l, naam) => l.map(x => `<li>${teken(veld, x.v)}<span><b>${naam[x.v][0]}</b><small>${h(x.t)}</small></span></li>`).join('');
  return a.length || b.length || n ? `<section class="veld"><h3>Halslijn en taille</h3>${a.length || b.length ? `<ul class="vormadvies">${rij('hals', a, HALZEN)}${rij('taille', b, TAILLES)}</ul>` : '<p class="mut">Vul je lengte en lichaamsbouw in, dan toon ik wat jou flatteert.</p>'}${n ? `<button class="knop" data-act="vorm-start">Aanduiden bij ${n} ${n === 1 ? 'stuk' : 'stukken'}</button>` : ''}</section>` : '';
}
function toonProfiel() {
  const p = profiel(), k = p.kenmerken || {}, r = bepaalKleurtype(k), y = blad.open && $('.seizoenen', blad) ? blad.scrollTop : 0, kijk = KLEURTYPES[K.toon] ? K.toon : p.kleurtype || (r ? r.type : ''), t = KLEURTYPES[kijk], x = t && paletVan(kijk, k.ogen), w = stijlwijzer(k), n = aantal();
  open('Mijn stijlprofiel', `${r ? `<p><b>${KLEURTYPES[r.type].naam}</b> past het best bij jou: ${h(r.waarom.join(', '))}.${r.tweede ? ` <b>${KLEURTYPES[r.tweede].naam}</b> ligt er dicht bij.` : ''}</p>` : `<p>${n ? 'Vul nog wat aan, dan stel ik ook een palet voor: twee van huid, haar en ogen, en je juwelen of wit.' : 'Beantwoord negen korte vragen, dan weet ik welk palet en welke stukken het best bij je passen.'}</p>`}
    ${n ? '' : '<button class="knop hoofd" data-act="sq-start">Stijlquiz starten</button>'}
    <section class="veld"><h3>De vier seizoenspaletten</h3><div class="seizoenen">${Object.entries(KLEURTYPES).map(([v, s]) => `<button class="seizoen" data-act="kl-type" data-v="${v}" aria-pressed="${v === kijk}"><span><b>${s.naam}</b><small>${s.uitleg}${p.kleurtype === v ? ' · in gebruik' : r && r.type === v ? ' · past het best' : ''}</small></span><span class="strook" aria-hidden="true">${s.ja.map(c => `<i style="background:${KLEUR[c].hex}"></i>`).join('')}</span></button>`).join('')}</div></section>
    ${t ? `<section class="type"><b>${t.naam}: ${h(t.uitleg.toLowerCase())}</b>${palet(x.best)}${x.ogen.length ? `<p class="klein"><b>Laat je ogen opvallen:</b> ${h(x.ogen.join(', '))}.</p>` : ''}
      <p class="klein"><b>Kan ook:</b> ${h(x.ook.join(', '))}.</p><p class="klein"><b>Liever niet vlak bij je gezicht:</b> ${h(x.ver.join(', '))}. In een broek, schoenen of tas kan het gerust.</p></section>
      ${p.kleurtype === kijk ? `<p class="mut klein">De stylist gebruikt dit palet nu. Alle andere kleuren blijven gewoon mogelijk.</p><button class="knop" data-act="kl-weg">Geen palet gebruiken</button>` : `<button class="knop${n ? ' hoofd' : ''}" data-act="kl-kies" data-v="${kijk}">${t.naam} gebruiken</button>`}` : ''}
    ${w.length ? `<section class="veld"><h3>Dit staat jou goed</h3><ul class="wijzer">${w.map(([a, b]) => `<li><b>${h(a)}</b><span>${h(b)}</span></li>`).join('')}</ul></section>` : ''}
    ${vormBlok(k)}
    <section class="veld"><h3>Stylingtechnieken</h3><div class="lijst">${TECHNIEKEN.map(([v, a, b]) => v ? `<button class="regel techniek" data-act="probeer-regel" data-v="${v}"><span><b>${h(a)}</b><small>${h(b)} Tik om outfits te zien.</small></span>${ic('rechts')}</button>` : `<div class="regel techniek"><span><b>${h(a)}</b><small>${h(b)}</small></span></div>`).join('')}</div></section>
    ${n ? `<section class="veld"><h3>Mijn antwoorden</h3><div class="lijst">${VRAGEN.map(([veld, , , maak, kort], i) => { const o = beantwoord(k, i) && maak().find(o => String(o.v) === String(k[veld])); return `<button class="regel techniek" data-act="sq-een" data-v="${i}">${o && o.hex ? `<i class="stip2" style="background:${o.hex}"></i>` : ''}<span><b>${kort}</b><small>${o ? h(o.naam) : 'Nog niet ingevuld'}</small></span>${ic('pen')}</button>`; }).join('')}</div><button class="knop" data-act="sq-start">Quiz opnieuw doen</button><button class="knop rood" data-act="sq-wis">Antwoorden wissen</button></section>` : ''}
    <p class="mut klein">Dit is een hulpmiddel, geen vaste regel. Draag vooral waar je je goed in voelt. Je antwoorden blijven op je toestel en in je back-up.</p>`);
  blad.scrollTop = y;
}
/* Foto: tik op wang, haar en oog. Bij het oog eerst dichterbij, want dat is klein. */
const STAP = [['huid', 'Tik op je wang', 'Kies een plek zonder schaduw of blos.'], ['haar', 'Tik op je haar', 'Kies een plek zonder glans.'], ['ogen', 'Tik op je oog', 'Daarna zie je het van dichtbij.']];
export async function kleurFoto(bestand) { K.foto = await openFoto(bestand); K.stap = 0; K.uitsnede = null; K.gemeten = {}; toonFoto(); }
function toonFoto() {
  const [, titel, uitleg] = STAP[K.stap], u = K.uitsnede, f = K.foto;
  open(u ? 'Tik op de kleur van je oog' : titel, `<p class="mut">Stap ${K.stap + 1} van ${STAP.length}. ${u ? 'Naast het zwarte midden.' : uitleg}</p><canvas id="kleurfoto" class="kleurfoto" role="img" aria-label="Je foto"></canvas>
    ${u ? '<button class="knop" data-act="kl-terug">Andere plek kiezen</button>' : ''}<button class="knop" data-act="kl-sla">Deze stap overslaan</button><p class="mut klein">Lukt tikken niet? Sla de stappen over en kies je kleuren in de quiz.</p>`, { sluit: () => { K.foto = null; } });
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
  K.foto = null; const m = K.gemeten; K.vanFoto = Object.keys(m).length > 0; if (K.vanFoto) await bewaar({ kenmerken: { ...profiel().kenmerken, ...m } });
  K.n = 0; toonVraag();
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
/* waar je op let als je dit stuk zou kopen */
function vormRaad(soort, k) { const cat = SOORTEN[soort].cat, veld = cat === 'onderstuk' ? 'taille' : ['bovenstuk', 'kleedje'].includes(cat) && !SOORTEN[soort].laag && !['hemd', 'polo', 'coltrui', 'hemdkleedje'].includes(soort) ? 'hals' : '', x = veld && besteVormen(veld, k)[0]; return x ? `<ul class="vormadvies"><li>${teken(veld, x.v, { soort })}<span><b>Let op: ${(veld === 'hals' ? HALZEN : TAILLES)[x.v][0]}</b><small>${h(x.t)}</small></span></li></ul>` : ''; }
function toonGat(soort, kleur) {
  const r = gatenNu(), x = [...r.basis, ...r.sterker].find(x => x.soort === soort); if (!x) return;
  const p = profiel(), l = items(), alle = kleurenVoor(l, soort, p, x.stijl ? x.kleur : ''), eerst = [x.kleur, ...alle.filter(k => k.kleur !== x.kleur && !k.ver && !k.liefstNiet && !k.heb).slice(0, 5).map(k => k.kleur)], rest = alle.filter(k => !eerst.includes(k.kleur)), nu = alle.find(k => k.kleur === kleur) || alle.find(k => k.kleur === x.kleur), bij = partnersVan(l, soort, nu.kleur), y = blad.open && blad.querySelector('.gatkop') ? blad.scrollTop : 0, t = KLEURTYPES[p.kleurtype], gezicht = bijGezicht({ soort, categorie: SOORTEN[soort].cat });
  const chip = k => `<button type="button" class="chip" data-act="gat-kleur" data-soort="${h(soort)}" data-v="${k}" aria-pressed="${k === nu.kleur}"><i style="background:${KLEUR[k].hex}"></i>${h(hoofd(k))}</button>`;
  const zegt = nu.heb ? 'Dit heb je al in deze kleur.' : nu.liefstNiet ? 'Deze kleur staat bij wat je liever niet draagt.' : nu.ver ? `Minder geschikt vlak bij je gezicht voor type ${t.naam}.` : nu.jouw && gezicht ? `Zit in je palet ${t.naam}.` : '';
  open(hoofd(soort), `<div class="gatkop"><span class="soortbol">${ic(soort, KLEUR[nu.kleur].hex)}</span><p><b>In ${nu.kleur}</b><br>${h(x.groep === 'basis' ? x.reden : x.stijl ? `Een typisch stuk voor ${hoofd(x.reden.split('. ')[0])}.` : 'Een basisstuk dat je nog niet hebt.')}</p></div>${zegt ? `<p class="mut">${h(zegt)}</p>` : ''}
    <fieldset class="veld"><legend>${t && gezicht ? 'Het best voor jou en je kast' : 'Het best bij je kast'}</legend><div class="chips">${eerst.map(chip).join('')}</div></fieldset>${vormRaad(soort, p.kenmerken)}
    <details${rest.some(k => k.kleur === nu.kleur) ? ' open' : ''}><summary>Andere kleuren</summary><div><div class="chips">${rest.map(k => chip(k.kleur)).join('')}</div></div></details>
    <h3 role="status">${bij.length ? `Past bij ${bij.length} ${bij.length === 1 ? 'stuk' : 'stukken'} uit je kast` : 'Past in deze kleur bij niets uit je kast'}</h3>${bij.length ? `<div class="gatbij">${bij.slice(0, 12).map(i => `<button data-act="open" data-id="${h(i.id)}" aria-label="${h(i.naam)}">${beeld(i)}</button>`).join('')}</div>${bij.length > 12 ? `<p class="mut klein">En nog ${bij.length - 12} andere.</p>` : ''}` : ''}
    <button class="knop" data-act="gat-niet" data-soort="${h(soort)}">Dit heb ik niet nodig</button>`);
  blad.scrollTop = y;
}
const focus = s => { const b = $(s, blad); if (b) b.focus({ preventScroll: true }); };
export const acties = {
  'sq-start': start, 'sq-vorige': () => { K.n--; toonVraag(); }, 'sq-volgende': verder, 'sq-een': d => { Object.assign(K, { n: +d.v, los: true, vanFoto: false }); toonVraag(); },
  'sq-kies': async d => { const veld = VRAGEN[K.n][0]; await bewaar({ kenmerken: { ...profiel().kenmerken, [veld]: veld === 'huid' ? +d.v : d.v } }); if (K.los) { K.toon = ''; app.toon(); } await verder(); },
  'sq-wis': async () => { const oud = profiel(); await bewaar({ kenmerken: {} }); app.toon(); toonProfiel(); toast('Antwoorden gewist', 'Ongedaan maken', veilig(async () => { await bewaar({ kenmerken: oud.kenmerken }); app.toon(); if ($('.seizoenen', blad)) toonProfiel(); })); },
  'kl-open': () => { K.toon = ''; toonProfiel(); }, 'kl-type': d => { K.toon = d.v; toonProfiel(); focus(`[data-act=kl-type][data-v=${d.v}]`); },
  'kl-kies': async d => { const oud = profiel().kleurtype; await bewaar({ kleurtype: d.v }); app.toon(); toonProfiel(); toast(`De stylist gebruikt nu palet ${KLEURTYPES[d.v].naam}`, 'Ongedaan maken', veilig(async () => { await bewaar({ kleurtype: oud }); app.toon(); if ($('.seizoenen', blad)) toonProfiel(); })); },
  'kl-weg': async () => { const oud = profiel().kleurtype; await bewaar({ kleurtype: '' }); K.toon = oud; app.toon(); toonProfiel(); toast('De stylist gebruikt geen palet meer', 'Ongedaan maken', veilig(async () => { await bewaar({ kleurtype: oud }); app.toon(); if ($('.seizoenen', blad)) toonProfiel(); })); },
  'kl-sla': volgende, 'kl-terug': () => { K.uitsnede = null; toonFoto(); },
  gat: d => toonGat(d.soort, d.v), 'gat-kleur': d => { toonGat(d.soort, d.v); focus(`[data-act=gat-kleur][data-v=${d.v}]`); },
  'gat-niet': async d => { const r = gatenNu(), x = [...r.basis, ...r.sterker].find(x => x.soort === d.soort), oud = profiel().nietNodig; await bewaar({ nietNodig: [...new Set([...oud, ...x.sleutels])] }); blad.close(); app.toon(); toast('Begrepen, dat toon ik niet meer', 'Ongedaan maken', veilig(async () => { await bewaar({ nietNodig: oud }); app.toon(); })); },
  'gat-terug': async () => { const oud = profiel().nietNodig; await bewaar({ nietNodig: [] }); app.toon(); toast('Alle tips staan er weer', 'Ongedaan maken', veilig(async () => { await bewaar({ nietNodig: oud }); app.toon(); })); },
};
