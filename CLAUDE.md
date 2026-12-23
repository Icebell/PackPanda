# PackPanda – CLAUDE.md

## Projektübersicht

PackPanda ist eine PWA-Packlisten-App mit Panda-Thema und Schweizerdeutschem Humor. Nutzer erstellen eine Reise (Ziel, Dauer, Aktivitäten, Geschlecht, Transport), erhalten eine personalisierte Packliste und können Items abhaken, verschieben oder deaktivieren. Die App ist über react-i18next in 7 Sprachen verfügbar (siehe Abschnitt **Internationalisierung (i18n)**).

---

## Tech Stack

| Bereich | Technologie |
|---|---|
| Framework | React 18 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| Animation | Motion/React (Framer Motion) |
| Drag & Drop | React-DND + HTML5Backend |
| Toasts | Sonner |
| Dark Mode | next-themes |
| i18n | i18next + react-i18next + i18next-browser-languagedetector |
| PWA | vite-plugin-pwa + Workbox |
| Icons | Lucide React |

---

## Dateistruktur

```
src/
  app/
    App.tsx                    # Root-Komponente, zentrale State-Verwaltung
    components/
      PackingList.tsx           # Haupt-Packliste (grösste Komponente)
      CategorySection.tsx       # Kategorie-Accordion mit Drag & Drop
      ItemCard.tsx              # Einzelnes Packlist-Item
      TripSetup.tsx             # Reise-Erstellungsformular
      TripHistory.tsx           # Gespeicherte Reisen
      DefaultListEditor.tsx     # Editor für die persönliche Standardpackliste (nie/immer/eigene Items)
      WeatherForecast.tsx       # Wettervorhersage-Widget
      ThemeToggle.tsx           # Dark/Light Toggle
      LanguageSelector.tsx      # Sprachwahl-Dropdown (Globus)
      InstallButton.tsx         # PWA-Installation (beforeinstallprompt + iOS-Anleitung)
      PandaCelebration.tsx      # Feier-Animation bei 100%
      PandaIcons.tsx            # Panda-Logos als <img> (PNGs aus public/, siehe PWA & Icons)
    i18n/
      index.ts                  # i18next-Init, Detector, dateLocale(), Sprachliste
      helpers.ts                # getItemName / getCategoryName / getActivityLabel ...
      locales/
        de.ts                   # Referenz-Locale, definiert den `Translation`-Typ
        gsw.ts, en.ts, it.ts, fr.ts, el.ts, ja.ts   # weitere Sprachen
    types/
      categories.ts             # Kategorien-Konfig, Sortierung, Icons
    utils/
      packingData.ts            # Item-Datenbank + Mengen-Logik + generatePackingList/mergePackingList/isItemEligible
      prefs.ts                  # Laden/Speichern der Standardlisten-Voreinstellungen (localStorage)
      backup.ts                 # Export/Import einer Backup-Datei (Voreinstellungen + Reisen als JSON)
      trips.ts                  # Laden/Speichern der gespeicherten Reisen (localStorage), upsertTrip
      season.ts                 # Jahreszeit am Reiseziel (Herbst/Winter → Winterkachel)
      weatherMock.ts            # Wetter-Mock nach Destination
      openMeteo.ts              # Open-Meteo API-Integration
  styles/
    theme.css                   # CSS-Variablen, palm-bg Pattern, overscroll
    index.css                   # Tailwind-Imports
  main.tsx                      # React-Root mit Providers (DnD, Theme, Toaster); importiert i18n
```

---

## Datentypen (App.tsx)

```typescript
type ItemStatus = 'pending' | 'packed' | 'later' | 'not-needed'

interface PackingItem {
  id: string
  name: string
  category: string
  status: ItemStatus
  activities: string[]        // Aktivitäten-Filter
  weather?: 'cold' | 'warm' | 'rain' | 'all'
  gender?: 'male' | 'female' | 'all'
  transport?: 'car' | 'motorcycle' | 'plane' | 'train' | 'camper' | 'foot' | 'all'
  quantity?: number
  linkKey?: string            // Items mit gleichem linkKey werden synchron abgehakt (Duplikate)
}

interface TripData {
  destination: string
  duration: number            // Tage
  startDate?: string
  endDate?: string
  activities: string[]
  gender?: 'male' | 'female' | 'couple'
  transport?: 'car' | 'motorcycle' | 'plane' | 'train'
}

interface SavedTrip {
  id: string
  tripData: TripData
  items: PackingItem[]
  savedAt: string             // ISO-String
  weatherCondition?: 'cold' | 'warm' | 'rain'
  weatherSnapshot?: WeatherSnapshot
}

type ViewMode = 'setup' | 'packing' | 'history' | 'editing' | 'defaults'
```

