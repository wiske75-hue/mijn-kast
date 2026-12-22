/* Profiel met tellers, looks, outfitselfies, lookbooks en "Jouw jaar in kleren" */
import { S, put, del } from './store.js';
import { openFoto, maakInspo } from './foto.js';
import { jaren, jaarOverzicht, voortgang } from './jaar.js';
import { $, h, hoofd, ic, nieuwId, items, beeld, fotoUrl, toast, veilig, open, dicht, blad, app, vandaag, dagNr, datum, chipje } from './hulp.js';
import { lookKaart } from './looks.js';
import { tafereel, rustig } from './plezier.js';
import { boekKnop } from './stickerboek.js';
import { pop, mij } from './minijij.js';

const lijst = k => Object.values(S[k]), nieuwste = l => l.sort((a, b) => b.id.localeCompare(a.id)), meerv = (n, e, m) => `${n} ${n === 1 ? e : m}`;
const looksVan = b => b.lookIds.map(id => S.looks[id]).filter(Boolean), kern = i => ['bovenstuk', 'onderstuk', 'kleedje'].includes(i.categorie);
const stand = () => voortgang({ items: items(), looks: lijst('looks'), selfies: lijst('selfies'), boeken: lijst('boeken'), dagen: S.dagen, settings: S.settings });
const pct = x => `${Math.round(x * 100)}%`;
/* wat draagt Mini-Jij op je profiel: je outfit van vandaag, anders je recentste look */
function nuAan() {
  const o = ((S.dagen[vandaag()] || {}).outfits || []).find(o => o.itemIds.length > 1), l = nieuwste(lijst('looks'))[0];
  return (o ? o.itemIds : l ? l.stukken.map(s => s.itemId) : []).filter(id => S.items[id]);
}
const balkje = v => `<span class="voortgang" role="progressbar" aria-label="Je profiel" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v.deel * 100)}"><i style="width:${v.deel * 100}%"></i></span>`;

/* ---------- Kop van de Kast ---------- */
const B = { id: null };
export function profielKop(deel, n, oud) {
  const v = stand(), naam = mij().naam, t = (k, x, e, m) => `<button data-act="deel" data-v="${k}" aria-pressed="${deel === k}"><b>${x}</b><small>${x === 1 ? e : m}</small></button>`;
  return `<header class="kastkop"><button class="pkop" data-act="profiel" aria-label="${naam ? h(naam) + ', m' : 'M'}ijn profiel, ${pct(v.deel)} klaar"><span class="kopje" style="--p:${v.deel}"><span>${pop(nuAan(), {})}</span></span><h1>${naam ? `Kast van ${h(naam)}` : 'Mijn kast'}</h1></button><button class="rond" data-act="deel" data-v="${deel === 'inzichten' ? 'kleren' : 'inzichten'}" aria-pressed="${deel === 'inzichten'}" aria-label="Kast-Inzichten">${ic('staaf')}</button><button class="rond" data-act="instellingen" aria-label="Instellingen en back-up">${ic('tandwiel')}${oud ? '<span class="stip" title="Tijd voor een back-up">!</span>' : ''}</button></header>
    <div class="tellers">${t('kleren', n, 'stuk', 'stuks')}${t('looks', lijst('looks').length, 'outfit', 'outfits')}${t('selfies', lijst('selfies').length, 'selfie', 'selfies')}${t('boeken', lijst('boeken').length, 'lookbook', 'lookbooks')}</div>`;
}
export function toonProfiel() {
  const v = stand(), naam = mij().naam;
  open(naam || 'Mijn profiel', `<div class="paskamer los">${pop(nuAan(), {})}</div><section class="veld"><h3>${v.volgende ? `Je profiel is ${pct(v.deel)} klaar` : 'Je profiel is helemaal klaar!'}</h3>${balkje(v)}
    <div class="lijst stappen">${v.stappen.map(s => s.klaar ? `<div class="regel klaar"><i>${ic('vink')}</i><span>${h(s.tekst)}</span></div>` : `<button class="regel" data-act="${s.act}"><i></i><span><b>${h(s.tekst)}</b></span>${ic('rechts')}</button>`).join('')}</div></section>
    <button class="knop hoofd" data-act="jaar">${ic('ster')}Jouw jaar in kleren</button>${boekKnop()}<div class="rij"><button class="knop" data-act="mini-jij">Mini-Jij</button><button class="knop" data-act="stijl">Mijn stijl</button></div>`);
}

