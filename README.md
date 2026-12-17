# Hofner Hebetechnik – Karriereseite

Recruiting-Landingpage (Ad-Funnel) der **Hofner Hebetechnik GmbH**, Friedberg-Derching.
Ausgeschriebene Stelle: **Werkstattleiter (m/w/d)** – ausschließlich diese eine.

Aufbau und Sektionen 1:1 nach der Referenzseite `saviold.github.io/alwa-gmbh/`:
Topbar · Sticky Mobile-CTA · Hero · Trust-Band · Stelle · Warum Hofner (Benefits) ·
Ablauf · Mid-CTA · Bewerbung (Vorfilterung) · FAQ · Footer.

## Inhalt

- `index.html` – die komplette Seite (self-contained, kein Build-Schritt)
- `bilder/` – Logo und Fotos (siehe „Bildmaterial")
- `creatives/` – Meta-Ads-Creatives, Facebook-Profil- und Titelbild, Werbetexte,
  Generator `build.mjs` (siehe „Creatives")
- `.nojekyll` – GitHub Pages liefert die Dateien 1:1 aus

## Live schalten (GitHub Pages)

Repo-Settings → **Pages** → Source: **Deploy from a branch**, Branch `main` / `/ (root)`.
Danach erreichbar unter `https://saviold.github.io/Hofner-Hebetechnik/`.

## CI

Alle Farben und Schriften stecken **ausschließlich** im `:root`-Block oben in `index.html`.

| Token | Wert | Herkunft |
|-------|------|----------|
| `--brand` | `#0039ff` | Blau, direkt aus dem Original-Logo ausgelesen |
| `--gray` / `--gray-light` | `#757575` / `#a9a9a9` | Grau des Logo-Schriftzugs |
| `--brand-900` | `#2e3141` | Anthrazit der Website (Header-Fläche) |
| `--f-display` / `--f-body` | Roboto | Schrift der Website |

Blau-graues Design: helle Flächen in kühlem Blaugrau, dunkle Flächen (Hero, Mid-CTA,
Footer) in Website-Anthrazit, Blau als einzige Akzentfarbe. Die schrägen Streifen in
Hero und Mid-CTA nehmen die Kursive des Logos auf.

Das Logo hat graue Buchstaben und ist auf Anthrazit nicht lesbar. In Hero und Footer
steht es deshalb auf einer **weißen Plakette** – das Logo selbst bleibt unverändert
(nicht eingefärbt, nicht nachgebaut, Seitenverhältnis erhalten).

Im Hero liegt das Team-Foto (`bilder/hero.jpg`). Der Text steht auf einer dunklen
Fläche mit schräger Kante und blauem Streifen – dasselbe Motiv wie bei den Creatives.
Mobil ist das Foto vollflächig abgedunkelt.

## Stelle und Benefits

- **Aufgaben, Anforderungen, Benefits** stehen 1:1 aus dem Briefing auf der Stellenkarte.
- Die Stellenkarte nennt im Block „Das bieten wir dir" **genau** die drei vorgegebenen
  Benefits (Weihnachts- und Urlaubsgeld · flexible Urlaubsregelung · zertifizierte
  Schulungen bei Lieferanten).
- Die Sektion „Warum Hofner" zeigt diese drei als hervorgehobene Karten und ergänzt sie um
  drei Punkte, die Hofner selbst auf seiner Karriereseite nennt (ehrliches Gehalt ohne
  Provisionssystem, moderne Werkstatt, sicherer Arbeitsplatz/Einarbeitung).
- Keine weiteren Positionen, keine Initiativbewerbung, kein „weitere offene Stellen".

## Vorfilterung (Screening)

Fünf Fragen, **eine pro Schritt**, danach die Kontaktdaten (6 Schritte gesamt).

| # | Feld | Frage | Kategorie | Erfüllt bei |
|---|------|-------|-----------|-------------|
| 1 | `ausbildung` | Ausbildung | **Pflicht** | Kfz-Mechatroniker/in, Kfz-Mechaniker/in, Landmaschinenmechaniker/in (bzw. Land- und Baumaschinenmechatroniker/in) |
| 2 | `erfahrung` | Berufserfahrung | **Pflicht** | Erfahrung mit Lkw/Nutzfahrzeugen/Baumaschinen oder Pkw/Landmaschinen – jeweils **inklusive Kfz-Elektrik** |
| 3 | `fuehrung_kunden` | Team, Kunden & Wirtschaftlichkeit | **Pflicht** | Führung, Umgang mit Gewerbekunden und betriebswirtschaftliches Denken – bereits gelebt oder ausdrücklich gewollt |
| 4 | `arbeitsweise` | Arbeitsweise | **Pflicht** | Selbstständig und zuverlässig – und gerne im Team (inkl. technisches Verständnis) |
| 5 | `fuehrerschein_c1` | Führerschein Klasse C1 | optional | C1 oder C/CE (schließt C1 ein) |

**Logik**

- **Pflichtfrage nicht erfüllt** → Bewerbung endet sofort, freundlicher Abschlusshinweis,
  keine weiteren Schritte, **kein Lead an die Lead Table**, keine anderen Stellen.
- **Optionale Frage nicht erfüllt** → Bewerber kommt normal weiter. Die Antwort wird
  übertragen und mit `(nicht erfüllt)` markiert, zusätzlich steht das Kriterium im Feld
  `nicht_erfuellt`.

**Konfiguration** im `<script>` am Seitenende (`var QUESTIONS`). Eine Frage auf optional
stellen: `pflicht:false`. Welche Antwort als „erfüllt" gilt, steht am Radio als `data-ok="1"`.

**AGG:** Es werden nur berufsbezogene Kriterien abgefragt – kein Alter, keine Herkunft,
Gesundheit, Religion oder Familienstand. **Kein Lebenslauf-Upload, keine Dateianhänge.**

## Mobile Laufruhe

Beim Schrittwechsel passiert ausschließlich ein Klassenwechsel. Es gibt **kein**
`window.scrollTo`, **kein** `scrollIntoView`, **kein** `focus()`, keinen Reload und keinen
Hash-Sprung. Der Formularcontainer hat eine feste Mindesthöhe, die in jeder
Media-Query gesetzt bleibt, und liegt über dem höchsten Schritt (gemessen inkl.
Abschluss- und Abbruch-Ansicht):

| Breite | höchster Schritt | feste Mindesthöhe |
|--------|------------------|-------------------|
| ab 761 px (Desktop/Tablet) | 505 px | `--form-min: 506px` |
| 360–760 px (Handys) | 475 px | `--form-min-mobile: 476px` |
| unter 360 px (Altgeräte) | 435 px | `--form-min-xs: 438px` |

Getestet im Browser (Chromium, Touch-Emulation) mit echtem Durchklicken von Frage 1 bis
zur Bestätigung, inkl. einmal „Zurück". Es wird nur getippt, was ohne Scrollen sichtbar
ist, das Testwerkzeug scrollt also nicht nach:

| Gerät / Viewport | scrollY über alle Schritte | Kartenhöhe | Weiter-Button | Karte + Topbar im Bild |
|------------------|----------------------------|-----------|---------------|------------------------|
| iPhone SE 1. Gen · 320 × 568 | konstant | 490 px konstant | fix | ja |
| 360 × 640 | konstant | 532 px konstant | fix | ja |
| Galaxy S8 · 360 × 740 | konstant | 532 px konstant | fix | ja |
| iPhone SE 2/3 · 375 × 667 | konstant | 532 px konstant | fix | ja |
| iPhone 13 · 390 × 844 | konstant | 532 px konstant | fix | ja |
| Pixel 7 · 412 × 915 | konstant | 532 px konstant | fix | ja |
| 414 × 896 | konstant | 532 px konstant | fix | ja |
| Desktop · 1440 × 900 | konstant | 568 px konstant | fix | ja |

Zusätzlich je Gerät 5 K.-o.-Fälle (Frage 1 bis 4): Abbruch-Ansicht erscheint sofort,
kein Sprung, **null** Requests an die Lead Table.

## Lead Table


**Seit 17.12.2026:** Bewerbungen gehen nicht mehr direkt an die Lead Table, sondern zuerst an den Ländle Kompass (Adresse je Stelle in `index.html`, dort unter „Stelle → Einrichtung“ zu sehen). Erst nach der Prüfung im Kompass gehen sie an den Kunden bzw. in die Lead Table. Der Text unten beschreibt die frühere direkte Anbindung.

Webhook (Generic) der Kachel steht in `index.html` unter `WEBHOOK_URL`
(`tableID 6b0ea73be35c69b5f6a99429`, `customerID 6b0561ce532f95d989a4bb64`).

Gesendet wird **nur** bei vollständiger, qualifizierter Bewerbung. K.-o.-Abbrüche
verlassen die Seite nie. Bei einem HTTP-Fehler gibt es bewusst keinen automatischen
zweiten Versuch (sonst droht ein doppelter Lead), der Bewerber sieht einen Hinweis und
kann erneut absenden.

**Feldzuordnung.** Laut Lead Table (Hilfe-Center, „Kampagnen-Mapping") erkennt die Kachel
die Standardfelder **Name, E-Mail, Telefonnummer automatisch**. Alle weiteren Felder
übernimmt der Generic-Webhook so, wie sie ankommen. Sie erscheinen nach dem ersten
Testlead im Mapping und werden dort einmalig zugeordnet:
*Kampagne → Einrichtung → Lead Flow → Mapping* (oder per KI-Mapping, Blitz-Symbol).

Die Feldnamen folgen der Konvention der bestehenden Anbindungen derselben Agentur
(ALWA, Schanbacher): `vorname`, `nachname`, `telefon`, `email`.

Payload – **jedes Feld genau einmal**, Vor- und Nachname getrennt, **kein**
kombiniertes `name` / `fullname` / `vollstaendiger_name` (Lead Table setzt den Namen
selbst aus Vor- und Nachname zusammen; ein zusätzliches Namensfeld stünde doppelt da):

```json
{
  "vorname": "Max",
  "nachname": "Mustermann",
  "telefon": "0151 23456789",
  "email": "max@beispiel.de",
  "stelle": "Werkstattleiter (m/w/d)",
  "ausbildung": "Abgeschlossene Ausbildung als Kfz-Mechatroniker/in oder Kfz-Mechaniker/in",
  "erfahrung": "Erfahrung mit Pkw oder Landmaschinen – inklusive Kfz-Elektrik",
  "fuehrung_kunden": "Ja – genau diesen Schritt in Führung und Kundenkontakt will ich jetzt gehen",
  "arbeitsweise": "Selbstständig und zuverlässig – und gerne im Team",
  "fuehrerschein_c1": "Nein, kein Führerschein Klasse C1 (nicht erfüllt)",
  "nicht_erfuellt": "Führerschein Klasse C1 – optional",
  "datum": "01.12.2026",
  "datenschutz": "Ja (Einwilligung mit Absenden, Art. 6 Abs. 1 lit. a DSGVO)",
  "quelle": "Karriere-Landingpage Hofner Hebetechnik",
  "seite": "https://saviold.github.io/Hofner-Hebetechnik/"
}
```

Sind alle Kriterien erfüllt, steht in `nicht_erfuellt` ein `–`.

## Bildmaterial

| Datei | Herkunft | verwendet für |
|-------|----------|---------------|
| `Hofner_Logo.pdf` | Logo-PDF des Kunden | Quelle |
| `hofner-logo-original.png` | aus dem PDF extrahiert, pixelgleich (1874 × 489) | Creatives, Facebook |
| `hofner-logo-600.png` | proportional verkleinert aus dem Original | Website (Topbar, Hero, Footer) |
| `hofner-logo.png` | Logo von hofner-hebetechnik.de (370 × 100) | Reserve |
| `team-palfinger-clark.jpg` | Kunde | Creative „stelle", Facebook-Titelbild |
| `hero.jpg` | = Team-Foto, web-optimiert | Hero der Website |
| `kran-fernbedienung-team.jpg` | Kunde | Creative „check" |
| `servicewagen-werkstatt.jpg` | Kunde | Creative „werkstatt" |

Das Logo-PDF ist ein „Drucken als PDF" mit eingebettetem Rasterbild (kein Vektor).
`hofner-logo-original.png` ist genau dieses Bild – ohne Neuzeichnen, ohne Farbänderung,
mit weißem Hintergrund. Es steht deshalb überall auf Weiß.

Die Fotos kamen über den Chat und sind 2000 × 1125 px groß. Für die Layouts reicht das,
weil die Fotos in den Creatives nie stärker als 1:1 vergrößert werden. Mit Originalen in
voller Auflösung ließen sich weitere Formate (z. B. Vollbild-Hochformat) bauen.

## Noch zu prüfen

- **Land- und Baumaschinenmechatroniker/in** ist bei Frage 1 als gleichwertig zu
  „Landmaschinenmechaniker" zugelassen (heutige Bezeichnung desselben Ausbildungsberufs).
  Soll das nicht gelten: Option B in `index.html` anpassen.
- **Kontakt im Formular:** `t.hofner@hofner-hebetechnik.de` und `0821 455992-0`
  (so auf der Hofner-Karriereseite angegeben). Footer: `info@hofner-hebetechnik.de`.
- **Analytics-Snippet** am Seitenende (`analytics.laendle-digital.com`,
  `data-website-id="hofner_hebetechnik"`) ist analog zur Referenzseite gesetzt – die ID
  muss dort angelegt sein, sonst bitte anpassen oder entfernen.
- **Canonical/OG-URL** zeigt auf `https://saviold.github.io/Hofner-Hebetechnik/`. Läuft
  die Seite später unter einer eigenen Domain, dort anpassen.

## Creatives (Meta Ads) + Facebook-Seite

Alles in `creatives/`, gerendert mit **einem** Befehl:

```bash
node creatives/build.mjs           # alle Dateien
node creatives/build.mjs --check   # zusätzlich Vorschauen mit Safe-Zones in creatives/.check/
```

Gleiche Farben, gleiche Schrift (Roboto liegt in `creatives/fonts/`, OFL-Lizenz), gleiches
Schrägstreifen-Motiv wie die Website – Creatives, Profil- und Titelbild wirken als ein
Auftritt. Verwendet wird ausschließlich Material aus `bilder/`.

**3 Motive × 2 Formate = 6 Creatives**, alle auf Qualität statt Masse ausgelegt:

| Datei | Ansatz | Foto | CTA |
|-------|--------|------|-----|
| `werkstattleiter-stelle-4x5.png` / `-9x16.png` | Stelle direkt + Zielgruppe benannt | Team vor Palfinger/Clark | In 60 Sekunden bewerben |
| `werkstattleiter-check-4x5.png` / `-9x16.png` | Qualifizierer: „Du kannst mehr als schrauben?" + 3 K.-o.-Kriterien | Kran-Fernbedienung, Team | Dann sollten wir reden |
| `werkstattleiter-werkstatt-4x5.png` / `-9x16.png` | Problem → Lösung: „Führe unsere Werkstatt." | Servicewagen vor der Werkstatt | Jetzt bewerben |

Formate: 4:5 = 1080 × 1350, 9:16 = 1080 × 1920.

- Das Logo steht unten rechts neben dem CTA, nicht auf dem Foto – so verdeckt es nie ein
  Gesicht.
- 9:16: Das Foto beginnt erst bei 170 px, Text und Logo enden 330 px über der Unterkante.
  Profilzeile und CTA-Leiste von Stories/Reels überdecken also nur Deko.
- Der Build bricht ab, wenn ein Text zu lang ist (Überlauf, CTA zu nah) oder ein Bild fehlt.

**Facebook**

| Datei | Format | Aufbau |
|-------|--------|--------|
| `facebook-profilbild.png` | 1080 × 1080 | Original-Logo mittig auf Weiß, rund um den Kreis viel Rand |
| `facebook-titelbild.png` | 1640 × 856 | Team-Foto, Logo + Claim „Wir halten Krane und Stapler am Laufen." in der Sicherheitszone 1092 × 616, unten rechts frei |

**Werbetexte:** `creatives/werbetexte.md` – drei Varianten (Benefit voran · Berufsbild ·
Problem → Lösung), jede mit jedem Creative kombinierbar.

## Creatives mit Absender Fachkräfte Kompass

Die Anzeigen laufen **nicht im Namen von Hofner**, sondern als **Fachkräfte Kompass**
([der-fachkraefte-kompass.com](https://www.der-fachkraefte-kompass.com/)). Fotos und
Stelleninfos sind dieselben, Design und Farben sind die von Fachkräfte Kompass.
Alles liegt in `creatives/fachkraeftekompass/`:

```bash
node creatives/fachkraeftekompass/build.mjs           # alle 9 Creatives
node creatives/fachkraeftekompass/build.mjs --check   # + Safe-Zone-Vorschau (.check/, nicht im Repo)
```

| Datei | Fläche | Motiv |
|-------|--------|-------|
| `fachkraeftekompass-werkstattleiter-stelle-4x5.png` / `-9x16.png` / `-quer.png` | Nachtblau | Team-Foto · „Werkstattleiter (m/w/d) mit eigenem Team." · Karte Weihnachts- & Urlaubsgeld |
| `fachkraeftekompass-werkstattleiter-check-4x5.png` / `-9x16.png` / `-quer.png` | Blau | Kran-Foto · „Du kannst mehr. Zeig es als Werkstattleiter." · 3 Pflichtkriterien |
| `fachkraeftekompass-werkstattleiter-werkstatt-4x5.png` / `-9x16.png` / `-quer.png` | Nachtblau | Servicewagen · „Kein Weiterkommen? Hier führst du die Werkstatt." · Karte Zertifizierte Schulungen |
| Formate | – | 4:5 = 1080 × 1350 · 9:16 = 1080 × 1920 · quer 1,91 : 1 = 1920 × 1005 (Text links, Foto rechts) |
| `logo-fachkraefte-kompass.svg` | – | Original-Logo der Website (Symbol `#marken-logo`), einfarbig |
| `werbetexte.md` | – | 3 Textvarianten aus Sicht von Fachkräfte Kompass |

**Design – alles von der Website übernommen** (`assets/marke.css`, `assets/style.css`):
- Farben: Nachtblau `#0F1B2D`, Blau `#2B59C3`, Hellblau `#7FA2F0` / `#A9C0F6`, Grün `#5BD69A`
  (Punkt der Treffer-Karte)
- Schrift: Plus Jakarta Sans, Headline 800 mit enger Laufweite; zweite Headline-Zeile in
  Hellblau wie im Hero der Website
- Elemente wie auf der Website:
  - Bahn-Kreise mit Punkt
  - Foto mit versetzter Hellblau-Kontur
  - Karte „Neuer Treffer" mit grünem Punkt
  - weiße Info-Karte mit blauem Icon
  - Eyebrow-Pill
  - Haken-Fakten
  - hellblauer bzw. weißer CTA-Button
- Tonalität der Website aufgegriffen: „Du kannst mehr." und „Kein Weiterkommen?" stehen dort
  als Schmerzpunkte bzw. Hero-Varianten.
- Zwei Motive auf Nachtblau, eins auf kräftigem Blau – so unterscheiden sie sich im Feed
  und lassen sich gegeneinander testen.

**Kein Hofner-Logo, kein Firmenname** auf den Creatives. Die Fotos bleiben unverändert.

**Bewusst nicht übernommen:** Versprechen der Website wie „Dein Chef erfährt nichts" oder
„Wir rufen dich an". Die Anzeige führt auf das Bewerbungsformular der Hofner-Karriereseite,
für das diese Zusagen nicht geprüft sind.

**Layout-Automatik.** Das Foto passt seine Höhe an den Text an (wenig Text = großes Foto).
Der Build bricht ab, wenn Text überläuft oder zu breit ist, eine Karte aus dem Bild ragt oder
die Schrift nicht lädt. 9:16: Logo, Text und CTA liegen zwischen 250 px oben und 330 px unten.
