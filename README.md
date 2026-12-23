# 🐼 Pack-Panda

**Dein kuscheliger Reise-Begleiter** – Eine intelligente Packlisten-App für entspannte Reisevorbereitung.

## Was ist Pack-Panda?

Pack-Panda ist eine mobile-optimierte PWA, die dir hilft, nichts zu vergessen wenn du verreist. Basierend auf Reiseziel, Wetterbedingungen, Dauer, Aktivitäten, Geschlecht und Transportmittel schlägt Pack-Panda automatisch vor, was du einpacken solltest – mit motivierenden Panda-Nachrichten. Die ganze App ist in **7 Sprachen** verfügbar (inkl. Schweizerdeutsch als Original-Ton).

---

## Features ✨

- 🌍 **7 Sprachen** – Schweizerdeutsch, Deutsch, Englisch, Italienisch, Französisch, Griechisch, Japanisch (frei wählbar, inkl. übersetzter Item-Namen & Panda-Sprüche)
- 🎯 **Smart Filtering** – Items werden automatisch nach Aktivitäten, Wetter, Geschlecht und Transport gefiltert
- 🌤️ **Wettervorhersage** – 7-Tage Wettervorschau für dein Reiseziel (Open-Meteo)
- 📋 **24 Kategorien** – Über 250 Items sinnvoll gruppiert
- ✅ **To Do's** – Checkliste für Aufgaben vor der Abreise
- 🕐 **Später-Filter** – Alle auf später verschobenen Items auf einen Blick
- 💾 **Auto-Save** – Packliste wird automatisch 1.5s nach jeder Änderung gespeichert
- ✏️ **Verlustfreies Bearbeiten** – Reisedaten anpassen, ohne bereits Gepacktes/Vorgemerktes oder eigene Items zu verlieren
- ⚙️ **Standardliste bearbeiten** – Items als „nie brauche ich" oder „immer dabei" (z.B. Brille) markieren + permanente eigene Items festlegen
- 💾 **Backup (Export/Import)** – Voreinstellungen & gespeicherte Reisen als Datei sichern und wiederherstellen (übersteht Neuinstallation & Gerätewechsel)
- 🔗 **Verknüpfte Duplikate** – Items, die mehrfach vorkommen (z.B. Powerbank), werden überall gleichzeitig abgehakt
- 📖 **Historie** – Frühere Reisen laden und weiterbearbeiten
- 🌴 **Palm-Pattern** – Sanftes Palmen-Emoji-Hintergrundbild
- 🌙 **Dark Mode** – Vollständige Dark-Mode-Unterstützung
- 📱 **PWA** – Installierbar (eigener „App installieren"-Button inkl. iOS-Anleitung), offline-fähig, mobile-first

---

## Kategorien (24)

### ESSENTIALS
📄 Dokumente · 👔 Kleidung · 🧴 Necessaire · 📱 Technik · 💊 Medikamente

### WETTER
🧥 Winter · ☀️ Sommer

### AKTIVITÄTEN
💼 Business · ⛷️ Ski · 🏖️ Strand · 🥾 Outdoor · ⚽ Sport · 🧘 Wellness · 💑 Romantik · 🎷 Musik · 🥂 Feier

### TRANSPORT
🏍️ Motorrad · 🚗 Auto/Roadtrip · ✈️ Flugzeug · 🚂 Zug

### EXTRAS
🎮 Unterhaltung · 🍎 Lebensmittel · ✏️ Schreibwaren · 📦 Sonstiges

### SPECIAL
✓ To Do's (vor der Abreise)

---

## Aktivitäten (10)

| ID | Label |
|---|---|
| `beach` | 🏖️ Strand |
| `outdoor` | 🥾 Outdoor |
| `business` | 💼 Business |
| `sports` | ⚽ Sport |
| `winter` | ⛷️ Wintersport |
| `city` | 🏛️ Städtetrip |
| `music` | 🎷 Musik / Saxophon |
| `wellness` | 🧘 Wellness |
| `romance` | 💑 Romantik |
| `celebration` | 🥂 Hochzeit / Feier |

---

## Tech Stack

| Bereich | Technologie |
|---|---|
| Framework | React 18 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| Animationen | Motion/React (Framer Motion) |
| Drag & Drop | React-DND |
| Toasts | Sonner (5.5s Standard) |
| Dark Mode | next-themes |
| i18n | i18next + react-i18next (7 Sprachen) |
| PWA | vite-plugin-pwa + Workbox |

---

## Quick Start

```bash
npm run dev      # Entwicklungsserver
npm run build    # Production Build
```

---

## App installieren (PWA)

Pack-Panda lässt sich als App auf dem Home-Bildschirm installieren – per **„App installieren"-Button** (Startbildschirm & Packlisten-Footer):

- **Android / Chrome / Desktop:** Button löst den nativen Installationsdialog aus (`beforeinstallprompt`).
- **iOS / Safari:** kein Auto-Prompt möglich → der Button zeigt eine Anleitung (*Teilen → Zum Home-Bildschirm*).
- Bereits installiert (Standalone-Modus) → Button blendet sich aus.

### Logo & Icons
Quellbilder (Panda-PNGs mit Hintergrund) liegen in `art/` und werden nicht ausgeliefert. [`scripts/gen-icons.mjs`](./scripts/gen-icons.mjs) entfernt den Hintergrund und erzeugt die Assets in `public/`:

| Datei (`public/`) | Zweck |
|---|---|
| `logo.png` | Transparentes Hauptlogo (UI) |
| `panda-male.png`, `panda-female.png`, `panda-couple.png` | Transparente Auswahl-Pandas (Mann / Frau / Paar) |
| `pwa-192x192.png`, `pwa-512x512.png` | Manifest `purpose: any` – nötig für Android-Installierbarkeit |
| `pwa-maskable-512x512.png` | `purpose: maskable` (Marken-Verlauf Mint→Teal→Blau, ~80%-Safe-Zone) |
| `apple-touch-icon.png` | 180×180 für iOS, Logo auf demselben Verlauf (in `index.html` verlinkt) |

Hintergrund-Entfernung: Flood-Fill gated auf hell+neutral (Fell ist warm → bleibt), eingeschlossene Schachbrett-Flächen (Koffergriffe) via Bimodalität + Mindestgrösse, morphologisches Opening + Feather für saubere Kanten. Details siehe [CLAUDE.md](./CLAUDE.md#logo--icons).

**Icons neu generieren** (nach Ersetzen der Quellbilder in `art/`):

```bash
pnpm add -D sharp && node scripts/gen-icons.mjs && pnpm remove sharp
```

`sharp` ist keine feste Dependency – das Skript `scripts/gen-icons.mjs` wird nur ad-hoc damit ausgeführt.

> **Hinweis:** Der native Android-Prompt erscheint nur über **HTTPS** (oder `localhost`) und teils erst nach kurzer Interaktion.

---

## Neue Items / Kategorien hinzufügen

### Item hinzufügen (`src/app/utils/packingData.ts`)

```typescript
{ 
  id: 'unique-id',
  name: 'Item-Name',
  category: 'Kategorie-Name',
  status: 'pending',
  activities: ['beach', 'outdoor'],   // [] = immer sichtbar
  weather: 'warm',                    // 'all' | 'warm' | 'cold' | 'rain'
  gender: 'female',                   // optional: 'male' | 'female' | 'all'
  transport: 'plane',                 // optional: 'car' | 'motorcycle' | 'plane' | 'train' | 'camper' | 'foot'
  linkKey: 'powerbank',               // optional: gleicher Key = wird synchron abgehakt (Duplikate)
}
```

> **Wichtig:** Beim Hinzufügen eines Items/einer Kategorie muss der passende Übersetzungs-Schlüssel in **allen** 7 Locale-Dateien ergänzt werden (`items.<id>` bzw. `categories.<Name>`). Der `Translation`-Typ in `de.ts` erzwingt das – fehlt ein Schlüssel, schlägt `tsc` fehl. Siehe Abschnitt **Sprachen / i18n**.

### Neue Kategorie hinzufügen

1. `src/app/types/categories.ts` – Eintrag in `CATEGORIES[]` mit Name, Icon, Order und Group
2. `src/app/utils/packingData.ts` – Items mit passendem `category`-Feld erstellen
3. `src/app/i18n/locales/*.ts` – `categories.<Name>` in allen Sprachen ergänzen

---

## Sprachen / i18n

Pack-Panda ist über **react-i18next** vollständig mehrsprachig: UI, Item-Namen, Kategorien, Aktivitäten, Transportmittel und die Panda-Sprüche.

| Code | Sprache |
|---|---|
| `gsw` | Schweizerdeutsch (Original-Ton) |
| `de` | Deutsch |
| `en` | English |
| `it` | Italiano |
| `fr` | Français |
| `el` | Ελληνικά |
| `ja` | 日本語 |

- **Sprachwahl:** Globus-Dropdown im Header (Packliste & Startseite). Auswahl wird in `localStorage["packpanda-lang"]` gespeichert; sonst Browser-Sprache, Fallback `de`. `de-CH`/`gsw`-Browser landen automatisch auf Schweizerdeutsch.
- **Locale-Dateien:** `src/app/i18n/locales/<code>.ts`. `de.ts` ist die Referenz und definiert per `export type Translation = typeof de` die Form – jede andere Sprache wird als `Translation` typisiert, sodass `tsc` fehlende oder überzählige Schlüssel meldet.
- **Items & Kategorien** werden über ihre stabile `id` bzw. den deutschen Kategorie-Namen übersetzt (Helfer in `src/app/i18n/helpers.ts`). Gespeicherte Trips und Custom-Items (`custom-*`) behalten ihren gespeicherten Namen als Fallback.
- **Datum/Wochentag** folgt der Sprache (`dateLocale()`), Tage-/Reisen-Zählungen nutzen i18next-Pluralisierung.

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

## Lizenz

Pack-Panda steht unter der [MIT-Lizenz](./LICENSE): Du darfst den Code frei verwenden, musst aber den Copyright-Vermerk und den Lizenztext beibehalten. Verwendete Daten, Bilder und Vorlagen stehen in [ATTRIBUTIONS.md](./ATTRIBUTIONS.md).

---

## Entwickler-Dokumentation

Ausführliche technische Dokumentation: **[CLAUDE.md](./CLAUDE.md)**

---

**Pack-Panda wünscht dir eine gute Reise! 🐼🎒✈️**
