# Mijn Kast & Outfits: afspraken

Gewone HTML, CSS en JavaScript, zonder build. Schermteksten en commits in natuurlijk Belgisch Nederlands.

## Richtlijnen voor de schermen

Volg de Web Interface Guidelines van Vercel (MIT): https://github.com/vercel-labs/web-interface-guidelines
Lees bij werk aan een scherm de regels in `command.md` daar. `node --test tests/*.mjs` kijkt een deel automatisch na.

Zo zit het hier in elkaar:
- **Adres:** `app.adres()` houdt het adres gelijk met tab en onderdeel (`#kast/looks`, `#outfits/inspo`, `#inpakken/reis-…`). Komt er een onderdeel bij, vul dan `plek()` en `leesAdres()` in `app.js` aan.
- **Fouten:** bij het veld zelf, met `aria-invalid`, en het veld krijgt de focus. Zeg ook hoe het wel moet.
- **Verwijderen:** meteen doen, met "Ongedaan maken" in de melding.
- **Beweging:** `rustig()` uit `plezier.js` volgt het toestel én de knop in Instellingen.
- **Hoeken:** `--in` van de kaart waar iets in zit. **Kleuren:** OKLCH-tint 5 (rood), 50 (nude) of 132 (pistache).
- **Gegevens van buiten vertrouwen we nooit:** back-up en opslag gaan door `schoon()` in `vorm.js`. Nieuw veld? Zet het daar bij. Beschadigde stukken slaan we over, we wissen ze niet, ook hun foto niet. Opgeslagen waarden gaan altijd door `h()`, ook getallen.
- **Uitgave:** verhoog `VERSIE` in `sw.js` en zet nieuwe bestanden in `BESTANDEN`.

## Wat we van sterke ontwerpen overnemen

- **De beslissing op het eerste scherm** (Material 3 Expressive: opvallende hoofdacties worden sneller gezien). Op Vandaag staan outfit, stukken en "Dit wordt het" boven de menubalk vanaf 360 × 740. Komt er iets bij, meet dat opnieuw.
- **Niet alles even luid** (Linear). Eén gevulde hoofdknop per scherm. Wat samenhoort zit in één kaart (`.groep`), niet in losse kaarten met elk een schaduw.
- **Actieve filters zichtbaar** (Baymard). Elk filter staat boven de kast en is met één tik weg; een getal alleen volstaat niet.
- **Lege schermen** zeggen wat er is, waarom, en geven de volgende stap (Nielsen Norman Group).
- **Vaste lettertrap:** .75, .875, 1, 1.125, 1.375, 1.625, 2, 2.5, 3.25 en 5rem. Geen tussenmaten.
- **Vlug:** een tik toont binnen 200 ms iets (Core Web Vitals, INP).

## Ontwerpwetten die hier tellen