/* ---------- Looks, selfies en lookbooks (delen van de Kast) ---------- */
const leeg = (i, t, u, knop) => `<section class="leeg">${tafereel(i)}<h2>${t}</h2><p class="mut">${u}</p>${knop}</section>`;
const selfieKaart = s => `<button class="polaroid zelf" data-act="selfie-open" data-id="${h(s.id)}" aria-label="Selfie van ${h(datum(s.dag))}"><span class="beeld" data-foto="${h(s.fotoId)}">${ic('camera')}</span><small>${h(new Intl.DateTimeFormat('nl-BE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(dagNr(s.dag) * 864e5))}</small></button>`;
export const selfiesVan = dag => lijst('selfies').filter(s => s.dag === dag).sort((a, b) => a.id.localeCompare(b.id));
export const selfieStrook = dag => { const l = selfiesVan(dag); return dag > vandaag() ? '' : `<div class="selfies">${l.map(selfieKaart).join('')}<button class="${l.length ? 'polaroid bij' : 'knop breed'}" data-act="selfie" data-dag="${dag}">${ic('camera')}${l.length ? '<small>Nog één</small>' : 'Outfitselfie toevoegen'}</button></div>`; };
function boekKaart(b) {
  const l = looksVan(b);
  return `<button class="boek v-${h(b.kleur)}" data-act="boek" data-id="${h(b.id)}"><span class="boekvlak">${l.length ? l.slice(0, 4).map(k => `<span class="vlak v-${h(k.achtergrond)}">${mini(k)}</span>`).join('') : ic('boek')}</span><b>${h(b.naam)}</b><small>${meerv(l.length, 'outfit', 'outfits')}</small></button>`;
}
const mini = l => `<span class="minilook">${l.stukken.map(s => S.items[s.itemId]).filter(i => i && kern(i)).slice(0, 2).map(i => beeld(i)).join('')}</span>`;
export function deelHtml(deel) {
  if (deel === 'looks') {
    const l = nieuwste(lijst('looks'));
    return l.length ? `<div class="kop2 deelkop"><h2>Mijn outfits</h2><button class="knop klein" data-act="naar-slot">Outfit maken</button></div><div class="rooster">${l.map(lookKaart).join('')}</div>` : leeg('rek', 'Nog geen outfits', 'Tik op een hartje bij een voorstel, of stel er zelf één samen in de slotmachine.', '<button class="knop hoofd" data-act="naar-slot">Naar de slotmachine</button>');
  }
  if (deel === 'selfies') {
    const l = lijst('selfies').sort((a, b) => b.dag.localeCompare(a.dag) || b.id.localeCompare(a.id)), m = new Map(); l.forEach(s => { const k = s.dag.slice(0, 7); m.set(k, [...(m.get(k) || []), s]); });
    return l.length ? `<div class="kop2 deelkop"><h2>Outfitselfies</h2><button class="knop klein" data-act="selfie">Selfie toevoegen</button></div>${[...m].map(([k, r]) => `<section class="maand"><h3>${h(hoofd(new Intl.DateTimeFormat('nl-BE', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dagNr(k + '-01') * 864e5)))}</h3><div class="inspolijst">${r.map(selfieKaart).join('')}</div></section>`).join('')}` : leeg('lijst', 'Nog geen selfies', 'Neem elke dag een foto van je outfit. Zo zie je later wat je echt graag droeg. Je selfies blijven op je toestel.', `<button class="knop hoofd" data-act="selfie">${ic('camera')}Selfie toevoegen</button>`);
  }
  const b = B.id && S.boeken[B.id];
  if (b) { const l = looksVan(b);
    return `<div class="deelkop"><button class="mini terug" data-act="boek">${ic('links')}Alle lookbooks</button><div class="kop2"><h2>${h(b.naam)}</h2><button class="rond" data-act="boek-pas" data-id="${h(b.id)}" aria-label="Lookbook aanpassen">${ic('pen')}</button></div></div>${l.length ? `<div class="rooster">${l.map(lookKaart).join('')}</div>` : `<section class="leeg"><h2>Nog leeg</h2><p class="mut">Kies welke outfits in dit lookbook horen.</p></section>`}<button class="knop breed deelknop" data-act="boek-kies" data-id="${h(b.id)}">${ic('plus')}Outfits kiezen</button>`; }
  const l = nieuwste(lijst('boeken'));
  return l.length ? `<div class="kop2 deelkop"><h2>Mijn lookbooks</h2><button class="knop klein" data-act="boek-nieuw">Lookbook maken</button></div><div class="rooster">${l.map(boekKaart).join('')}</div>` : leeg('lijst', 'Nog geen lookbooks', 'Bundel je outfits per thema, bijvoorbeeld werk, vakantie of feestjes.', '<button class="knop hoofd" data-act="boek-nieuw">Lookbook maken</button>');
}

