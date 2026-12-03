# WISE by WOPA – magazijnapp

Interne magazijnapp van WOPA (artikels zoeken, uitgifte, telling, fotoronde, koppelen, werklijst, beheer).

**Naam:** WISE by WOPA (sinds 30/11/2026, voorheen "SWIFT"). W = WOPA / Warehouse, I = Inventory, S = Stock / Steegen, E = Efficiency. Logo: een uil in het open groene WOPA-vierkant (`logo/`).
> De databasefuncties heten nog `swift_*` (oude naam). Dat is bewust zo gelaten: hernoemen zou niets opleveren en kan dingen breken.
Eigenaar: Frederik Steegen (Chief IT & AI Officer). Gebouwd samen met Claude.
Laatst bijgewerkt: 1/12/2026 (avond).

> ⚠️ **Nooit geheimen in deze map zetten** (wachtwoorden, database-wachtwoord, service_role-sleutel, API-sleutels, de toegangscode van de app).
> Alles in deze map is zichtbaar voor wie de repository kan zien, en de app-bestanden zijn publiek op internet.
> De enige sleutel die hier mag staan, is de **publieke (anon / publishable) sleutel van Supabase**. Die is bedoeld om in een app te staan; de beveiliging zit in de database (login + rijbeveiliging).

---

## 1. Overzicht: uit welke onderdelen bestaat WISE?

| Onderdeel | Waar | Waarvoor |
|---|---|---|
| **App (schermen)** | GitHub Pages – deze repository | Wat gebruikers zien op gsm en pc |
| **Database + fotomap + login** | Supabase (project `huixfplyxwxwwluxjsdu`) | Alle gegevens, foto's, gebruikers |
| **Automatisaties** | n8n Cloud (`wopariemst1.app.n8n.cloud`), map magazijn | Nachtelijke Exact-sync, back-ups, handboek; (tijdelijk nog) de app-functies |
| **Exact Online** | via n8n, **alleen lezen** | Artikels en voorraad. WISE past Exact nooit aan. |
| **AI** | Google Gemini | Foto's lezen, spraak, zoeken, AI tellen |
| **Back-ups + handboek** | Google Drive (chatbot@wopa.be en b2b@) | Nachtelijke kopie van de database en het handboek als Google Doc |

---

## 2. GitHub (de app)

- **Account / organisatie:** `wopa-magazijn` (e-mail: chatbot@wopa.be).
- **Repository:** https://github.com/wopa-magazijn/magazijn
- **Live adres van de app:** https://wopa-magazijn.github.io/magazijn/
- **Hoe gaat een wijziging live?** Een wijziging die op de hoofdtak (`main`) gezet wordt, staat na ±1–2 minuten online (GitHub Pages). Daarna op gsm/pc de pagina vernieuwen.
- **Terugdraaien:** elke wijziging staat in de geschiedenis (Commits) met een beschrijving. Een vorige versie kan altijd teruggezet worden.
- **Inloggen bij GitHub:** met het account `wopa-magazijn`. Zet 2FA aan op dit account (nog na te kijken) en bewaar de herstelcodes in de veiligheidsenvelop.

### Bestanden