Bron: Laws of UX (https://lawsofux.com). Enkel wat een keuze in deze app stuurt:
- **Herkennen, niet onthouden:** toon wat iemand al gebruikte (merken, soorten in "Vaak in jouw kast").
- **Het einde in zicht:** toon echte vooruitgang en zeg het als iets bijna klaar is (paklijst, stickerboek). Verzin nooit vooruitgang en laat niemand iets verliezen door een dag over te slaan.
- **Eén ding valt op:** één gevulde hoofdknop per beslissing.
- **De app draagt het moeilijke:** vul in wat we al weten (kleur, naam, seizoen) en laat het aanpassen.
- **Samen in een vak hoort samen.** Wat er hetzelfde uitziet, werkt hetzelfde.
- **Een goed einde:** sluit een reis, challenge of outfit af met een warm woord.

## Gebruiksregels (UI UX Pro Max)

Bron: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (MIT), profiel "Wardrobe & Outfit Planner": neutrale basis, de kleren geven de kleur, één accent, geen overdaad. Hieruit gelden hier:
- **Fouten** verdwijnen zodra ze verbeterd zijn (`veldGoed()`), en meldingen over een fout blijven staan tot je ze sluit.
- **Een bewaarknop is nooit vooraf uitgeschakeld.** Tikken zegt wat er ontbreekt en springt erheen.
- **Vergeef schrijfwijzen:** "€ 49,95", "49.95", "49,95 euro" en "49,-" zijn allemaal goed.
- **Onthoud de plaats** op elk scherm (`plekOp`). Tikken op de huidige tab gaat naar boven.
- **Grote letters:** alles blijft leesbaar bij 200 %. Dus geen vaste hoogte rond tekst, en namen krijgen twee regels.
- **Contrast** minstens 4,5 op 1 in licht en donker, en 8 px tussen losse knoppen.

Niet overgenomen: hun kleuren en lettertypes (Kersenlak is gekozen), landingspagina's en kaarten.

## Rangorde en ruimte (Refactoring UI)

Naar de bekende principes van Adam Wathan en Steve Schoger. Het boek is betaald: niets eruit kopiëren.
- **Eén hoofdknop per scherm**, bovenaan waar je ze nodig hebt. Dan gewone knoppen, en wat je zelden doet (bewerken, archiveren, verwijderen) als rustige tekst in `.zelden`.
- **Geen etiketten waar de waarde voor zich spreekt:** "Jeans · blauw · pasvorm ruim", geen tabel met "Kleur: blauw".
- **Getallen groot, uitleg klein en gedempt.** Kleur enkel als ze iets betekent.
- **Ruimtetrap:** 0, 1, 2, 3, 4, 6, 8, 12, 16, 20, 24, 32, 48 en 72 px (een test bewaakt dit). Tussen groepen meer ruimte dan erbinnen.
- **Twee soorten diepte:** `--sch` voor kaarten, `--hoog` voor wat erboven zweeft.
- **Instellingen** zijn rijen met de huidige keuze eronder, aan/uit is een schakelaar.
- **Een leeg scherm** zegt wat je moet doen om het te vullen.

## De foto is de kaart (awesome-design-md)

Bron: https://github.com/VoltAgent/awesome-design-md (MIT), gelezen: Pinterest, Airbnb, Nike en Saint Laurent. Wat ze delen en wat hier geldt:
- **De foto is de kaart.** Geen kader, schaduw of rand rond een kledingstuk in het rooster. Een leeg hartje heeft geen schijfje, een aangetikt hartje wel.
- **Zoeken blijft staan** tijdens het scrollen (`.zoek` is sticky), met `scroll-padding` zodat niets eronder verdwijnt.
- **Kiezen hoe dicht:** gewone kaarten of enkel kleine foto's (`dichtheid`, bewaard in `settings.app.klein`). Klein houdt de naam voor schermlezers.
- **Meer zoals dit:** "Lijkt hierop" bij een stuk, met hetzelfde rekenwerk als Inspo-Match (`lijktOpStuk`).

Niet overgenomen: merkkleuren, lettertypes, hoofdletters en rechte hoeken. Dat zijn hun huisstijlen, wij hebben Kersenlak.

## De jas kiest de gebruiker

Voeg nooit zelf een jas toe aan een outfit, ook niet bij koud of nat weer: niet in voorstellen, Beste outfits, de slotmachine of de koffer. Enkel als iemand een jas aanduidt of ernaar vraagt, en dan zonder blazer eronder. Een blazer of cardigan als laagje mag wel. Weertips mogen een jas aanraden, zonder er een te kiezen.

## Beste outfits

`besteOutfits()` in `stylist.js` kiest, `beste.js` toont.
- **Liever weinig dan zwak:** geen aanvulling met stukken buiten gelegenheid of seizoen. Vind je niets, zeg dan wat ontbreekt.
- **Variatie:** dezelfde basis één keer, en geen boven- of onderstuk vaker dan drie keer.
- **Los van vandaag:** weer, was en laatst gedragen tellen niet mee. Wat in de was zit, staat erbij.
- **De lijst springt niet:** ze wordt pas herrekend als je kast, stijl of keuze verandert, niet na een hartje.

## Jouw kleuren en wat er ontbreekt

`kleuradvies.js`, `figuur.js` en `gaten.js` rekenen, `advies-scherm.js` toont. De quiz en het stijlprofiel open je op Vandaag, in Kast-Inzichten en bij Mijn stijl.
- **Over een lichaam praten we vriendelijk:** zeg wat een stuk doet ("geeft je meer taille"), nooit wat er mis is, en gebruik geen fruitnamen. Alles is over te slaan en te wissen.
- **Figuur is een duwtje** (hoogstens 1,6 punten), geen verbod. We kennen soort, pasvorm, kleur en print, en hals en taille enkel als ze aangeduid zijn of uit soort of naam blijken (`vormen.js`). Beweer niets over wat niet ingevuld is.
- **Vormen altijd tekenen:** hals, taille en pasvorm toon je met `teken()`, nooit enkel als woord.
- **Een voorstel, geen oordeel:** de ondertoon komt uit de proefjes, nooit uit de foto, want licht vervormt kleuren. Wat de foto invult, kijkt de gebruiker na.
- **De foto wordt nooit bewaard** en verlaat het toestel niet.
- **Alle kleuren blijven te kiezen.** Wat het best past staat eerst, de rest onder "Andere kleuren".
- **Een gat is bewezen:** enkel als er voor die gelegenheid en dat seizoen echt niets is. Stukken zonder seizoen of gelegenheid tellen overal mee, en dat zeggen we.

## Gewone taal (taste-skill)

Bron: https://github.com/Leonxlnx/taste-skill (MIT), enkel de delen taste-copywriting, workspace, operations en character. De rest gaat over reclamewebsites.
- **Eén ding, één woord.** Een combinatie heet overal "outfit", nooit "look" (een lookbook mag). Dragen is "Dit wordt het" op Vandaag en "Dit draag ik vandaag" elders.
- **Een knop zegt los gelezen wat ze doet:** werkwoord met een ding erbij. Dus niet "Weg", "Andere", "Nieuw" of "Opnieuw" (een test bewaakt dit).
- **Beweer niets wat we niet weten.** Zeg wat we meten, niet waarom, en niet dat iets gelukt is als we het niet kunnen zien.
- **Alles wat iets verandert kan terug,** ook "Niet mijn smaak".
- **Een telling klopt met het totaal:** "3 van 74 stuks".
- **Mini-Jij beweegt enkel als er iets gebeurt.** Geen eindeloos gewiebel, geen gloed.

## Beweging

Volg de ideeën van Emil Kowalski (MIT): https://github.com/emilkowalski/skill, vooral `emil-design-eng`, `remove-animations`, `gestures` en `interrupt-ui`.
- **Eerst de vraag of het moet bewegen.** Wat je tientallen keren per dag doet (van tab wisselen, stukken wisselen in een lijst) gebeurt meteen. Alles via het toetsenbord ook (`.toets` op `<html>`).
- **Krommen:** `--uit` voor wat verschijnt of reageert, `--lade` voor vensters van onderaan. `--veer` stuitert en is er enkel voor stickers, een zeldzaam pretmoment.
- **Duur:** indrukken 160 ms, gewone overgangen hoogstens 300 ms, het venster 420 ms open en 250 ms dicht.
- **Om te keren:** vensters en meldingen zijn CSS-overgangen met `@starting-style`, nooit keyframes. De toestand verandert bij de tik, niet als de animatie klaar is.
- **Vegen:** `veegWeg()` in `hulp.js`. Onder de vinger 1 op 1, daarna beslist afstand of snelheid. Sluiten gaat in de richting waarlangs iets binnenkwam.
- **Rust:** Mini-Jij en het weer bewegen enkele keren en staan dan stil. Enkel wat bezig is (laadcirkel, foto lezen) draait door.
- **Minder beweging:** niets schuift, een korte vervaging blijft.

Bewust anders dan de richtlijnen:
- Mini-Jij mag speels blijven bij zeldzame momenten: een outfit kiezen, een sticker verdienen of haar aantikken.
- Geen Title Case in titels en knoppen, en kleine getallen in een zin voluit: zo hoort het in het Nederlands.
- De stylist spreekt in de ik-vorm. Dat is haar stem.
- Filters en zoektekst staan niet in het adres: ze gelden enkel voor even.
- Geen `translate="no"`, preconnect of video: één taal, geen andere servers voor beelden, geen video.

## Laden, fouten en lege schermen
- Duurt iets mogelijk langer dan een kwartseconde: `wacht('Foto openen…', belofte)`. Knoppen met `data-act` krijgen vanzelf een draaier.
- Toon nooit `e.message` rechtstreeks: altijd `foutTekst(e)`. Eigen fouten zijn `new Error('Hele Nederlandse zin.')` en zeggen wat je kan doen.
- Elk leeg scherm zegt wat er komt en heeft één knop vooruit. Is de hele kast leeg: `leegeKast(titel, uitleg)`.
- Alles moet passen op 320 px en met letters op 150%, ook in vensters.