/* ---------- Selfies ---------- */
let sDag = '';
function selfieVraag(dag) {
  sDag = dag || vandaag();
  open('Outfitselfie', `<label class="veld"><span>Van welke dag?</span><input id="selfiedag" name="selfiedag" autocomplete="off" type="date" max="${vandaag()}" value="${sDag}"></label><button class="knop hoofd" data-act="selfie-foto" data-camera="1">${ic('camera')}Selfie nemen</button><button class="knop" data-act="selfie-foto">${ic('beeld')}Foto kiezen</button><p class="mut klein">De foto wordt verkleind en blijft op je toestel. Ze zit wel in je back-up.</p>`);
  $('#selfiedag').onchange = e => { const v = e.target.value; if (v && v <= vandaag()) sDag = v; else e.target.value = sDag; };
}
let bezig = false;
export async function nieuweSelfie(bestand) {
  if (bezig) return; bezig = true; const dag = sDag || vandaag(); toast('Selfie bewaren…', null, null, 15000);
  try {
    const c = await openFoto(bestand), f = await maakInspo('self-' + nieuwId(), c), l = (S.dagen[dag] || {}).outfits || [], o = l.filter(o => o.gedragen).at(-1) || l.at(-1);
    const id = nieuwId(); await put('selfies', id, { id, dag, fotoId: f.id, itemIds: o ? [...o.itemIds] : [], gemaakt: vandaag() }, f);
  } finally { bezig = false; }
  if (blad.open) await dicht(true); app.toon(); toast(dag === vandaag() ? 'Mooi! Je selfie is bewaard' : `Selfie bewaard bij ${datum(dag)}`);
}
function toonSelfie(id) {
  const s = S.selfies[id]; if (!s) return; const ids = s.itemIds.filter(x => S.items[x]), x = h(ids.join()), dagOutfit = ((S.dagen[s.dag] || {}).outfits || []).filter(o => o.itemIds.length > 1).at(-1);
  open(datum(s.dag), `<div class="selfiegroot"><img id="selfiebeeld" alt="Je outfit op ${h(datum(s.dag))}"></div>
    ${ids.length ? `<div class="stickers">${ids.map(i => `<button data-act="open" data-id="${h(i)}" aria-label="${h(S.items[i].naam)}">${beeld(S.items[i])}</button>`).join('')}</div><div class="rij"><button class="knop hoofd" data-act="draag-outfit" data-ids="${x}">Vandaag opnieuw dragen</button><button class="knop" data-act="naar-studio" data-ids="${x}">In de studio</button></div>` : dagOutfit ? `<button class="knop hoofd" data-act="selfie-koppel" data-id="${h(id)}">Koppel aan de outfit van die dag</button>` : '<p class="mut klein">Er is geen outfit genoteerd voor deze dag.</p>'}
    <button class="knop rood" data-act="selfie-weg" data-id="${h(id)}">Selfie verwijderen</button>`);
  fotoUrl(s.fotoId, 'groot').then(r => { const i = $('#selfiebeeld'); if (i && r) i.src = r.url; });
}

