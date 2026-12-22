/* Bewaakt de Web Interface Guidelines die je uit de code kan aflezen. Zie CLAUDE.md. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const map = new URL('../', import.meta.url), lees = f => readFileSync(new URL(f, map), 'utf8');
const js = readdirSync(map).filter(f => f.endsWith('.js')).map(f => [f, lees(f)]), css = lees('style.css'), html = lees('index.html');
const zoek = re => js.flatMap(([f, s]) => [...s.matchAll(re)].map(m => [f, m[0], s.slice(Math.max(0, m.index - 160), m.index)]));
test('invoervelden: naam, autocomplete en een label', () => {
  const l = zoek(/<(?:input|textarea|select)\b[^>]*>?/g).filter(([, t]) => !/type="(file|range)"/.test(t)); assert.ok(l.length > 10);
  for (const [f, t, voor] of l) { assert.match(t, /\bname="/, `${f}: ${t}`); assert.match(t, /autocomplete="/, `${f}: ${t}`); assert.ok(/aria-label=/.test(t) || /<label/.test(voor), `${f}: geen label bij ${t}`); }
});
test('voorbeeldtekst eindigt op …', () => { for (const [f, t] of zoek(/placeholder="[^"]*"/g)) assert.match(t, /…('\)\})?"$/, `${f}: ${t}`); });
test('knoppen met enkel een icoon hebben een naam', () => { const l = zoek(/<button\b[^<]*>\$\{ic\([^)]*\)\}<\/button>/g); assert.ok(l.length > 10); for (const [f, t] of l) assert.match(t, /aria-label=/, `${f}: ${t}`); });
test('beweging, focus en zoomen', () => {
  assert.doesNotMatch(css, /transition:\s*all/); assert.match(css, /prefers-reduced-motion:reduce/); assert.match(css, /:focus-visible\{outline:3px/); assert.match(css, /@media\(hover:hover\)/);
  assert.doesNotMatch(css, /transition:[^;}]*\b(width|height|top|left|margin|padding)\b/); assert.doesNotMatch(html, /user-scalable|maximum-scale/); assert.match(html, /class="naarinhoud"/);
});
test('kleur van de browserbalk is de achtergrond', () => { const [, a, b] = css.match(/--bg:light-dark\((#\w+),(#\w+)\)/); assert.ok(html.includes(a) && html.includes(b) && lees('manifest.webmanifest').includes(a)); });
test('elk bestand zit in de offline voorraad', () => { const sw = lees('sw.js'); for (const [f] of js) if (f !== 'sw.js') assert.ok(sw.includes(`'${f}'`), f); });
test('beweging volgens Emil Kowalski', () => {
  assert.doesNotMatch(css, /scale\(0\)/, 'niets groeit uit het niets'); assert.doesNotMatch(css, /(?:transition|animation):[^;}]*\bease-in[ ,;}]/, 'geen trage start');
  assert.doesNotMatch(css, /transition:[^;}]*var\(--veer\)/, 'geen stuiter op gewone knoppen'); assert.match(css, /button:active\{transform:scale\(\.97\)\}/);
  /* enkel wat bezig is, mag blijven draaien */
  for (const [, n] of css.matchAll(/animation:([\w-]+)[^;}]*infinite/g)) assert.ok(['draai', 'scan'].includes(n), n);
  /* vensters en meldingen zijn overgangen, zodat je ze halverwege kan omkeren */
  for (const s of ['.blad[open]', '.vraag[open]', '#toast.aan']) assert.ok(css.includes(`@starting-style{${s}`), s);
  for (const [r] of css.matchAll(/^\.(?:blad|vraag)[^\n]*/gm)) assert.doesNotMatch(r, /animation:(?!none)/);
  /* gewone overgangen blijven onder 300 ms; vensters en meldingen mogen langer */
  for (const [r, d] of css.matchAll(/[^{}\n]*\{[^{}]*transition:[^;}]*?(\.\d+)s[^}]*\}/g)) if (!/blad|toast/.test(r)) assert.ok(+d <= .3, r.slice(0, 120));
});
test('vaste lettertrap', () => {
  const trap = ['.75', '.875', '1', '1.125', '1.375', '1.625', '2', '2.5', '3.25', '5'];
  for (const [r] of css.matchAll(/font(?:-size)?:[^;}]*/g)) if (!r.includes('clamp(')) for (const [, m] of r.matchAll(/(\d*\.?\d+)rem/g)) assert.ok(trap.includes(m), r);
});

test('ruimte komt uit een vaste trap', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8'), trap = new Set([0, 1, 2, 3, 4, 6, 8, 12, 16, 20, 24, 32, 48, 72]), mis = [];
  for (const [, eigenschap, waarde] of css.matchAll(/[;{\s](gap|padding[a-z-]*|margin[a-z-]*):([^;}]*)/g)) {
    if (/calc|env|max\(/.test(waarde)) continue;
    for (const [, n] of waarde.matchAll(/(?<![\d.])([\d.]+)px/g)) if (!trap.has(+n)) mis.push(`${eigenschap}:${waarde}`);
  }
  assert.deepEqual(mis, []);
});

test('een knop zegt los gelezen wat ze doet, en een outfit heet outfit', () => {
  const vaag = zoek(/>(Weg|Andere|Nieuw|Nieuwe|Opnieuw|Kies|Bekijk|Bewaar|Toevoegen|OK)<\/button>/g).concat(zoek(/\}(Andere|Nieuw)<\/button>/g));
  assert.deepEqual(vaag.map(([f, t]) => `${f}: ${t}`), []);
  assert.deepEqual(zoek(/(Look verwijder|Als look|Bewaar look|Mijn looks?\b|Deze look|eerste look\b)/g).map(([f, t]) => `${f}: ${t}`), []);
});