---

## App-State (App.tsx)

```typescript
tripData: TripData | null
currentItems: PackingItem[]
currentWeatherCondition: 'cold' | 'warm' | 'rain' | undefined
currentWeatherSnapshot: WeatherSnapshot | undefined
viewMode: ViewMode
savedTrips: SavedTrip[]
currentTripId: string | null   // Für upsert statt neuen Eintrag
prefs: DefaultListPrefs        // persönliche Standardlisten-Voreinstellungen (siehe unten)
```

**Auto-Save:** PackingList speichert jede Änderung **sofort** (keine Verzögerung, sonst geht beim Verlassen die letzte Änderung verloren). Neue Reisen mit Ziel werden schon beim Erstellen gespeichert, die Basisliste ohne Angaben erst nach der ersten Änderung. Bearbeitete Reisedaten speichert `App` direkt. `currentTripId` wird beim Erstellen vergeben, `upsertTrip` verhindert Duplikate. Wird die offene Reise in der Historie gelöscht, wird sie geschlossen.

**Live-Sync (`onItemsChange`):** PackingList spiegelt bei **jeder** Änderung den aktuellen Stand (Items + Wetter + Vorhersage) sofort an `App.currentItems` zurück. Dadurch hat „Bearbeiten" immer den Live-Stand und verliert keine Auswahl/Status mehr (siehe **Bearbeiten ohne Datenverlust**).

**Persistenz:** `localStorage["packingListTrips"]` (Trips) und `localStorage["packpanda-default-prefs"]` (Voreinstellungen, via `utils/prefs.ts`) als JSON.

---

## Kategorien (categories.ts)

### ESSENTIALS
| Name | Icon | Order |
|---|---|---|
| Dokumente | 📄 | 1 |
| Kleidung | 👔 | 2 |
| Necessaire | 🧴 | 3 |
| Technik | 📱 | 4 |
| Medikamente | 💊 | 5 |

### WETTER
| Name | Icon | Order |
|---|---|---|
| Winter | 🧥 | 6 |
| Sommer | ☀️ | 7 |

### AKTIVITÄTEN
| Name | Icon | Order |
|---|---|---|
| Business | 💼 | 8 |
| Ski | ⛷️ | 9 |
| Strand | 🏖️ | 10 |
| Outdoor | 🥾 | 11 |
| Sport | ⚽ | 12 |
| Wellness | 🧘 | 13 |
| Romantik | 💑 | 14 |
| Musik | 🎷 | 15 |
| Feier | 🥂 | 16 |

### TRANSPORT
| Name | Icon | Order |
|---|---|---|
| Motorrad | 🏍️ | 17 |
| Auto/Roadtrip | 🚗 | 18 |
| Flugzeug | ✈️ | 19 |
| Zug | 🚂 | 20 |

### EXTRAS
| Name | Icon | Order |
|---|---|---|
| Unterhaltung | 🎮 | 21 |
| Lebensmittel | 🍎 | 22 |
| Schreibwaren | ✏️ | 23 |
| Sonstiges | 📦 | 24 |

**Spezial:** `To Do's` (✓, order: 0) – separat gerendert, nicht in der regulären Kategorieliste.

---

## Aktivitäten (TripSetup.tsx)

| ID | Label | Icon |
|---|---|---|
| beach | Strand | 🏖️ |
| outdoor | Outdoor | 🥾 |
| business | Business | 💼 |
| sports | Sport | ⚽ |
| winter | Wintersport | ⛷️ |
| city | Städtetrip | 🏛️ |
| music | Musik / Saxophon | 🎷 |
| wellness | Wellness | 🧘 |
| romance | Romantik <3 | 💑 |
| celebration | Hochzeit / Feier | 🥂 |

---

## Item-Mengen (packingData.ts)