/* ---------- Lookbooks ---------- */
const KLEUREN = ['lila', 'pist', 'boter', 'perzik', 'roze', 'lucht'];
function boekForm(b, metLook) {
  const nieuw = !b; let kleur = b ? b.kleur : KLEUREN[lijst('boeken').length % 6];
  open(nieuw ? 'Nieuw lookbook' : 'Lookbook aanpassen', `<label class="veld"><span>Naam</span><input id="boeknaam" name="boeknaam" maxlength="40" autocomplete="off" placeholder="Bv. Werk…" value="${h(b ? b.naam : '')}" aria-describedby="boekfout"><span id="boekfout" class="fout" role="alert"></span></label>
    ${nieuw ? `<div class="chips">${['Werk', 'Weekend', 'Feestjes', 'Zomer', 'Vakantie', 'Favorieten'].map(n => `<button class="chip" data-boeknaam="${n}">${n}</button>`).join('')}</div>` : ''}
    <fieldset class="veld"><legend>Kleur</legend><div class="chips">${KLEUREN.map((k, n) => `<button class="staal v-${k}" data-boekkleur="${k}" aria-label="Kleur ${n + 1} van 6" aria-pressed="${k === kleur}"></button>`).join('')}</div></fieldset>
    <button class="knop hoofd" id="boekok">${nieuw ? 'Maken' : 'Bewaren'}</button>${nieuw ? '' : `<button class="knop rood" data-act="boek-weg" data-id="${h(b.id)}">Lookbook verwijderen</button><p class="mut klein">Je outfits zelf blijven bewaard.</p>`}`);
  blad.querySelectorAll('[data-boeknaam]').forEach(x => { x.onclick = () => { $('#boeknaam').value = x.dataset.boeknaam; }; });
  blad.querySelectorAll('[data-boekkleur]').forEach(x => { x.onclick = () => { kleur = x.dataset.boekkleur; blad.querySelectorAll('[data-boekkleur]').forEach(y => y.setAttribute('aria-pressed', y === x)); }; });
  const ok = $('#boekok');
  ok.onclick = veilig(async () => {
    const naam = $('#boeknaam').value.trim(); if (!naam) { $('#boekfout').textContent = 'Geef je lookbook een naam, bijvoorbeeld Werk.'; $('#boeknaam').setAttribute('aria-invalid', true); $('#boeknaam').focus(); return; } if (ok.disabled) return; ok.disabled = true;
    const n = nieuw ? { id: nieuwId(), lookIds: metLook ? [metLook] : [], gemaakt: vandaag() } : S.boeken[b.id]; await put('boeken', n.id, { ...n, naam, kleur });
    if (metLook) { await dicht(true); app.toon(); return toast(`Toegevoegd aan “${naam}”`); }
    B.id = n.id; app.naarDeel('boeken');
    /* meteen verder in hetzelfde venster: sluiten en heropenen zou het nieuwe venster leegmaken */
    if (nieuw && lijst('looks').length) boekKies(n.id); else await dicht(true);
  });
  $('#boeknaam').onkeydown = e => { if (e.key === 'Enter') ok.click(); };
}
function boekKies(id) {
  const b = S.boeken[id]; if (!b) return; const l = nieuwste(lijst('looks'));
  open(`Outfits voor “${b.naam}”`, l.length ? `<div class="rooster kieslooks">${l.map(k => lookKaart(k).replace('data-act="look"', `data-act="boek-wissel" data-boek="${h(id)}" aria-pressed="${b.lookIds.includes(k.id)}"`)).join('')}</div><div class="onder"><button class="knop hoofd breed" data-act="dicht">Klaar</button></div>` : '<p class="mut">Je hebt nog geen bewaarde outfits. Tik ergens op een hartje, dan komen ze hier te staan.</p><button class="knop hoofd" data-act="naar-slot">Naar de slotmachine</button>');
}
export const boekChips = lookId => `<fieldset class="veld"><legend>In lookbook</legend><div class="chips">${nieuwste(lijst('boeken')).map(b => chipje('boek-chip', lookId, b.id, b.naam, b.lookIds.includes(lookId))).join('')}<button class="chip" data-act="boek-nieuw" data-look="${h(lookId)}">${ic('plus')}Nieuw lookbook</button></div></fieldset>`;
/* snelle tikken netjes na elkaar */
let rij = Promise.resolve();
const wissel = (boek, look) => { const p = rij.then(async () => { const b = S.boeken[boek]; if (!b) return false; const aan = !b.lookIds.includes(look); await put('boeken', boek, { ...b, lookIds: aan ? [...b.lookIds, look] : b.lookIds.filter(x => x !== look) }); return aan; }); rij = p.catch(() => {}); return p; };

