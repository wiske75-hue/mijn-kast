# Mijn Kast & Outfits

Een persoonlijke digitale garderobe als web-app (PWA), voor Android en desktop. Alles blijft op je eigen toestel en werkt zonder internet.

## Wat er al is

- **Mini-Jij:** een SVG-poppetje dat dezelfde soort kleding aantrekt als je outfit, in de tinten die de app in je eigen foto's meet, en dat meegaat met het weer (paraplu, kap, sjaal, muts, zonnebril). Kapsel, haarkleur en huidskleur kies je zelf.
- **Vandaag:** weer via Open-Meteo, een stylist die outfits uit je eigen kast voorstelt en uitlegt waarom, je outfit noteren, stukken in de was doen en outfits klaarzetten voor de komende dagen.
- **Drie knoppen:** Dit wordt het, Iets anders of Verras me. Kies je een outfit, dan springt Mini-Jij als sticker op de dag. Trillen kan uit bij de instellingen en alles volgt "minder beweging".
- **Zelf samenstellen op Vandaag:** tik op een stuk en wissel het meteen, of begin leeg. Wat het best past, staat vooraan.
- **Swipe je outfit:** vijf outfits als kaarten, daarna je twee beste. Wat je leuk vindt, weegt mee in volgende voorstellen.
- **Stickerboek en Mijn week:** twaalf stickers voor mooie momenten in je kast, hoogstens één per dag, en een blik op de laatste zeven dagen. Geen punten, en een dag missen kost niets.
- **Webrichtlijnen:** de app volgt de Web Interface Guidelines van Vercel, voor zover ze passen. `tests/richtlijnen.test.mjs` kijkt dat na, `CLAUDE.md` zegt wat bewust anders is.
- **Beweging:** rustig en vlug, naar de ideeën van Emil Kowalski. Vensters en meldingen veeg je naar beneden weg.
- **Eerste scherm:** je outfit, de stukken en de hoofdknop staan samen in beeld. Filters in je kast blijven zichtbaar en haal je met één tik weg.
- **Weerregels:** temperatuur, regen en wind tellen mee. Boven 40% kans op regen raadt de app suède af en een jas met kap of een paraplu aan; bij windstoten vanaf 50 km/u geen paraplu.
- **Mijn stijl:** stijlen, doelen, kleurtype (lente, zomer, herfst, winter), vijf lievelingskleuren en kleuren die je liever niet draagt.
- **Mijn Kast:** tot 40 foto's tegelijk, achtergrond verwijderen, kleurherkenning, zoeken, filters, wasmand, archief en kost per keer.
- **Stijlquiz en Mijn stijlprofiel:** negen korte vragen over huid, haar, ogen, ondertoon, lengte, lichaamsbouw, verhouding en wat je graag laat zien. Daaruit volgen een van de vier seizoenspaletten en een persoonlijke stijlwijzer, en de stylist houdt er bij elke outfit rekening mee. Een foto invullen kan, ze wordt niet bewaard.
- **Halslijn, taille en pasvorm:** aan te duiden met tekeningetjes, in het formulier of in een snelle ronde langs al je stukken. De stylist gebruikt ze voor je figuur, voor tips over kettingen en instoppen, en houdt blote stukken weg van werk en kou.
- **Laden, fouten en lege schermen:** `wacht()` toont een draaier als iets langer dan een kwartseconde duurt, `foutTekst()` maakt van elke fout een gewone zin, en `leegeKast()` toont op elk leeg scherm de weg vooruit.
- **Stylingtechnieken:** kleurkolom, het derde stuk, één blikvanger, ton-sur-ton en kleurensandwich, elk uit te proberen met je eigen kleren.
- **Wat ontbreekt er nog?** Gelegenheden en seizoenen waarvoor je nog niets hebt, en stukken die met veel uit je kast combineren, met de beste kleuren voor jou en alle andere erbij.
- **Kast-Inzichten:** kleurbubbels, stijlbalans, beste investeringen en kandidaten voor Vinted of de Kringwinkel.
- **Inspo-Match:** een foto van een outfit kiezen, plakken of (op Android) delen vanuit een andere app. De app zoekt zelf de stukken op de foto, je versleept een bolletje als er iets niet klopt, en je ziet welke van je eigen stukken het dichtst komen en wat er nog ontbreekt.
- **Stylistregels:** verhoudingen, ton-sur-ton, kleurensandwich en "Shop je eigen kast" voor vergeten stukken.
- **Profiel:** tellers voor stuks, outfits, selfies en lookbooks, en een voortgangsbalk met wat je nog kan doen.
- **Favorieten en verbergen:** een hartje geeft een stuk voorrang, met het oog stelt de stylist het niet meer voor.
- **Outfitselfies en lookbooks:** een foto per dag, gekoppeld aan wat je droeg, en je outfits gebundeld per thema.
- **Jouw jaar in kleren:** een jaaroverzicht in kaarten.
- **Inpakken:** outfits per reisdag op maat van het weer ter plaatse, die zo veel mogelijk dezelfde stukken hergebruiken, en een paklijst zonder dubbels.
- **3-3-3 Challenge:** negen stukken, tien outfits.
- **Beste outfits:** de sterkste combinaties uit je hele kast, per gelegenheid en seizoen. Enkel met schoenen erbij en met kleuren, prints en stukken die samengaan.
- **Studio:** de slotmachine met drie rijen en slotjes, en je bewaarde looks.
- **Back-up** in één zip, met samenvoegen of vervangen bij het terugzetten.

