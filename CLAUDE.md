# PackPanda – CLAUDE.md

## Projektübersicht

PackPanda ist eine PWA-Packlisten-App mit Panda-Thema und Schweizerdeutschem Humor. Nutzer erstellen eine Reise (Ziel, Dauer, Aktivitäten, Geschlecht, Transport), erhalten eine personalisierte Packliste und können Items abhaken, verschieben oder deaktivieren.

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
      WeatherForecast.tsx       # Wettervorhersage-Widget
      ThemeToggle.tsx           # Dark/Light Toggle
      PandaCelebration.tsx      # Feier-Animation bei 100%
      PandaIcons.tsx            # SVG Panda-Illustrationen
    types/
      categories.ts             # Kategorien-Konfig, Sortierung, Icons
    utils/
      packingData.ts            # Item-Datenbank + Mengen-Logik
      weatherMock.ts            # Wetter-Mock nach Destination
      openMeteo.ts              # Open-Meteo API-Integration
  styles/
    theme.css                   # CSS-Variablen, palm-bg Pattern, overscroll
    index.css                   # Tailwind-Imports
  main.tsx                      # React-Root mit Providers (DnD, Theme, Toaster)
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
  transport?: 'car' | 'motorcycle' | 'plane' | 'all'
  quantity?: number
}

interface TripData {
  destination: string
  duration: number            // Tage
  startDate?: string
  endDate?: string
  activities: string[]
  gender?: 'male' | 'female'
  transport?: 'car' | 'motorcycle' | 'plane'
}

interface SavedTrip {
  id: string
  tripData: TripData
  items: PackingItem[]
  savedAt: string             // ISO-String
  weatherCondition?: 'cold' | 'warm' | 'rain'
  weatherSnapshot?: WeatherSnapshot
}

type ViewMode = 'setup' | 'packing' | 'history' | 'editing'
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
```

**Auto-Save:** PackingList speichert 1.5s nach jeder User-Interaktion automatisch. `currentTripId` stellt sicher, dass immer derselbe History-Eintrag aktualisiert wird (kein Duplikat).

**Persistenz:** `localStorage["packingListTrips"]` als JSON-Array.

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

### EXTRAS
| Name | Icon | Order |
|---|---|---|
| Unterhaltung | 🎮 | 20 |
| Lebensmittel | 🍎 | 21 |
| Schreibwaren | ✏️ | 22 |
| Sonstiges | 📦 | 23 |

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
- Beide Filter deaktivieren die "Fertig gepackt"-Sortierung

### Motivation-System
- 42 Schweizerdeutsche Panda-Messages (zufällig, mit 3s Cooldown)
- 4 Milestones: first item, 25%, 50%, 75%
- Completion: PandaCelebration-Overlay bei 100%

### Toast-Dauer
Standard: 5500ms. "Nicht benötigt"-Aktionen haben Rückgängig-Button (5000ms).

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

## Entwicklung

```bash
npm run dev      # Entwicklungsserver
npm run build    # Production Build
npm run preview  # Build-Vorschau
```

Keine Tests vorhanden. TypeScript-Check läuft beim Build über Vite.

---

## Bekannte Konventionen

- Kommentare nur bei nicht-offensichtlicher Logik
- Kein externes State-Management (nur React hooks)
- Animationen via `motion.div` mit `layout` prop für Reordering; `layoutId` für cross-position Animationen (To Do's Sektion)
- Swiss German für alle UI-Texte und Panda-Messages
- `hasUserInteracted` Ref verhindert Auto-Save beim initialen Laden
- `onSaveRef` Pattern für stabile Callback-Referenz in Effects