/* ---------- Jouw jaar in kleren ---------- */
const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
export function toonJaar(jaar) {
  const nu = vandaag(), l = jaren(S.dagen, lijst('selfies'), nu), j = l.includes(+jaar) ? +jaar : l[0], o = jaarOverzicht(j, { items: items(), dagen: S.dagen, looks: lijst('looks'), selfies: lijst('selfies') }, nu), naam = mij().naam;
  const zelf = lijst('selfies').filter(s => s.dag.startsWith(j + '-')).sort((a, b) => b.dag.localeCompare(a.dag)).slice(0, 4), bol = (k, n) => `<span class="${k.hex ? '' : 'bont'}" style="background:${k.hex};--g:${Math.round(76 + 84 * k.deel)}px;animation-delay:${n * 90}ms"><b>${pct(k.deel)}</b></span>`;
  const p = [
    ['roze', `<h3>${naam ? `${h(naam)}, dit` : 'Dit'} was jouw jaar in kleren</h3><p class="jaartal">${j}</p>${pop(o.pop, {}, 'dans')}`],
    ['lila', o.dagen ? `<p>Je noteerde je outfit op</p><p class="groot">${meerv(o.dagen, 'dag', 'dagen')}</p><p>en droeg <b>${o.gedragen} van je ${o.stukken}</b> stukken, dat is ${pct(o.deel)} van je kast.</p><div class="ring" style="--p:${o.deel}"><b>${pct(o.deel)}</b></div>${o.reeks > 2 ? `<p>Je langste reeks: <b>${o.reeks} dagen na elkaar</b>.</p>` : ''}` : `<p>In je kast hangen</p><p class="groot">${meerv(o.stukken, 'stuk', 'stuks')}</p><p>Voor ${j} noteerde je nog geen outfits. Tik elke dag bij je outfit op <b>Dit wordt het</b>, dan vult dit overzicht zich vanzelf.</p>`],
    o.top.length && o.top[0].n > 1 && ['boter', `<h3>Jouw meest gedragen</h3><div class="podiumtop">${o.top.map((t, n) => `<div class="p${n + 1}">${beeld(S.items[t.id])}<b>${n + 1}. ${h(S.items[t.id].naam)}</b><small>${t.n}×</small></div>`).join('')}</div>`],
    o.kleuren.length && ['pist', `<h3>${o.top.length ? 'Jij droeg vooral' : 'In je kast hangt vooral'}</h3><p class="groot">${h(o.kleuren[0].naam)}</p><div class="jaarbollen">${o.kleuren.map(bol).join('')}</div><p>${h(o.kleuren.slice(1).map(k => k.naam).join(' en ') || 'Eén kleur, helemaal jij')}${o.kleuren.length > 1 ? (o.kleuren.length === 2 ? ' staat' : ' staan') + ' op de volgende plaats.' : '.'}</p>`],
    o.favoriet && ['perzik', `<h3>Jouw uniform</h3><p>Deze combinatie droeg je <b>${o.favoriet.n} keer</b>.</p><div class="stickers">${o.favoriet.ids.map(id => beeld(S.items[id])).join('')}</div>`],
    zelf.length && ['lucht', `<h3>${meerv(o.selfies, 'selfie', 'selfies')} om te onthouden</h3><div class="selfiemuur">${zelf.map(s => `<span class="polaroid"><span class="beeld" data-foto="${h(s.fotoId)}">${ic('camera')}</span></span>`).join('')}</div>`],
    ['roze', `<h3>${j} in het kort</h3><div class="kort"><div><b>${o.dagen}</b><small>${o.dagen === 1 ? 'dag' : 'dagen'} genoteerd</small></div><div><b>${o.looks}</b><small>${o.looks === 1 ? 'outfit' : 'outfits'} bewaard</small></div><div><b>${o.selfies}</b><small>${o.selfies === 1 ? 'selfie' : 'selfies'}</small></div><div><b>${o.nieuw}</b><small>${o.nieuw === 1 ? 'nieuw stuk' : 'nieuwe stukken'}</small></div></div>${o.drukste != null && o.dagen >= 10 ? `<p>Je noteerde het meest in <b>${MAAND[o.drukste]}</b>.</p>` : ''}${o.dagen && o.stukken - o.gedragen > 0 ? `<p>${o.stukken - o.gedragen === 1 ? 'Eén stuk wacht' : `${o.stukken - o.gedragen} stukken wachten`} nog op hun moment. Dat wordt iets voor ${+nu.slice(0, 4) === j ? 'de komende tijd' : 'dit jaar'}!</p>` : ''}<p class="klein">Enkel wat je in deze app noteerde, telt mee.</p>`],
  ].filter(Boolean);
  open('Jouw jaar in kleren', `${l.length > 1 ? `<div class="chips">${l.map(x => `<button class="chip" data-act="jaar" data-v="${x}" aria-pressed="${x === j}">${x}</button>`).join('')}</div>` : ''}<div class="verhaal" tabindex="0" role="group" aria-label="Jaaroverzicht, swipe voor de volgende kaart">${p.map(([k, t], n) => `<section class="blaadje v-${k}" aria-label="Kaart ${n + 1} van ${p.length}">${t}</section>`).join('')}</div><div class="bolletjes"><button class="rond" data-act="jaar-blad" data-n="-1" aria-label="Vorige kaart">${ic('links')}</button><span aria-hidden="true">${p.map((_, n) => `<i${n ? '' : ' class="aan"'}></i>`).join('')}</span><button class="rond" data-act="jaar-blad" data-n="1" aria-label="Volgende kaart">${ic('rechts')}</button></div>`);
  const v = $('.verhaal', blad); v.onscroll = () => { const n = Math.round(v.scrollLeft / v.clientWidth); blad.querySelectorAll('.bolletjes i').forEach((i, x) => i.classList.toggle('aan', x === n)); };
}
export const jaarBalk = () => `<button class="jaarbalk" data-act="jaar"><span>${ic('ster')}</span><span><b>Jouw jaar in kleren</b><small>Je ${vandaag().slice(0, 4)} in een paar kaarten</small></span>${ic('rechts')}</button>`;