Foto's staan in IndexedDB: 600 px breed (max. 80 KB) plus een voorbeeld van max. 24 KB.

Nog te bouwen: Supabase.

## Online zetten

Ga op GitHub naar **Settings → Pages**, kies **Deploy from a branch**, branch `main`, map `/ (root)`. Open daarna het adres in Chrome op je telefoon en kies **⋮ → App installeren**.

Wis nooit zomaar de sitegegevens van dat adres in Chrome: daar staat je kast. Maak geregeld een back-up.

## Een nieuwe versie

Verhoog `VERSIE` in `sw.js`. De app toont dan zelf een melding "Er is een nieuwe versie".

## Bestanden

| Bestand | Inhoud |
|---|---|
| `app.js`, `style.css`, `index.html` | Schermen en vormgeving |
| `store.js` | Opslag in IndexedDB |
| `foto.js` | Verkleinen, bijsnijden en kleurherkenning |
| `knip.js`, `knip-worker.js`, `vendor/knip/` | Achtergrond verwijderen op het toestel |
| `poppetje.js`, `minijij.js` | Mini-Jij: de tekening en het aankleden |
| `stickers.js`, `stickerboek.js` | Stickers en weekstand: rekenwerk en scherm |
| `samenstel.js`, `bouwer.js` | Outfit samenstellen op Vandaag: rekenwerk en scherm |
| `stapel.js` | De swipestapel |
| `iconen.js` | Eigen iconen, met een vorm per kledingsoort |
| `plezier.js` | Viering, trillen, poses en taferelen op lege schermen |
| `inspo.js`, `inspo-scherm.js` | Inspo-Match: rekenwerk en scherm |
| `stylist.js` | Soorten, kleuren, stijlen en stylistregels |
| `vandaag.js`, `studio.js`, `beste.js`, `looks.js`, `inzicht-scherm.js`, `hulp.js` | De schermen en gedeelde bouwstenen |
| `koffer.js`, `pak-scherm.js` | Inpakken en 3-3-3: rekenwerk en scherm |
| `profiel.js`, `jaar.js` | Profiel, selfies, lookbooks en jaaroverzicht |
| `weer.js`, `inzicht.js` | Weer en berekeningen voor de inzichten |
| `backup.js` | Back-up als zip |
| `sw.js`, `manifest.webmanifest` | Installeren en offline werken |
| `tests/` | `node --test tests/*.mjs` |