| Bestand | Scherm / functie |
|---|---|
| `index.html` | 🔎 Zoeken (typen, inspreken, foto) |
| `uitgifte.html` | 🧾 Uitgifte – bon afdrukken, daarna manueel boeken in Exact op de technieker-klant |
| `telling.html` | 🔢 Telling – kleine inventaris, AI tellen, telbon voor correctie in Exact |
| `ronde.html` | 📸 Fotoronde op de gsm (foto's blijven op het toestel tot de server ze bevestigt) |
| `koppelen.html` | 🔗 Koppelen op de pc (rondefoto's aan artikels hangen; met login, rechtstreeks via Supabase) |
| `werklijst.html` | ✅ Werklijst (categorieën, stockfoto's, foto's goedkeuren) |
| `fotos.html` | Fotobeheer per artikel |
| `auth.js` | Aanmelden (één keer per toestel) en praten met de database |
| `beheer.html` | 👥 Beheer – personen, rollen (bureau/technieker), rechten, e-mail, klant in Exact |
| `nav.js` | Menubalk bovenaan elke pagina + knop 📲 App (installeren / QR-code) |
| `bestellen.html` | 📦 Bestellen door techniekers (werf of 🚐 bus, bijbestellen, ontvangen bevestigen) |
| `aanvragen.html` | 📥 Klaarzetten (team magazijn): opnemen, klaar/deels/niet, nalevering, uitgeven, bon |
| `teboeken.html` | 📋 Te boeken in Exact: uitgiftes per technieker per dag, telcorrecties, 📦 ontvangsten, 📍 locaties |
| `ontvangen.html` | 📦 Ontvangen: open inkooporders uit Exact, per regel "binnen" afvinken (ook deels); wat in Exact ontvangen is staat al op ✓ |
| `inkoop.html` | 🛍️ Inkoopbon (typen/spreken/scannen → Exact-code + leveranciers, bewaren en afdrukken; niets in Exact) + 📥 bestelverzoeken voor de inkoper. Wie enkel het recht 📝 Bestelverzoek heeft, ziet hier het **Bestellijstje** (het digitale gele briefje) |
| `tv.html` | 📺 WISE-tv: groot scherm in het magazijn met de bestellingen (Binnen → Klaarzetten → Klaar → Mee), alleen-lezen, eigen schermcode, `#demo` voor een voorbeeld |
| `printstation.html` | 🖨️ Printstation: toestel met de bonprinter drukt bonnen af (browser of RawBT), eigen sleutel, geen login |
| `documenten.html` | 📄 Facturen/leverbonnen oploaden naar Drive |
| `manifest.webmanifest`, `sw.js`, iconen | Maken dat WISE als app op het beginscherm kan |

---

## 3. Supabase (database, fotomap, login)

- **Project:** `huixfplyxwxwwluxjsdu` – https://supabase.com/dashboard/project/huixfplyxwxwwluxjsdu
- **Inloggen in het Supabase-dashboard:** via **"Continue with GitHub"** met het GitHub-account van WOPA (zie §2). Wie niet in GitHub geraakt, geraakt ook niet in Supabase → GitHub-toegang is dus cruciaal (2FA + herstelcodes in de veiligheidsenvelop).
- **Database (tabellen, o.a.):** `exact_artikels` (kopie van Exact, nachtelijk), `artikel_kenmerken`, `artikel_kennis` (ingeleerde namen), `artikel_fotos`, `foto_voorstel`, `ronde_foto`, `uitgifte` (uitgiftes én tellingen, kolom `soort`), `gebruikers`, `logboek`, `handboek`, categorieën en profielen.
- **Techniekers als klant in Exact:** elke technieker is een klant in Exact (verkooporder op die klant = uitgifte). In `gebruikers` staat de naam (`exact_klant`) én het vaste klantnummer (`exact_klant_id`, de ID uit Exact). WISE herkent boekingen op het klantnummer, zodat een naamswijziging in Exact niets breekt. Wordt in Beheer de klantnaam veranderd, dan wordt het klantnummer leeggemaakt (zodat er nooit een verkeerd nummer blijft staan) en moet het opnieuw opgezocht worden in Exact. Uitgiftes krijgen beide automatisch mee.
- **Fotoronde:** met de pc aan leest de gsm niets zelf; de foto's gaan per pakket (max. 25, ±8 MB) naar `magazijn-ronde-bewaar-reeks`, die ze bewaart en daarna in dezelfde uitvoering laat lezen. 50 foto's = 2 n8n-uitvoeringen.
- **Barcodes (EAN):** in `artikel_kennis` met soort `ean`. Barcodes uit Exact komen er automatisch in via de trigger `exact_barcode_kennis` op `exact_artikels`. Nieuwe barcodes leert WISE via de scan-knop (Uitgifte/Telling) en de Scanronde (`magazijn-ean-reeks`, per pakket). Exact wordt niet aangeraakt.
- **Rijbeveiliging (RLS)** staat aan op alle tabellen. De app komt alleen aan de gegevens via de functies `swift_*` en alleen na login.
- **Functies voor de app:** `swift_ik`, `swift_ronde_lijst`, `swift_ronde_koppel`, `swift_ronde_zet`, `swift_zoek`.
- **Fotomap (Storage):** bucket `artikel-fotos` (privé). Rondefoto's staan onder `ronde/`. Aangemelde WISE-gebruikers mogen lezen.
- **Login voor de app (Authentication):** gebruikers worden aangemaakt in Authentication → Users ("Auto Confirm User" aan). Het e-mailadres moet ook ingevuld staan bij de juiste naam in de tabel `gebruikers`; anders krijgt men "geen toegang". 2FA (authenticator-app) volgt.
- **Sleutels:** de *anon/publishable* sleutel staat in de app (mag). De *service_role/secret* sleutel en het database-wachtwoord **nooit** delen of in code zetten.
- **Gepland:** AI-functies als Supabase Edge Functions; de Gemini-sleutel komt dan als secret `GEMINI_API_KEY` in Supabase (Frederik zet die zelf).

---

## 4. n8n (automatisaties)

- **Adres:** https://wopariemst1.app.n8n.cloud – map met de magazijn-workflows.
- **Let op de executie-limiet van het n8n-abonnement.** Elke klik in de app die via n8n loopt, telt mee. Op 30/11 waren de executions op (fotoronde ±5 per foto). Daarom verhuizen de app-functies naar Supabase; n8n blijft voor nachtelijke taken.
- **Belangrijkste workflows:**
  - Exact artikels: nachtelijke synchronisatie (alleen lezen) – ook 3× per werkdag (05:02/12:02/18:02) voorraad, locaties én sinds 2/12 **inkooporders, -regels en ontvangsten** (laatste 180 dagen)
  - Database magazijn: dagelijkse back-up naar Drive (02:17) + Magazijn: dagelijkse back-up naar Drive (incl. foto's)
  - Magazijn: hersteltest back-up (maandelijks)
  - Magazijn: handboek publiceren (02:47, alleen bij nieuwe versie)
  - Stockfoto-voorstellen zoeken (nachtelijk, 04:03–05:53)
  - Magazijn: fotobeheer / zoektest / werklijst = de app-functies (tijdelijk, worden vervangen)
  - Magazijnsysteem: foutmelding per mail (mailt bij elke fout)
- **Sleutels in n8n:** Exact, Supabase, Gemini en Google Drive staan als "credentials" in n8n. Niemand plakt die in een chat of in code.

---

## 5. Afspraken (vast)

- Exact wordt **alleen gelezen**. Wijzigingen in Exact gebeuren door mensen (via "Doe dit in Exact"-lijsten). Nieuwe records pas na uitdrukkelijk groen licht; bestaande artikels nooit wijzigen.
- Nooit iets van Exact naar OpusFlow zetten.
- Het Bebat-project staat volledig los van WISE en wordt niet aangeraakt.
- Geheimen nooit in chat, code of deze map.
- Rondefoto's zijn herkenningsfoto's, nooit hoofdfoto.

## 6. Nog te regelen

- 2FA + herstelcodes voor GitHub (`wopa-magazijn`) en Supabase in de veiligheidsenvelop; tweede eigenaar.
- Bevestigen welk GitHub-account precies gebruikt wordt om in Supabase in te loggen.
- Nakijken of deze repository publiek of privé is.

## Wijzigingen 1 december 2026

- **Bonslot**: trigger `uitgifte_slot` (functie `wise_uitgifte_slot`). Een doorgestuurde bon kan niet meer gewijzigd of gewist worden. `geboekt_exact` terugzetten kan alleen met de persoonlijke ontgrendelcode van een beheerder (tabel `wise_codes`, alleen bcrypt-hash). Daarvoor dienen `wise_ontgrendel` (intern), `wise_code_instellen` (intern) en de rpc's `wise_code_status`, `wise_code_wijzig` en `wise_uitgifte_terugzetten`. Verkeerde codes worden in `logboek` gezet.
- **Barcodeslot**: trigger `barcode_slot` op `artikel_kennis` (soort `ean`). Geweigerde pogingen worden gelogd in `barcode_wijziging`. Wijzigen gebeurt alleen via `wise_barcode_wijzigen` (beheerder). De view `barcodes_voor_exact` toont wat nog met de hand in Exact te importeren is.
- **Te boeken in Exact**: de views `te_boeken_exact` (uitgiftes per technieker per dag, opgeteld) en `te_boeken_telling` (telbonnen met verschillen). Pagina `teboeken.html`. De loginversie gebruikt de rpc's `swift_te_boeken` en `swift_alles_geboekt`. Dagmail op werkdagen om 16:31 vanuit de workflow "leverancierslijsten, documenten en dagmail". Ontvangers zijn `gebruikers.email` van beheerders; als dat veld leeg is, wordt er geen mail verstuurd.
- **Documenten**: pagina `documenten.html` laadt op naar de Drive-map "Leverancierslijsten WISE" (een submap per leverancier, wordt automatisch aangemaakt). Ze worden elke nacht om 03:17 ingelezen. Dubbele facturen (zelfde leverancier en documentnummer) krijgen `leverancier_bestand.dubbel_van` en tellen niet mee. De loginversie gebruikt een uploadticket (`swift_upload_ticket`, 15 minuten geldig) in plaats van de gedeelde code.
- **Leveranciersfacturen**: tabellen `leverancier_bestand` en `leverancier_regels`. Koppeling via leverancierscode, artikelcode, zoekcode, code-voorvoegsel, einde van de code of omschrijving. Er wordt alleen gekoppeld als precies 1 artikel past.
- **Scannen**: `window.wiseKiesCode` in `nav.js` kiest de code die het dichtst bij het midden van het beeld zit, geeft voorrang aan EAN/UPC en negeert korte lot- en datumcodes. QR en DataMatrix worden ook gelezen.
- **Wegen (loginversie)**: tabel `artikel_gewicht` met de rpc's `swift_gewicht` en `swift_gewicht_bewaar`.
- **Rechten**: geen enkele `swift_`- of `wise_`-functie kan door `anon` uitgevoerd worden, behalve (sinds 1/12 avond) `swift_wachtwoord_herstel` (met herstelcode + pogingenrem) en de printstation-functies `swift_ps_ophalen`, `swift_ps_klaar`, `swift_ps_hartslag` (alleen met de printstation-sleutel; in de database staat enkel een sha256-hash).
- **Foto's lezen (opslag `artikel-fotos`)**: de leesregel op de opslag gebruikt de functie `wise_actief_lid()` (security definer) in plaats van de tabel `gebruikers` rechtstreeks, want ingelogde gebruikers hebben geen tabelrechten. Fix 2/12: "Foto's koppelen" gaf `permission denied for table gebruikers`. Getest: actief lid ziet de foto's, onbekend/anon ziet 0.
- **Team-code voor de oude pagina's** (werklijst, fotos, ronde, scanronde, telling, uitgifte, documenten): staat niet meer in links of code. Wie ingelogd is, krijgt ze via `swift_k()` (alleen actieve gebruikers, waarde in `wise_instelling` → `oude_paginas_k`) en `auth.js` bewaart ze op het toestel; bij afmelden wordt ze gewist. Fix 2/12: op een nieuwe pc toonde de werklijst niets (code ontbrak).


## Wijzigingen 1 december 2026 (avond)

- **Pushmeldingen (Web Push, sinds 3/12)** — rechtstreeks via WISE zelf, geen extra app, 0 n8n:
  - Toestel aanmelden: ⚙️ Ik → 📳 → "Meldingen aanzetten". `PushManager.subscribe` met de publieke VAPID-sleutel → `swift_webpush_aan(endpoint, toestel)` geeft een geheim **toestelsleutel** terug; dat staat enkel op het toestel (IndexedDB `wise`/`kv`, sleutel `pushsleutel`). In de databank staat alleen de sha256-hash (`webpush_abo.sleutel_hash`). Max. 5 toestellen per persoon.
  - Versturen: `wise_push(...)` (zelfde naam/argumenten als vroeger, dus alle bestaande meldingen gaan mee) → per actief toestel `wp_stuur`: een rij in `webpush_bericht` + een **lege** POST naar de pushdienst via `net.http_request_queue` (pg_net) met `Authorization: vapid t=<JWT>, k=<publieke sleutel>`, `TTL` 6 u, `Urgency` high/normal. Er gaat dus geen inhoud of naam over de pushdienst.
  - Tonen: `sw.js` ontvangt de push, haalt de melding op met `wise_webpush_ophalen(toestelsleutel)` (anon, één bericht per push) en toont ze; tikken opent de juiste pagina. `pushsubscriptionchange` → `wise_webpush_vervang`. De app geeft het adres ook 1×/dag opnieuw door.
  - VAPID-sleutel: **gemaakt in de databank** (`wp_sleutel`, P-256) en verlaat ze nooit; tabel `wise_vapid` (RLS, geen toegang voor app-rollen). De JWT (ES256) wordt in de databank zelf ondertekend (`wp_mul`/`wp_teken`/`wp_jwt`, PL/pgSQL), 12 u geldig, per pushdienst bewaard in `wise_vapid_jwt`. Getest: Google (FCM) en Apple aanvaarden de handtekening.
  - Alleen echte pushdiensten zijn toegelaten als adres (`wp_endpoint_ok`: FCM, Mozilla, Apple, Windows).
  - Opvolging: cronjob `wise-webpush` (elke minuut `wp_antwoorden()`): 201 → `laatst_ok`; 404/410 of 10 fouten na elkaar → toestel uit. Oude berichten (> 14 d) en uitgeschakelde toestellen (> 60 d) worden opgeruimd.
  - Rpc's: `swift_webpush_info`, `swift_webpush_aan`, `swift_webpush_uit`, `swift_push_test` (test werkt voor beide kanalen).
  - **Overgang:** wie nog geen toestel heeft aangemeld maar wel het oude ntfy-kanaal (`gebruikers.push_topic`), krijgt de melding nog via ntfy.sh. Zodra een toestel via Web Push aanstaat, gaat er niets meer naar ntfy. iPhone: alleen vanuit WISE op het beginscherm (iOS 16.4+).
  - SQL: `webpush_AG1` (sleutel + handtekening), `webpush_AG2` (tabellen, versturen, rpc's). Rest van de push-logica (wie, wanneer): `push_K` en later (`push_log` tegen dubbels, cronjob `wise-push` met `wise_push_tick()`, trigger `aanvraag_push`). Geen namen in meldingen.
- **Locaties**: tabel `wise_locatie`, functie `wise_loc_tekst`, trigger `exact_locatie_houd` op `exact_artikels` (bij elke sync, herkend aan een gewijzigde `locatie_bijgewerkt`: Exact leeg → WISE-code blijft in `locatie_code`; Exact gevuld → status `in_exact`). Rpc's `swift_locatie_zet`, `swift_locaties`, `swift_locatie_todo`, `swift_locatie_afvinken`. Codes: `K` + lade(2) + rij(2) of letter + 3 cijfers. `locatie_tekst` is een berekende kolom.
- **Kardex-slot**: instelling `kardex_slot` (rpc `swift_kardex_slot`, beheerder). Aan = enkel beheerders mogen K-locaties ingeven.
- **Wachtwoord vergeten zonder mail**: tabellen `wachtwoord_herstel` (bcrypt-hash van de code, 30 min, max 5 pogingen) en `herstel_poging` (rem: 5 per e-mail per 15 min, 30 in totaal per uur). Rpc's `swift_herstelcode_maak` (beheerder) en `swift_wachtwoord_herstel` (openbaar). Zet `auth.users.encrypted_password` en verwijdert de sessies. Scherm in `auth.js`, knop in Beheer.
- **Printstation**: `print_opdracht.opgehaald_op`, instelling `printstation_hash` (sha256), rpc's `swift_ps_sleutel_maak` (beheerder) en de drie openbare `swift_ps_*`. Een opgehaalde bon wordt 3 minuten niet opnieuw gegeven; na 4 pogingen status `fout`. Bonnen van geannuleerde of meegegeven bestellingen → `overgeslagen`. `printer_gezien`/`printer_status` voeden `wise_printer_probleem()` (meldingen aan het team).
- **Inkoopbon**: compact invoervak, ▥ scannen (nog eens scannen = +1).
- SQL-bestanden van deze delen: `push_K`, `locatie_L`, `herstel_M`, `printstation_N` (+ tests `test_K`…`test_N`, telkens teruggedraaid).
- **Locaties wijzigen** (deel O): `wise_locatie.exact_was` = wat Exact zei toen WISE wijzigde. Trigger: zolang Exact bij de sync nog `exact_was` geeft, blijft de WISE-code staan; geeft Exact iets anders (de nieuwe code, terug de oude na een eerdere wijziging, of iets helemaal anders), dan volgt WISE Exact (`in_exact`). "↩︎ Terug naar Exact" wist de WISE-wijziging. Rpc `swift_locatie_wise(p_ids)` voor de schermen. Kardex-slot geldt ook voor wegzetten uit de Kardex.
- **Inkoopbon**: zoekt nu terwijl je typt (de regel waar de cursor staat); tik een voorstel → op de bon.
- **Foto's**: in Zoeken (beheerders/inleren) link "🖼️ Foto's wijzigen" naar Artikels beheren; bij de hoofdfoto "🔄 Andere hoofdfoto zoeken" (nieuwe catalogusfoto wordt meteen hoofdfoto).
- **Inkoopbon leveranciers** (deel P): `wise_inkoop_lev` voegt nu ook de ingeleerde leverancierscodes (`artikel_kennis`, soort leverancierscode) toe; `swift_inkoop_levnamen` geeft alle gekende leveranciers voor "➕ Andere leverancier…". Per regel − / + knoppen (minimum 1).
- **Anti-speelvogel** (deel R): bon blijft meteen bij binnenkomst, maar met limieten. Deferred constraint triggers `aanvraag_speelvogel` / `regel_speelvogel` → `wise_speelvogel(nr)` bij het afsluiten van de transactie: max per uur/dag, dubbele bestelling (zelfde artikels binnen 2 u), waarde (kostprijs), vrije regels, ongewoon groot aantal (3× historiek of > limiet zonder historiek). Buiten de grenzen → `aanvraag.ter_goedkeuring`, `vrij_vanaf` en de bon naar 2999 (geen melding, geen push, geen bon) tot `swift_aanvraag_goedkeuring`. `aanvraag_blok` (before insert) weigert geblokkeerde personen (`gebruikers.bestellen_geblokkeerd`). `print_rem` (before insert op print_opdracht): printerrem per kwartier + max herdrukken. Beheer: `swift_speelvogel`, `swift_speelvogel_zet`, `swift_bestellen_blokkeer`. Limieten in `wise_instelling` (`limiet_uur` 4, `limiet_dag` 10, `limiet_waarde` 10000, `limiet_vrij` 3, `limiet_aantal_nieuw` 50, `printer_rem` 15, `herdruk_max` 2). `wise_aanvraag_json` kreeg de velden `ter_goedkeuring`, `goedkeuring_reden`, `goedkeuring_door`, `goedkeuring_uitkomst`.

## Wijzigingen 2 december 2026

**Ontvangen – in twee richtingen, Exact alleen lezen**
- De sync leest uit Exact (alleen lezen): `PurchaseOrders`, `PurchaseOrderLines` en `GoodsReceiptLines` van de laatste 180 dagen → tabellen `exact_inkooporder`, `exact_inkooporder_regel`, `exact_ontvangst_regel`.
- **In Exact ontvangen** (Stefan, Eddy, …): staat in WISE meteen op ✓ met naam en tijd van wie het in Exact deed.
- **In WISE afgevinkt** (📦 Ontvangen, ook deels): rij in `wise_ontvangst` (status `open`) → verschijnt op 📋 Te boeken als "Ontvangsten in Exact boeken". Iemand boekt de ontvangst met de hand in Exact; bij de volgende sync zet `wise_ontvangst_match()` de rij op `in_exact` (cumulatief per orderregel, oudste eerst). WISE schrijft **nooit** in Exact.
- Te veel afvinken dan er nog open staat, kan niet. Ongedaan maken kan zolang Exact het nog niet heeft (door wie afvinkte, een beheerder of wie mag afboeken).
- Bij een orderregel toont WISE ook: 📍 locatie, 🔁 naleveringen die op dat artikel wachten, 📝 wie het artikel aanvroeg via een bestelverzoek.
- Recht: 🚚 Ontvangen (`mag_leveringen_goedkeuren`) of beheerder.

**📝 Bestelverzoek – het digitale gele briefje**
- Nieuw recht `mag_bestelverzoek` (standaard aan voor bureau + magazijnteam; per persoon aan/uit in Beheer).
- Typen/spreken/scannen zoals bij de inkoopbon, met "nodig voor", ⚡ dringend en een opmerking → `inkoopbon` met `soort = 'verzoek'`. Dubbel verzenden binnen 2 minuten maakt geen tweede verzoek.
- De **inkoper** (recht Inkoopbon) krijgt een push en ziet de verzoeken bovenaan Inkoop: ➕ op de eigen inkoopbon zetten, ✓ besteld, ✕ niet bestellen (reden verplicht; de aanvrager krijgt een push).
- **Automatisch:** staat het artikel na het verzoek op een inkooporder in Exact → regel "besteld (order X bij leverancier)" + push; ontvangen in Exact → "binnen" + push.
- Functies: `swift_bestelverzoek_bewaar/_mijn/_lijst/_zet/_annuleer`, `swift_ontvangen_lijst/_zet/_annuleer`, `swift_ontvangst_te_boeken`, `wise_ontvangst_match`, `wise_verzoek_status`.

**Fixes 2/12:** foto's laden in Koppelen (leesregel via `wise_actief_lid()`), team-code automatisch na login (nieuwe pc), Koppelen: zoeken terwijl je typt + Terug sluit enkel de foto.

### Layout-nazicht 2 december 2026
- Menubalk (nav.js) loopt nu netjes over twee regels op tablet/laptop (640–1280 px); "WISE by WOPA" en de menu-items kunnen niet meer over elkaar schuiven, de pagina wordt niet meer breder dan het scherm.
- Paginakoppen (`.kop`) mogen afbreken op smalle gsm's (360 px) zodat titel en label niet meer buiten beeld lopen.
- Gecontroleerd met een automatische overlap-test op 360, 390, 820 en 1366 px voor alle pagina's en rollen.

### Eén backup: database + productfoto's (2 december 2026)
- Workflow q2tK (elke nacht 03:17) zet na de databasebackup ook de productfoto's uit Supabase-opslag (bucket `artikel-fotos`) in Drive chatbot@ → "WISE backups/fotos".
- Max 150 foto's per nacht; welke foto al mee is staat in `artikel_fotos.backup_drive_id` / `backup_op`. Wijzigt het pad van een foto, dan wist trigger `foto_backup_reset` die velden en gaat de foto opnieuw mee.
- Foto's in Drive worden nooit automatisch gewist (alleen de JSON-backups ouder dan 30 dagen gaan naar de prullenbak). Elke run schrijft "foto-backup" in het logboek (gelukt/geprobeerd).
- De oude workflow ROYr… (aparte foto-backup) blijft uit.

### Werklijst: nieuwe categorie uit een voorstel (2 december 2026)
- Stelt Gemini een categorie voor die nog niet bestaat, dan krijgt elk voorstel nu een eigen groep "Nieuwe categorie: …" in de Werklijst.
- Knop **✚ Maak "…" en zet aangevinkte erin**: maakt de categorie (als hoofdcategorie of onder een gekozen hoofdcategorie; bestaat er al een met dezelfde naam, dan wordt die gebruikt) en deelt de aangevinkte artikels in. Je kunt ook een bestaande categorie kiezen of afwijzen.
- Backend: n8n-workflow bNxnsoBvplKeJMHE (werklijst), actie `nieuw`. Komt in het logboek als "nieuwe categorie uit voorstel".

### 🛠️ Exact verbeteren (2 december 2026)
- Nieuwe pagina `exact.html` (menu "🛠️ Exact", voor wie mag afboeken in Exact of beheerder is): één takenlijst met alles wat WISE beter weet dan Exact.
- Soorten: 📍 locaties (vervangt de lijst onderaan Te boeken niet, maar toont dezelfde regels), ▥ ingeleerde barcodes, 🏷️ leveranciers waar we kochten maar die niet bij het artikel in Exact staan, 💶 kostprijs 0 (met laatste factuurprijs of terwijl er voorraad ligt), 🗂️ artikelgroep die afwijkt van ≥75% van de WISE-categorie, ❓ TODO-artikels, 👯 artikels met exact dezelfde omschrijving.
- Per regel: wat nu in Exact staat, wat het moet worden, hoe je het in Exact doet. Knoppen ✓ Gedaan (wacht op de volgende Exact-stand; klopt het dan nog niet → ⚠️ terug op de lijst), Niet doen (komt terug als het voorstel verandert), ↩︎ Terug open. Aanvinken in bulk, kopieerknop, download als Excel (CSV).
- WISE schrijft niets in Exact. Databank: tabel `exact_verbetering`, functies `wise_exact_verbeterpunten()`, `swift_exact_verbeteren()`, `swift_exact_verbeteren_zet(items, status)` (SQL: sql/exact_T.sql). Elke actie in het logboek.

### Inkoopbon: leverancierskeuze per artikel (2 december 2026)
- Bovenaan staan de leveranciers die het artikel echt leveren: uit Exact (★ = hoofdleverancier), facturen, **inkooporders in Exact** (nieuw) en geleerde codes – met hun code, laatste prijs, "laatst besteld" en hoe vaak.
- "➕ Andere leverancier…" toont eerst wie **soortgelijke artikels** (zelfde Exact-artikelgroep) levert, daarna alle andere. Niets wordt geblokkeerd.
- Kies je een leverancier bij wie het artikel nog nooit gekocht werd: ⚠️ "nog nooit bij … gekocht – code en prijs navragen", ook in de weergave per leverancier en op de afdruk.
- Databank: `wise_inkoop_lev()` aangepast (SQL: sql/inkoop_U.sql), geeft ook `_soortgelijk` terug.

### Rust in WISE (2 december 2026)
- **Startscherm "Vandaag"** (index.html): begroeting + alleen de taken van die persoon volgens zijn rechten, als grote kaarten (bv. Stefan: Klaarzetten 3, Leveringen verwacht 2; technieker: Materiaal bestellen). Niets te doen → "✓ Alles in orde". Rood alleen als het echt dringend is (te boeken van een vorige werkdag). Daaronder het zoekvak. Databank: `swift_vandaag()` (SQL: sql/vandaag_V.sql), 0 n8n.
- **Menu**: maximaal Start + 4 knoppen, de rest onder "☰ Meer". In Meer zet je met ★ zelf je 4 favorieten vast (een 5de vervangt de oudste) (per toestel bewaard). Standaard per rol (technieker: Bestellen; magazijn: Klaarzetten/Uitgifte/Ontvangen; inkoper: Inkoop/Ontvangen/Te boeken; beheerder: Klaarzetten/Werklijst/Inkoop). Een badge (nieuwe bestelling) verschijnt op "Meer" als die knop daar zit. Wie ≤ 5 pagina's heeft (techniekers) ziet geen Meer. Op een gsm delen alle knoppen 1 rij (lange namen krijgen iets meer plaats).
- **Uitleg bovenaan pagina's**: de eerste keer zichtbaar met "Begrepen ✓", daarna ingeklapt tot "ℹ️ Uitleg".
- Links naar pagina's zonder recht en technische zinnen van het oude zoekscherm verwijderd.

## Bestellen 24/7 (2/12)

- Techniekers kunnen **altijd** bestellen, ook 's avonds en in het weekend. Geen beloftes over wanneer het klaar is.
- Bestellingen en bonnetjes komen binnen op werkdagen 06:00–15:00 (instelling `magazijn_venster`). Daarbuiten: de volgende werkdag om 06:00 (sluitingsdagen en weekends overgeslagen).
- Niemand van het magazijn hoeft te vliegen: wat vóór 08:00 binnenkomt, ligt voor de technieker "⏰ ten vroegste klaar om 08:00" (instelling `vroegst_klaar`, te kiezen in Beheer 07:00–10:00). Het magazijn ziet op de kaart "technieker verwacht het ten vroegste 08:00".
- Geste: zet het magazijn het toch vroeger klaar, dan krijgt de technieker de melding "✅ staat al klaar 👍 – vroeger dan voorzien" (zonder namen in de push) en in zijn lijstje "met dank aan <naam>".
- Afwezig melden: ⚙️ Ik → 🔔 Mijn meldingsuren → 🏖️ Verlof / afwezig (bestond al). Zijn alle klaarzetters afwezig of niet op dienst, dan krijgen team en beheerders die NIET afwezig zijn na 1 uur een seintje (vangnet). Afwezig = afwezig: ook geen vangnet.
- Staat iemand van het team op dat moment volgens zijn meldingsuren "op dienst", dan komt de bestelling meteen binnen (wachtdienst), zoals voorheen.
- Bestelprofielen (standaard/uitgebreid/altijd) doen niets meer; de keuze is weg uit Beheer (kolom blijft in de databank).
- Meldingen: krijgt iemand 3 of meer nieuwe bestellingen tegelijk (bv. 's ochtends na de nacht), dan 1 bundelmelding "📥 N nieuwe bestellingen (#…)" i.p.v. een rij aparte meldingen.
- SQL: `bestel24_W.sql` en `bestel_X.sql` (privé map, niet in deze repo).

## Rollen opgekuist: Bureau → recht "Voorraad zien" (2/12)

- De schakelaar "🏢 Bureau" deed eigenlijk maar één ding: voorraad en locatie tonen. Dat is nu een gewoon recht: **👀 Voorraad zien** (kolom `mag_voorraad_zien`). Wie Bureau was, kreeg het automatisch; niemand verloor iets.
- De groepen in Beheer worden afgeleid uit wat iemand mag (niet meer apart aangeduid): 👑 Beheerders (beheerder) · 📦 Magazijn (mag uitgeven) · 🔧 Techniekers (technieker) · 🏢 Bureau (actief, geen technieker, geen magazijn) · ⏸️ Niet actief.
- "Rechten per groep" werkt op dezelfde groepen. Nieuwe persoon: vinkje "👀 Voorraad zien" i.p.v. "Bureau".
- De kolom `is_bureau` blijft in de databank (niet gewist), maar stuurt niets meer. SQL: `rollen_Z.sql` (privé map).
- Ook: één beheerder voorlopig geen klaarzetter (rechten in Beheer); vangnet slaat afwezigen over (`vangnet_Y.sql`).

## Anti-speelvogel deel 2 (2/12 avond)

- **Eigen bestelling**: niemand zet zijn eigen bestelling klaar, geeft ze zelf mee of keurt ze zelf goed – ook beheerders. Annuleren mag wel. Aan de toonbank materiaal voor jezelf meegeven kan ook niet: dat doet een collega. Afgedwongen in de databank (triggers `aanvraag_eigen`, `uitgifte_eigen`), in Aanvragen staat "🔒 Eigen bestelling".
- **📊 Maandrapport per technieker** (Beheer, alleen beheerders): waarde (Exact-kostprijs), busvoorraad, werven, nieuwe werven (met namen), artikelgroepen, t.o.v. het gemiddelde (oranje vanaf 1,5×), en een lijst "🌙 meegegeven buiten de magazijnuren" met wie meegaf en of die op wachtdienst stond. Geen beschuldigingen, alleen afwijkingen.
- SQL: `controle_AA.sql` (privé map).

## Bonnen afdrukken: ticket én A4 (3/12)
- Elke bon heeft dezelfde WOPA-opmaak: logo, titel (UITGIFTEBON / BESTELLING / TELBON / Inkoopbon), nummer en datum, gegevens, artikelregels, vak "geboekt/gecorrigeerd in Exact" met handtekening, voet "WOPA · Biesenakkers 15 · 3770 Riemst · Gemaakt met WISE by WOPA".
- `bon.js` (gedeeld): bovenaan Uitgifte, Aanvragen en Telling staat "🖨️ Afdrukken op: 🧾 Ticket | 📄 A4". De keuze wordt per scherm op dat toestel onthouden. Pagina's roepen `WISEBON.druk()` op in plaats van `window.print()`.
- Standaard: Telling → A4, Uitgifte en Aanvragen → ticket (80 mm). Inkoop is altijd A4 (lijst per leverancier, geen keuze).
- Telbon: kolommen Artikel · Exact · Geteld · Verschil (verschil grijs gemarkeerd), samenvatting "N artikels · X met verschil". Op ticket staat "Exact: x" onder het artikel.
- In het afdrukvenster van de browser: kies de juiste printer (ticketprinter of A4-printer). Marges/kop- en voettekst van de browser uitzetten geeft het mooiste resultaat.

## Dubbele bonnen voorkomen (3/12)
- `swift_uitgifte_bewaar(..., p_toch boolean default false)`: bewaart dezelfde persoon binnen 60 minuten een telling of uitgifte met exact dezelfde artikels en aantallen (en dezelfde technieker), dan komt `{ok:false, reden:'dubbel', nr}` terug.
- Telling en Uitgifte vragen dan: "al bewaard als bon #X – toch nog eens bewaren?". Ja = nieuwe bon (`p_toch: true`, staat in het logboek), Annuleren = niets bewaard, bon #X opnieuw afdrukken kan onderaan.
- 3/12: telbon 7 was een kopie van 6 en is verwijderd (logboek); de nummering loopt verder vanaf 7.

## Menu "☰ Meer" vernieuwd (3/12)
- Compact rooster (2 per rij: icoon links, naam + uitleg rechts; namen worden nooit afgekapt) in groepen: Bestellingen & uitgifte · Voorraad · Inkoop & Exact · Opvolging, beheer & app. Elke knop heeft een korte uitleg ("voorraad tellen", "nog in Exact zetten", …).
- Alles past op één gsm-scherm (getest op 360 px breed), met een ✕ om te sluiten. ☆ in de hoek van een knop = vastzetten in de balk (max 4).

## Magazijnprinter, ticketinstellingen, tv-schermen en Raspberry Pi (3/12)
**Bonnen**
- `bon.js`: bovenaan Uitgifte/Aanvragen/Telling "Afdrukken op: 🖨️ Bonprinter magazijn | 📄 A4" + ⚙️ (sinds 3/12 avond; 🧾 Ticket op dit toestel zit onder ⚙️ voor een pc met eigen bonprinter). Standaard = Bonprinter magazijn; is die niet bereikbaar, dan drukt het toestel zelf af.
- ⚙️ Ticketinstellingen per toestel (localStorage `wise_bon_inst`): papierrol 80/58 mm, witrand 0–6 mm, grotere letters, 🧪 testbon. De bon wordt op 74 mm ontworpen en voor de rol geschaald. De diameter van de rol (bv. 80 × 60 mm) maakt niets uit.
- 🏭 Magazijnprinter: `WISEBON.bonJson()` zet #bon om in tekstgegevens (titel, nr, info, kolommen, regels, totaal, vakken, handtekening, voet) → `wise_bon_naar_printer` zet ze als soort `bon` in de bestaande printstation-wachtrij `print_opdracht` (1 kopie). Alleen als de printstation de laatste 2 min leefde, zonder probleem en met bonnen aan; anders drukt de browser zelf af. `wise_bon_print_status` volgt op (± 30 s). Max 30 per 5 min per persoon. Rechten: team, beheerders, wie tellingen boekt.
- `printstation.html` drukt ook soort `bon` af (browser en RawBT/ESC-POS-tekst).

**Tv-schermen**
- Tabel `wise_toestel` (enkel sha256 van de schermcode, RLS dicht). Beheer → 📺 Toestellen: scherm toevoegen (link tv.html#c=… wordt één keer getoond), status online/laatst gezien, intrekken.
- `wise_tv_stand(code)` (anon, enkel met geldige code): open bestellingen + 2 min na meenemen; voornaam + initiaal, aantal artikels, uren, wie klaarzet; geen projecten, geen prijzen. Vandaag: aantal klaargezet en gemiddelde klaarzettijd.
- `tv.html`: 4 kolommen met vloeiende overgangen (FLIP), oranje/rode rand bij > 30/60 min wachten, ververst elke 5 s, herlaadt 's nachts, toont "📡 geen verbinding" zonder de laatste stand te wissen. `tv.html#demo` = verzonnen gegevens.

**Kastjes achter de tv (`kastje/`)** – gekozen: 2 ODROID-C5 met DietPi v10.9+ (besteld 3/12; N2+ werkt ook) (1 = WISE-tv + bonprinter, 2 = dashboard monitoring)
- `kastje/install.sh` (als root op DietPi): vraagt de rol, de schermlink of het monitoring-webadres, de printstation-link en USB/netwerk. Installeert Chromium-kiosk (DietPi autostart 11, URL in /boot/dietpi.txt, 600), firewall, automatische updates, HDMI-CEC aan/uit, nachtelijke herstart, en bij de WISE-rol de dienst `wise-printer` (USB via /dev/usb/lp0 of netwerk-poort 9100).
- `kastje/install-pi.sh` = alternatief voor één Raspberry Pi 5 met 2 schermen.

**Raspberry Pi (alternatief)**
- `kastje/install-pi.sh` (sudo bash install-pi.sh): vraagt printstation-link, IP van de printer, rolbreedte, tv-schermcode, webadres 2de scherm. Installeert: dienst `wise-printer` (eigen systeemgebruiker, systemd-sandbox), kiosk-Chromium op HDMI 0 (tv) en HDMI 1 (2de scherm), firewall (niets binnen, SSH enkel lokaal netwerk), automatische beveiligingsupdates, tv's aan/uit via HDMI-CEC op werkdagen (06:00/19:00), nachtelijke herstart 03:30. Tip: daarna Overlay File System aanzetten.
- `kastje/wise_printer.py` (USB of netwerk): haalt bonnen op met `swift_ps_ophalen` (printstation-sleutel uit /etc/wise/printstation.conf, 640 root:wise) en drukt rechtstreeks af via ESC/POS op poort 9100 (tekentabel PC858, WOPA-logo, gedeeltelijk afsnijden). Printer onbereikbaar → hartslag "printer uit / geen verbinding" (team krijgt melding). `python3 wise_printer.py test` = testbon.
- Geen geheimen in de repo: sleutels en codes worden bij de installatie gevraagd.
- SQL: `toestel_AD`, `bonprint_AE` (privé map).

## Bonprinter instellen in WISE (3/12)
- Beheer → 🖨️ Bonprinter: merk/model, aansluiting (USB aan het kastje of netwerk met IP + poort), papierbreedte 80/58, WOPA-logo, automatisch afsnijden, tekenset (PC858/PC850/PC437/ascii), 🧪 Testbon. Status online/laatst gezien.
- Opslag: `wise_instelling.printer_conf` (JSON). `wise_printer_zet` (beheerders) aanvaardt enkel IP-adressen uit het eigen netwerk (10.x, 172.16–31.x, 192.168.x). `wise_printer_test` zet een testbon in de wachtrij.
- `swift_ps_ophalen` en `swift_ps_hartslag` geven de instellingen mee (`printer`); `kastje/wise_printer.py` past ze meteen toe. Op het kastje staat enkel de printstation-sleutel. Andere printer = enkel in WISE aanpassen.
- `kastje/install-pi.sh`: Raspberry Pi (3B+/4/5, Pi OS Bookworm met bureaublad) als kastje: WISE-tv + printerdienst; Bluetooth uit; strengere systemd-sandbox. SQL: `printer_AF`.

### Monteurprofielen: wat mag een technieker bestellen (3 december 2026)
- Beheer → 🧰 **Monteurprofielen**. Een profiel (bv. Zonnepanelen monteur) = een lijst **WISE-categorieën** (`app_categorieen`); een hoofdgroep aanvinken = alles eronder. Een technieker krijgt één of meer profielen; hij mag bestellen wat in **minstens één** van zijn profielen zit (alles samen). Een categorie (bv. Zekeringen) mag in meerdere profielen staan: dat is één vinkje per profiel, niets dubbel.
- **Standaard uit:** zonder profiel = niets vrij bestellen. Profiel met "Alles" = alles, ook categorieën die later bijkomen.
- Magazijn (klaarleggen/uitboeken) en beheerders zijn nooit beperkt (`wise_beperkt`).
- Start: alle bestaande techniekers kregen **Alles monteur**, zodat er niets verandert tot een beheerder het per persoon aanpast. Voorbeeldprofielen: Zonnepanelen (Zonnepanelen & montage, Omvormers), Batterij (Batterijen), Airco, Sanitair, Laadpaal; elk + Elektrisch, Bevestiging, Gereedschap & kledij. Vrij aan te passen.
- Bestellen: `swift_zoek` geeft wat buiten het profiel valt apart terug (`buiten_profiel`), met slotje. Vraagt de technieker het toch aan (met reden, komt in de opmerking), dan zet de anti-speelvogel (`wise_speelvogel`) de bestelling **ter goedkeuring** met reden "buiten monteurprofiel: CODE". Dat geldt ook als iemand het via een andere weg probeert: de databank controleert elke regel (`wise_mag_artikel`).
- Tabellen (bestonden al, nu in gebruik): `profielen` (+ `alles`, `volgorde`), `profiel_categorie`, `gebruiker_profiel`, `gebruiker_uitzondering` (per persoon een artikel of categorie extra toelaten of verbieden; nog geen scherm).
- Rpc's: `swift_monteur_lees`, `swift_monteur_profiel_zet`, `swift_monteur_profiel_weg`, `swift_monteur_koppel`, `swift_monteur_mijn`. SQL: `monteur_AH` + `monteur_AH_start`. Alles in het logboek.

## Go-live ronde (3 december 2026, avond)
Doel: volledig operationeel op **04/01/2027** (zonder Kardex en zonder schrijven in Exact). SQL in de privé map: `golive_AI1`, `golive_AI2`, `golive_AI3`.

- **↩️ Retour naar magazijn**: `uitgifte.html?retour=1` (tab ↩️ Retour bovenaan Uitgifte). Bewaard als `uitgifte.soort = 'retour'` met RETOURBON. Op **Te boeken** een eigen blok "↩️ Retours terug op voorraad" (view `te_boeken_retour`, veld `retouren` in `swift_te_boeken`); ✓ zet de retourbonnen op slot (`swift_alles_geboekt`). Exact zelf blijft ongemoeid: de beheerder boekt het terug op voorraad.
- **🚀 Uitrol en uitnodigen** (Beheer → Mensen): `swift_uitrol()` toont per persoon aangemeld / uitgenodigd / nog niet, meldingen aan, monteurprofiel en Exact-klant. **📨 Uitnodigen** (`swift_uitnodiging`) maakt indien nodig een login (gebruikersnaam `<voornaam.naam>@wise.wopa.be`, of het e-mailadres als dat er is) en een code van 6 cijfers, 7 dagen geldig. De QR opent `index.html#welkom=<login>&c=<code>`: het scherm "👋 Welkom bij WISE" met gebruikersnaam en code al ingevuld; de persoon kiest een wachtwoord (via `swift_wachtwoord_herstel`). Er wordt **geen mail** verstuurd.
- **Aanmelden met gebruikersnaam** (`auth.js`): zonder @ wordt automatisch `@wise.wopa.be` toegevoegd. Ook bij "Wachtwoord vergeten?".
- **Beheer in 4 vakken** met springknoppen bovenaan: 👥 Mensen (personen, nieuwe persoon, uitrol, rechten per groep, monteurprofielen, maandrapport) · 📦 Magazijn (instellingen, anti-speelvogel) · 📺 Toestellen (tv-schermen, belletjes, bonprinter) · 🧹 Systeem (schone start).
- **🔔 Belletjes op de tv**: alleen op `tv.html`, nooit op gsm. Per moment (nieuwe bestelling binnen / naar klaarzetten / klaargezet / vertrokken) aan/uit + 1 van 10 eigen deuntjes (`geluid/*.mp3`: belletje, dingdong, drie_tonen, xylofoon, fanfare, kassa en de kermisdeuntjes ole, winnaar, oelalala, einde_rit; eigen melodieën en stem, geen auteursrecht). Volume en hoofdschakelaar. ▶️ Luister = voorluisteren op het eigen toestel. Opslag `wise_instelling.tv_geluid` (`swift_tv_geluid`, `swift_tv_geluid_zet`); de tv krijgt het mee in `wise_tv_stand`. Kastje: Chromium met `--autoplay-policy=no-user-gesture-required` en ALSA (geluid via HDMI).
- **🧹 Schone start** (Beheer → Systeem): toont wat terug op 0 gaat (bestellingen, uitgifte-/retour-/telbonnen, inkoopbonnen, ontvangsten, afdrukopdrachten, meldingen, logboek) en wat blijft (mensen, rechten, artikels, foto's, locaties, instellingen, toestellen). Ja/Nee. `swift_schone_start('JA')` bewaart eerst alles in `wise_archief` en zet de nummers terug op 1. Exact wordt niet aangeraakt. Bedoeld voor 04/01/2027; de knop drukt de beheerder zelf.
- **📉 Lage voorraad → bestelverzoek** (Beheer → Magazijn → Instellingen, standaard **uit**): trigger `wise_lage_voorraad` op een uitgifte; onder het bestelpunt uit Exact → bestelverzoek voor inkoop (geen dubbel binnen 14 dagen). Pas aanzetten als de minimums in Exact ingesteld zijn.
- **📱 Ophaal-QR**: elke bestelling heeft een geheime `aanvraag.ophaalcode`. Technieker: bij status Klaar "📱 Toon ophaal-QR" (`WISE-OPHAAL:<nr>:<code>`). Magazijn: "📷 Scan ophaal-QR" op Klaarzetten (`swift_aanvraag_ophaal`) → bevestigen → meegeven. **Zonder QR meegeven of los uitboeken blijft altijd mogelijk.** De QR staat ook op de bestelbon (browser, printstation, RawBT en het kastje via ESC/POS `GS ( k`), op het exemplaar voor de technieker.
- **❓ Hulp per scherm** (`nav.js`): rond knopje linksonder met 3 à 5 lijnen uitleg per scherm; schuift boven een vaste knoppenbalk.
- Gedeelde helpers in `nav.js`: `wiseQrSvg(tekst)` en `wiseOphaalTekst(bestelling)`.

**n8n voor WISE (3/12)**: techniekers en magazijn gebruiken n8n niet (rechtstreeks Supabase). Vast per dag ± 8 uitvoeringen: Exact-sync 3×, stockfoto's 3× 's nachts (tot alles gevonden is), leverancierslijsten/dagmail 1×, handboek 1×; hersteltest back-up 1× per maand. De oude beheerschermen Werklijst, Foto's en Zoektest lopen nog via n8n-webhooks (1 uitvoering per klik).