Items deren Anzahl mit der Reisedauer skaliert:

| Item-ID | Faktor | Max | Extra |
|---|---|---|---|
| socks | 1×/Tag | 13 | +2 |
| underwear | 1×/Tag | 13 | +2 |
| bras | 0.5×/Tag | 7 | – |
| tshirts | 1×/Tag | 10 | – |
| pants | 0.34×/Tag | 5 | – |

Formel: `Math.max(1, Math.min(Math.round(duration × factor) + extra, max))`

---

## PackingList – Wichtige Features

### Item-Sortierung innerhalb Kategorien
`pending` → `later` → `packed` (gepackte und später-Items rutschen nach unten, animiert via `motion.div layout`)

### Kategorie-Sortierung
1. Aktive in-progress Kategorien (Gruppen-Divider: ESSENTIALS, WETTER, etc.)
2. To Do's (wenn alle erledigt → rutscht nach unten via `layoutId="todos-section"`)
3. Fertig gepackte Kategorien (Divider "Fertig gepackt")
4. Nicht benötigte Kategorien (eigener Abschnitt)

### Auto-Collapse
`CategorySection` klappt automatisch zu wenn alle aktiven Items gepackt sind – ausser während Suche oder Später-Filter aktiv.

### Header-Verhalten
- Sticky Header klappt beim Scrollen (> 150px) zu kompakter Ansicht
- Kompakte Ansicht: Destination + Tage, Stats-Punkte, Progress Bar (grün+gelb)
- "Aufklappen" öffnet Header manuell; klappt erst wieder zu beim nächsten Runterscrollen
- Scroll zurück nach oben → kein automatisches Aufklappen

### Suche & Filter
- Freitext-Suche: filtert Items, klappt Kategorien auf, deaktiviert Auto-Collapse
- Später-Filter (Clock-Button mit Zahl): zeigt nur `status === 'later'` Items, klappt Kategorien auf
- „Nicht benötigt"-Filter (`hideNotNeededItems`): blendet `not-needed`-Items in Kategorien aus
- „Gepackt ausblenden"-Filter (`hidePackedItems`): blendet `packed`-Items aus und versteckt die „Fertig gepackt"-Sektion (greift nicht bei aktiver Suche/Später-Filter)
- Such- und Später-Filter deaktivieren die "Fertig gepackt"-Sortierung

### Motivation-System
- Panda-Messages (zufällig, mit 3s Cooldown) – pro Sprache aus `panda.messages` im aktiven Locale (`t('panda.messages', { returnObjects: true })`)
- 4 Milestones: first item, 25%, 50%, 75% (`panda.milestones.*`)
- Completion: PandaCelebration-Overlay bei 100% (`panda.completion`)

### To Do's – Sortierung
`filteredTodoItems` sortiert offene → erledigte (`packed`) → nicht-relevante (`not-needed`) – abgehakte und deaktivierte To Do's rutschen animiert (`motion.div layout`) nach unten.

### Toast-Dauer
Standard: 5500ms. "Nicht benötigt"-Aktionen haben Rückgängig-Button (5000ms).

---

## Generierung, Bearbeiten & Standardliste

### Zentrale Helfer (`packingData.ts`)
- `isItemEligible(item, tripData, weather, prefs)` – zentrale Eignungslogik (Aktivität/Wetter/Geschlecht/Transport + Voreinstellungen). `never` blendet immer aus, `always` blendet immer ein.
- `generatePackingList(tripData, weather, prefs)` – frische Liste für eine neue Reise (inkl. permanenter eigener Items aus den Voreinstellungen). PackingList ruft dies bei leerer Initialliste.
- `mergePackingList(existing, tripData, weather, prefs)` – Merge beim **Bearbeiten**.

### Winter- oder Sommerkachel
- **Herbst/Winter (Sep–Feb) ⇒ immer `cold`**, unabhängig von Vorhersage und Regen. Massgebend ist das Startdatum, ohne Datum der aktuelle Monat (`utils/season.ts`).
- Auf der Südhalbkugel sind die Monate gespiegelt; Orte unter 30° Breite gelten als ganzjährig warm. Solange der Ort nicht bekannt ist, gilt die Nordhalbkugel (`getWeatherMock`).
- Im Frühling/Sommer entscheidet die Vorhersage (`conditionForLocation`).
- `applyWeatherChange` passt die Liste an, wenn die Vorhersage eintrifft oder Ziel/Datum bearbeitet werden. Nur Items im bisherigen Standardzustand wechseln.

