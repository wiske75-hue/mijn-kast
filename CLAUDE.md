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
- **Uitgave:** verhoog `VERSIE` in `sw.js` en zet nieuwe bestanden in `BESTANDEN`.

Bewust anders dan de richtlijnen:
- Geen Title Case in titels en knoppen, en kleine getallen in een zin voluit: zo hoort het in het Nederlands.
- De stylist spreekt in de ik-vorm. Dat is haar stem.
- Filters en zoektekst staan niet in het adres: ze gelden enkel voor even.
- Geen `translate="no"`, preconnect of video: één taal, geen andere servers voor beelden, geen video.