export const acties = {
  profiel: toonProfiel, selfie: d => selfieVraag(d.dag), 'selfie-open': d => toonSelfie(d.id),
  'selfie-koppel': async d => { const s = S.selfies[d.id], o = S.dagen[s.dag].outfits.filter(o => o.itemIds.length > 1).at(-1); await put('selfies', d.id, { ...s, itemIds: [...o.itemIds] }); app.toon(); toonSelfie(d.id); },
  'selfie-weg': async d => { const s = S.selfies[d.id]; await del('selfies', d.id); await dicht(true); app.toon(); toast('Selfie verwijderd', 'Ongedaan maken', veilig(async () => { await put('selfies', d.id, s); app.toon(); })); },
  boek: d => { B.id = d.id || null; app.toon(); scrollTo(0, 0); }, 'boek-nieuw': d => boekForm(null, d.look), 'boek-pas': d => boekForm(S.boeken[d.id]), 'boek-kies': d => boekKies(d.id),
  'boek-wissel': async (d, b) => { b.setAttribute('aria-pressed', await wissel(d.boek, d.id)); app.toon(); },
  'boek-chip': async (d, b) => { const aan = await wissel(d.v, d.g); b.setAttribute('aria-pressed', aan); app.toon(); },
  'boek-weg': async d => { const b = S.boeken[d.id]; await del('boeken', d.id); B.id = null; await dicht(true); app.toon(); toast(`“${b.naam}” verwijderd`, 'Ongedaan maken', veilig(async () => { await put('boeken', b.id, b); app.toon(); })); },
  jaar: d => toonJaar(d.v), 'jaar-blad': d => { const v = $('.verhaal', blad); v.scrollBy({ left: +d.n * v.clientWidth, behavior: rustig() ? 'auto' : 'smooth' }); },
};
