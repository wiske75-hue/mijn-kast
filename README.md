# Mijn Kast & Outfits

Een persoonlijke digitale garderobe als web-app (PWA), voor Android en desktop. Alles blijft op je eigen toestel en werkt zonder internet.

## Wat er al is (stap 1)

- **Mijn Kast** met foto's, zoeken, filters (categorie, seizoen, kleur, stijl, gelegenheid, was-status, lang niet gedragen) en sortering.
- **Tot 40 foto's tegelijk** toevoegen: de app haalt de achtergrond weg, stelt de hoofdkleur voor en verkleint alles (max. 120 KB per foto, plus een voorbeeld van max. 24 KB).
- **Per stuk:** aankoopprijs, aantal keer gedragen, kost per keer, wasmand, archief en details voor de stylist.
- **Back-up** in één zip, met samenvoegen of vervangen bij het terugzetten.

Nog te bouwen: Vandaag met weer, stylist en weekplanning (2), moodboard en stylist-studio (3), inpaklijst (4), Supabase en Whering-import (5). De regels van de stylist staan al in `stylist.js`, maar zijn nog niet zichtbaar in de app.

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
| `stylist.js` | Soorten, kleuren, stijlen en stylistregels |
| `backup.js` | Back-up als zip |
| `sw.js`, `manifest.webmanifest` | Installeren en offline werken |
| `tests/` | `node --test tests/logica.test.mjs` |