### Bearbeiten ohne Datenverlust
Beim Speichern der bearbeiteten Reisedaten (`App`, ViewMode `editing`) wird `mergePackingList` auf den Live-Stand (`currentItems`, via `onItemsChange` immer aktuell) angewendet. Regel **„immer behalten"** (kein Konflikt-Dialog):
- `packed` / `later` bleiben **immer** aktiv (nie Verlust von Gepacktem/Vorgemerktem).
- `not-needed` bleibt deaktiviert (ausser als „immer dabei" markiert).
- Nur unangetastete `pending`-Items werden nach neuer Eignung neu bewertet.
- Eigene Items (`custom-*`) gehen nie verloren. Unangetastete (`pending`) werden aber `not-needed`, wenn ihre Kategorie nicht mehr zur Reise passt (`isCategoryRelevant`). Von Hand in eine schon vorher unpassende Kategorie gelegte Items bleiben aktiv.
- Mengen skalierender Items werden auf die neue Dauer aktualisiert.

### Vorhersage gespeicherter Reisen
Beim Öffnen zeigt `WeatherForecast` die gespeicherte Vorhersage und erneuert sie im Hintergrund am gespeicherten Ort (ohne neue Ortssuche). Offline bleibt die alte stehen, vergangene Reisen (`endDate` vor heute) werden nicht erneuert. Ist Regen angesagt (`isRainExpected`), markiert `ItemCard` die offenen `RAIN_ITEMS` (Regenjacke, Schirm, …).

### Eigene Reihenfolge
Massgebend ist die Reihenfolge im `items`-Array. `CategorySection` sortiert während des Ziehens lokal (`orderedIds`) und meldet das Ergebnis beim Loslassen via `onReorder` → `reorderItems`. `mergePackingList` behält die Reihenfolge beim Bearbeiten.

### Verknüpfte Duplikate (`linkKey`)
Items, die an mehreren Orten vorkommen (z.B. Powerbank in *Technik* und *Zug*), teilen sich einen `linkKey`. `updateItemStatus` propagiert den Status auf alle Items mit gleichem `linkKey` (deaktivierte werden nicht wiederbelebt). Aktuelle Keys: `powerbank`, `ebook`, `luggage-lock`, `blister-plaster`, `water-bottle`.

### Standardlisten-Editor (`DefaultListEditor.tsx`)
Erreichbar via Button auf dem Startbildschirm (`TripSetup`, `onShowDefaults`), ViewMode `defaults`.
- **Nie** (`neverItems`): Item erscheint nie in neuen Listen.
- **Immer** (`alwaysItems`): Item erscheint immer (z.B. Brille), unabhängig von Aktivität/Wetter.
- **Eigene Dauer-Items** (`customItems`): permanente Items (Name + Kategorie), in jeder neuen Liste enthalten. Aktiv nur, wenn ihre Kategorie zur Reise passt (`isCategoryRelevant`: mind. ein Katalog-Item der Kategorie ist geeignet), sonst `not-needed`.
- Persistenz: `localStorage["packpanda-default-prefs"]` (`DefaultListPrefs`, `utils/prefs.ts`). Änderungen werden sofort gespeichert.
- UI-Strings unter `ui.defaults.*` in allen 7 Locales.

### Backup: Export/Import (`utils/backup.ts`)
Im Standardlisten-Editor („Sichern & Wiederherstellen"). `localStorage` überlebt App-Updates, wird aber bei Deinstallation/Gerätewechsel/Datenlöschung entfernt – daher ein datei-basiertes Backup ohne Server.
- **Export:** `buildBackup(prefs, trips, exportedAt)` → `downloadJson('packpanda-backup-<YYYY-MM-DD>.json', …)`. Enthält `prefs` **und** alle gespeicherten Reisen.
- **Import:** `parseBackup(text)` validiert die Datei; `App.handleImportBackup` ersetzt die Voreinstellungen und **merged** Reisen per `id` (Upsert, löscht nichts). Feedback via Sonner-Toast (`ui.defaults.importSuccess/importError`).

---

## Hintergrund & Styling

### Palm-Emoji-Pattern (theme.css)
```css
.palm-bg {
  background-image:
    url("...🌴 SVG..."),              /* Vordergrund: Palmen-Emojis */
    linear-gradient(to bottom right, ...);  /* Hintergrund: Gradient */
  background-repeat: repeat, no-repeat;
  background-size: 120px 120px, 100% 100%;
}
```
Light Mode Gradient: `#dbeafe → #cffafe → #ccfbf1` (blue-100 → cyan-100 → teal-100)
Dark Mode Gradient: `#111827 → #164e63 → #134e4a` (gray-900 → cyan-900 → teal-900)

Palmen-Opacity: 0.18 in beiden Modi.

**Wichtig:** Tailwind `bg-gradient-*` Klassen auf demselben Element überschreiben `background-image` aus CSS-Klassen (beide setzen `background-image`). Gradient immer in der `.palm-bg` CSS-Klasse definieren, nicht via Tailwind.

### Komponenten-Hintergründe
`PackingList` und `TripHistory` verwenden `bg-transparent` damit der App-Gradient durchscheint. Cards haben eigenes `bg-white dark:bg-gray-800`.

### Nicht benötigte Kategorien
`isDisabled` setzt `opacity-60` nur auf einen inneren `<div>`, nicht auf den äusseren Container – so bleibt der weisse Card-Hintergrund sichtbar (nicht transparent).

---

## Internationalisierung (i18n)

Die App ist über **react-i18next** vollständig mehrsprachig – inkl. UI, Item-Namen, Kategorien, Aktivitäten, Transportmittel und Panda-Sprüche.

### Sprachen
| Code | Sprache |
|---|---|
| `gsw` | Schweizerdeutsch (Original-Ton) |
| `de` | Deutsch |
| `en` | English |
| `it` | Italiano |
| `fr` | Français |
| `el` | Ελληνικά |
| `ja` | 日本語 |

### Aufbau
- **Init:** `src/app/i18n/index.ts` – initialisiert i18next, Detector-Reihenfolge `localStorage["packpanda-lang"]` → Browser → Fallback `de`. `de-CH`/`gsw`-Browser werden auf `gsw` umgeleitet. `useSuspense: false` (Ressourcen sind gebündelt). Wird in `main.tsx` via `import "./app/i18n"` geladen.
- **Locales:** `src/app/i18n/locales/<code>.ts`. Struktur pro Datei: `langName`, `ui`, `categoryGroups`, `categories`, `activities`, `transport`, `items`, `panda` (`completion`, `milestones`, `messages[]`).
- **Typ-Sicherheit:** `de.ts` ist die Referenz und exportiert `export type Translation = typeof de` (**ohne `as const`** – sonst würden Literale erzwungen). Alle anderen Locales sind als `const x: Translation` typisiert → fehlende/überzählige Schlüssel ⇒ `tsc`-Fehler.
- **Helfer** (`src/app/i18n/helpers.ts`):
  - `getItemName(t, item)` – übersetzt via `items.<id>`; `custom-*`-Items und unbekannte IDs fallen auf `item.name` zurück (wichtig für gespeicherte Trips).
  - `getCategoryName(t, name)` / `getCategoryGroupLabel(t, group)` / `getActivityLabel(t, id)`.
- **Datum/Zahlen:** `dateLocale()` (aus `i18n/index.ts`) liefert die BCP-47-Locale (`de-CH`, `en-GB`, `ja-JP`, …) für `toLocaleDateString`. Tage/Reisen nutzen i18next-Pluralisierung (`day_one`/`day_other`, `tripsSaved_*`).
- **Sprachwahl:** `LanguageSelector.tsx` (Globus-Dropdown) im Header von `PackingList` und `TripSetup`.

### Schlüssel-Konventionen
- Items: `items.<item-id>` (z.B. `items.passport`).
- Kategorien: `categories.<deutscher Name>` – der deutsche Name bleibt der **interne Schlüssel** (Items gruppieren weiterhin danach), nur die Anzeige wird übersetzt.
- Interpolation `{{name}}`, `{{count}}`, `{{destination}}` etc. – escaping ist deaktiviert (`escapeValue: false`).

### Item/Kategorie hinzufügen → Übersetzung pflegen
Neue Items/Kategorien brauchen einen Eintrag in **allen 7** Locale-Dateien (`items.<id>` bzw. `categories.<Name>`), sonst schlägt `tsc` fehl.

---

## PWA & Icons

Konfiguriert über `vite-plugin-pwa` in `vite.config.ts` (`strategies: 'injectManifest'`, SW-Quelle `src/sw.ts`, `registerType: 'autoUpdate'`).

### Logo & Icons
Das Panda-Logo basiert auf fotorealistischen PNGs. **Quellbilder** (mit neutral-grauem / Schachbrett-Hintergrund) liegen in `art/` und werden **nicht** ausgeliefert:

| Quelle (`art/`) | Verwendung |
|---|---|
| `panda-logo.png` | Hauptlogo → `public/logo.png` + alle PWA-Icons |
| `maennlich.png` | Mann-Auswahl → `public/panda-male.png` |
| `weiblich.png` | Frau-Auswahl → `public/panda-female.png` |
| `paar.png` | Paar-Auswahl → `public/panda-couple.png` |

`scripts/gen-icons.mjs` entfernt den Hintergrund und erzeugt die ausgelieferten Assets in `public/`:

| Datei (`public/`) | Zweck |
|---|---|
| `logo.png` | Transparentes Hauptlogo (512×512), genutzt von `MainPandaLogo` |
| `panda-male.png` / `panda-female.png` / `panda-couple.png` | Transparente Auswahl-Pandas (320×320), `MalePanda` / `FemalePanda` / `CouplePanda` |
| `pwa-192x192.png` / `pwa-512x512.png` | Manifest-Icons `purpose: any` – **nötig für Android/Chrome-Installierbarkeit** (sonst feuert `beforeinstallprompt` nicht) |
| `pwa-maskable-512x512.png` | `purpose: maskable` – Logo in der ~80%-Safe-Zone auf vollflächigem **Marken-Verlauf** (Mint→Teal→Blau, diagonal, sanfter Glow) |
| `apple-touch-icon.png` | 180×180, Logo flach auf demselben Verlauf – iOS ignoriert Transparenz/SVG; verlinkt in `index.html` (`<link rel="apple-touch-icon">`) |

Die UI-Komponenten [`PandaIcons.tsx`](src/app/components/PandaIcons.tsx) (`MainPandaLogo` / `MalePanda` / `FemalePanda` / `CouplePanda`) rendern diese PNGs als `<img>` (gleiche `size`-API wie zuvor).

**Wichtig:** Die PNGs müssen in `manifest.icons`, `includeAssets` **und** `injectManifest.globPatterns` (enthält `png`) stehen, sonst werden sie nicht präge-cached.

### Hintergrund-Entfernung (`gen-icons.mjs`)
Die Quellbilder sind weisse Pandas auf neutral-grauem / Schachbrett-Hintergrund. Der Hintergrund wird per Flood-Fill entfernt, das auf **hell + neutral** (`R≈G≈B`) gated ist – das Panda-Fell ist leicht *warm* (`R>B`), der Fill stoppt also am Motiv (frisst kein weisses Fell/Wangen weg). *Eingeschlossene* Hintergrund-Flächen (Lücken in den Koffergriffen) werden ebenfalls entfernt – unterschieden von neutral-hellen Fell-Stellen über zwei Kriterien: (1) **Bimodalität** der Helligkeit – das Schachbrett hat zwei klare Töne (~242/254 ⇒ bimodal), glattes Fell (Wangen) ist unimodal; (2) **Mindestgrösse** (`HOLE_MIN`) – die Griff-Lücken sind gross (≥772 px), kleine Glanzlichter auf Nase/Augen (≤172 px) bleiben so erhalten. Danach: morphologisches **Opening** (`OPEN`) glättet ausgefranste Fell-Kanten und füllt dünne Hintergrund-Kerben (z.B. unter der Hutkrempe), ein 2px-Feather killt den hellen Rand.

### Icons neu generieren
Quellbild(er) in `art/` ersetzen, dann:
```bash
pnpm add -D sharp && node scripts/gen-icons.mjs && pnpm remove sharp
```
`sharp` ist **keine** feste Dependency – das Skript [`scripts/gen-icons.mjs`](scripts/gen-icons.mjs) wird nur ad-hoc damit ausgeführt. (Bei deutlich anderen Quellbildern ggf. die Schwellwerte `MINBRIGHT`/`MAXCHROMA`/`BIMODAL_MIN`/`HOLE_MIN` im Skript anpassen.)

### Installation in der App
- `InstallButton.tsx` (Startbildschirm + PackingList-Footer): fängt `beforeinstallprompt` (Android/Desktop) ab und löst beim Klick den nativen Dialog aus.
- iOS/Safari feuert kein Event → der Button zeigt stattdessen eine Anleitung (Teilen → Zum Home-Bildschirm).
- Versteckt sich automatisch im Standalone-Modus (bereits installiert).

---

## Entwicklung

```bash
npm run dev      # Entwicklungsserver
npm run build    # Production Build
npm run preview  # Build-Vorschau
npm test         # Tests (Vitest)
```

Tests liegen als `*.test.ts(x)` neben dem Code (Vitest + Testing Library) und laufen in `.github/workflows/test.yml` bei jedem Pull Request. **`vite build` nutzt esbuild und prüft KEINE Typen.** Für einen echten Type-Check (und damit die i18n-Vollständigkeitsgarantie) `tsc` separat ausführen – TypeScript ist nicht als Dependency installiert, daher z.B. `npx -p typescript tsc --noEmit`. (Vorbestehende Typfehler ohne i18n-Bezug: `canvas-confetti`-Typen, `sw.ts`, `WeatherSnapshot`-Prop in `PackingList`.)

---

## Versionen & Releases

Jeder Merge auf `main` veröffentlicht automatisch eine neue Patch-Version nach [SemVer](https://semver.org/lang/de/) (`.github/workflows/docker-image.yml`): Git-Tag `vX.Y.Z`, Docker-Image und GitHub-Release mit Änderungsliste. Die erste Version ist `1.0.0`.

| Image-Tag | Bedeutung |
|---|---|
| `ghcr.io/icebell/packpanda:X.Y.Z` | Feste Version, wird nie überschrieben – für Deployments und Renovate |
| `ghcr.io/icebell/packpanda:latest` | Immer der neueste Stand |
| `ghcr.io/icebell/packpanda:<commit-sha>` | Image zu einem bestimmten Commit |

**Minor oder Major:** *Actions → Build and publish Docker image → Run workflow* auf `main` und `minor` bzw. `major` wählen. Das baut den aktuellen Stand unter der neuen Version.

**Massgebend ist der höchste Git-Tag** (`scripts/next-version.sh`), nicht `version` in `package.json`. Schlägt nur der Build fehl, reicht *Re-run failed jobs*, die Version bleibt dann gleich.

---

## Lizenz & Quellenangaben

- Der Code steht unter der MIT-Lizenz (`LICENSE`). Quellen von Daten, Bildern und Vorlagen stehen in `ATTRIBUTIONS.md`.
- `scripts/third-party-licenses.ts` schreibt bei jedem Build `third-party-licenses.txt` (`ATTRIBUTIONS.md` + Lizenztexte aller ausgelieferten Pakete), verlinkt auf dem Startbildschirm. Hat ein neues Paket keinen Lizenztext, schlägt der Build fehl.
- Der Hinweis auf Open-Meteo und GeoNames in `WeatherForecast` ist Pflicht (CC BY 4.0) und muss überall stehen, wo Wetterdaten sichtbar sind.

---

## Bekannte Konventionen

- Kommentare nur bei nicht-offensichtlicher Logik
- Kein externes State-Management (nur React hooks); i18next hält den Sprachzustand
- Animationen via `motion.div` mit `layout` prop für Reordering; `layoutId` für cross-position Animationen (To Do's Sektion)
- **Keine hartcodierten UI-Texte** – alles über `t()` aus den Locale-Dateien (siehe **Internationalisierung (i18n)**). Schweizerdeutsch ist der Original-Ton, lebt aber im `gsw`-Locale
- `hasUserInteracted` Ref unterscheidet echte Änderungen vom initialen Laden (Feier-Animation, Speichern der Basisliste)
- `onSaveRef` Pattern für stabile Callback-Referenz in Effects
