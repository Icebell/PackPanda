# Pack-Panda - Agent Documentation

Diese Dokumentation richtet sich an Menschen und LLMs, die diese Packliste-Webapp verstehen, bearbeiten oder erweitern möchten.

## Projektübersicht

**Pack-Panda** – Eine mobile-optimierte React-Webapp auf Deutsch für intelligente Packlisten. Schlägt Items basierend auf Ziel, Wetter, Dauer, Aktivitäten, Geschlecht und Transport vor.

**Slogan:** "Dein flauschiger Pack-Motivator"

**Technologie-Stack:**
- React 18.3.1 + TypeScript
- Tailwind CSS v4 (Ocean Theme: cyan, teal, emerald)
- Motion/React (Framer Motion) – Animationen
- react-dnd + react-dnd-html5-backend – Drag & Drop
- sonner – Toast-Notifications
- vite-plugin-pwa + workbox – PWA / Offline-Support
- LocalStorage – Persistenz
- Vite als Build-Tool

**Sprache:** Alle UI-Texte auf Deutsch, kein "ß" – immer "ss" schreiben.

## Projektstruktur

```
/
├── public/
│   └── logo.png                # Hauptlogo (transparent); PWA-Icons via scripts/gen-icons.mjs aus art/
├── src/
│   ├── sw.ts                   # Custom Service Worker (workbox injectManifest)
│   ├── main.tsx                # Entry: DndProvider + Toaster + App
│   ├── app/
│   │   ├── App.tsx             # Orchestrator, View-States, LocalStorage
│   │   ├── components/
│   │   │   ├── PandaIcons.tsx      # SVG-Panda-Komponenten (MainPandaLogo, MalePanda, FemalePanda)
│   │   │   ├── TripSetup.tsx       # Reise-Konfiguration
│   │   │   ├── PackingList.tsx     # Hauptansicht + Motivations-Toasts
│   │   │   ├── CategorySection.tsx # Kategorie mit DnD + Kategorie-Toggle
│   │   │   ├── ItemCard.tsx        # Item mit Status, Stückzahl, Drag-Handle
│   │   │   ├── WeatherForecast.tsx # Open-Meteo 7-Tage-Vorschau
│   │   │   ├── TripHistory.tsx     # Gespeicherte Reisen
│   │   │   └── DefaultListEditor.tsx # Standardlisten-Editor (nie/immer/eigene Items)
│   │   ├── types/
│   │   │   └── categories.ts   # Zentrale Kategorien-Definition
│   │   └── utils/
│   │       ├── packingData.ts  # Item-Datenbank (200+ Items)
│   │       ├── openMeteo.ts    # Open-Meteo API (Geocoding + Forecast)
│   │       └── weatherMock.ts  # Fallback-Wetterdaten (Offline/Dev)
│   └── styles/
│       ├── theme.css           # CSS Custom Properties + user-select: none
│       └── fonts.css
├── vite.config.ts              # Vite + VitePWA (injectManifest)
├── index.html                  # PWA Meta-Tags (theme-color, apple-touch-icon)
└── agent.md                    # Diese Datei
```

## Kern-Datenmodell

```typescript
interface PackingItem {
  id: string;
  name: string;
  category: string;
  status: 'pending' | 'packed' | 'later' | 'not-needed';
  activities: string[];            // Leer = immer angezeigt
  weather?: 'cold' | 'warm' | 'rain' | 'all';
  gender?: 'male' | 'female' | 'all';
  transport?: 'car' | 'motorcycle' | 'plane' | 'train' | 'camper' | 'foot' | 'all';
  quantity?: number;               // Default: 1 (undefined = 1)
  linkKey?: string;                // gleicher Key = wird synchron abgehakt (Duplikate)
}

interface TripData {
  destination: string;
  duration: number;
  startDate?: string;
  endDate?: string;
  activities: string[];
  gender?: 'male' | 'female';
  transport?: 'car' | 'motorcycle' | 'plane';
}

interface SavedTrip {
  id: string;
  tripData: TripData;
  items: PackingItem[];
  savedAt: string;
  weatherCondition?: 'cold' | 'warm' | 'rain';
  weatherSnapshot?: WeatherSnapshot;
}
```

LocalStorage-Keys: `packingListTrips` (gespeicherte Reisen), `packpanda-default-prefs` (persönliche Standardlisten-Voreinstellungen: nie/immer/eigene Items).

**Standardliste & Bearbeiten:** `packingData.ts` exportiert `generatePackingList()` (neue Reise), `mergePackingList()` (Bearbeiten ohne Verlust von Gepacktem/Auswahl) und `isItemEligible()`. `DefaultListEditor.tsx` (ViewMode `defaults`) pflegt die Voreinstellungen; `utils/prefs.ts` lädt/speichert sie. PackingList spiegelt den Live-Stand via `onItemsChange` an App zurück.

**Backup:** `utils/backup.ts` (`buildBackup`/`downloadJson`/`parseBackup`) sichert Voreinstellungen + gespeicherte Reisen als JSON-Datei (Export/Import im `DefaultListEditor`). Import ersetzt die Voreinstellungen und merged Reisen per `id`.

## Kategorien-System

**Zentrale Definition:** `src/app/types/categories.ts`

```typescript
interface CategoryConfig {
  name: string;   // z.B. "Kleidung"
  icon: string;   // Emoji
  order: number;  // Sortierung 1–19
  group: 'essentials' | 'wetter' | 'aktivitaeten' | 'transport' | 'extras';
}
```

**Gruppen & Kategorien:**
1. **ESSENTIALS** – Dokumente, Kleidung, Necessaire, Technik, Medikamente
2. **WETTER** – Winter, Sommer
3. **AKTIVITÄTEN** – Business, Ski, Strand, Outdoor, Sport, Wellness, Romantik, Musik
4. **TRANSPORT** – Motorrad, Auto/Roadtrip, Flugzeug
5. **EXTRAS** – Sonstiges + To Do's (Sonderbehandlung)

**Neue Kategorie hinzufügen:**
1. Eintrag in `CATEGORIES` Array in `categories.ts`
2. Items in `packingData.ts` mit `category: 'NeuerName'`
3. Fertig – Icon und Sortierung automatisch.

## Features im Detail

### Smart Filtering
Items werden beim Trip-Start automatisch gefiltert via `useEffect` in `PackingList.tsx`:
```typescript
const isActivityMatch = item.activities.length === 0 ||
  item.activities.some(a => tripData.activities.includes(a));
const isWeatherMatch = !item.weather || item.weather === 'all' ||
  item.weather === weatherCondition;
const isGenderMatch = !item.gender || item.gender === 'all' ||
  item.gender === tripData.gender;
const isTransportMatch = !item.transport || item.transport === 'all' ||
  item.transport === tripData.transport;
```

### Wettervorhersage (Open-Meteo)
- Echtzeit-API via `openMeteo.ts` (Geocoding + Forecast)
- Fallback auf `weatherMock.ts` bei Fehler
- 7-Tage-Vorschau mit WMO-Icons
- Regen-Badge im Header wenn ≥2 Regentage
- Ergebnis bestimmt `weatherCondition` ('cold' | 'warm' | 'rain')

### Motivations-Toasts (sonner)
In `PackingList.tsx` (Konstanten am Dateiende):
- `PANDA_MESSAGES[]` – 25+ zufällige Messages (Schweizerdeutsch, Ironie, Panda-Facts, Urlaub)
- `MILESTONE_MESSAGES{}` – Keys: 'first', '25', '50', '75'
- Trigger: 1. Item, Meilensteine, 35% Zufallschance
- Cooldown: 3s zwischen Messages
- `<Toaster>` in `main.tsx` (position: bottom-center)

### Drag & Drop (react-dnd)
- `DndProvider` mit `HTML5Backend` in `main.tsx`
- `DraggableItem`-Komponente in `CategorySection.tsx` (lokal definiert)
- Reihenfolge lokal in `orderedIds` State pro Kategorie
- Sync via `useEffect` wenn Items extern geändert
- Grip-Handle (`GripVertical`) in `ItemCard.tsx` via `dragHandleRef` Prop
- Nicht-benötigte Items sind nicht draggable

### Stückzahl (quantity)
- `quantity?: number` in `PackingItem`
- `updateItemQuantity()` in `PackingList.tsx`
- Widget in `ItemCard.tsx`: `+` immer sichtbar, `−` + Badge `×N` ab quantity > 1
- Callback-Chain: `PackingList` → `CategorySection` → `ItemCard`

### Kategorie deaktivieren
- `EyeOff`-Button im Kategorie-Header
- Toggle: alle Items → 'not-needed' / zurück → 'pending'
- `toggleCategoryNotNeeded()` in `PackingList.tsx`

### Panda-Icons
`src/app/components/PandaIcons.tsx` – Drei SVG-Komponenten mit radialen Gradients:
- `MainPandaLogo` – Panda mit Strohhut (Ferienhut), Blume, 3D-Effekt
- `MalePanda` – Blauer Cap, Fliege, blaue Wangen
- `FemalePanda` – Schleife, Wimpern, rosa Wangen, Herz

### PWA
- `vite-plugin-pwa` mit `strategies: 'injectManifest'`
- Custom SW: `src/sw.ts` (workbox-precaching + Network-First für Open-Meteo)
- Manifest: Name "Pack-Panda", Theme #0d9488, display: standalone
- Icons: `public/logo.png` + PWA-PNGs, generiert via `scripts/gen-icons.mjs` aus Quellbildern in `art/`
- `registerType: 'autoUpdate'`

## Komponenten-Referenz

### App.tsx
States: `viewMode` (setup/packing/editing/history/defaults), `tripData`, `savedTrips`, `prefs`

### PackingList.tsx
- Sticky Header mit Scroll-Kompression (150px Schwelle)
- 4 Stat-Karten (gepackt/später/offen/todos) mit Farbcodes
- Motivations-Toast-System (`tryShowMotivation`)
- `updateItemStatus`, `updateItemQuantity`, `toggleCategoryNotNeeded`

### CategorySection.tsx
- `orderedIds` State für DnD-Reihenfolge
- `DraggableItem` innere Komponente (useDrag + useDrop)
- Progress Bar + EyeOff-Button im Header
- Kein Status-Sorting mehr – Items in User-Reihenfolge

### ItemCard.tsx
- Optional: `dragHandleRef`, `isDragging`
- Quantity-Widget (+/−, Badge ×N)
- Status: pending/packed/later/not-needed
- `user-select: none` global via theme.css

### WeatherForecast.tsx
- States: loading/ambiguous/not_found/loaded/skipped/error
- `isRainCode()` Hilfsfunktion für Regen-Badge
- `dominantCondition()` aus openMeteo.ts bestimmt Wetterkategorie

## Styling-Regeln

- **Ocean Theme:** Primär cyan-500/teal-500, Gepackt emerald, Später amber, ToDos purple/pink
- **`user-select: none`** global (theme.css), ausser `input` und `textarea`
- **Keine ß-Zeichen** – immer "ss"
- **Mobile-first**, max-w-2xl Container

## Items hinzufügen / bearbeiten

```typescript
// Minimal:
{ id: 'unique-id', name: 'Item', category: 'Kleidung', status: 'pending', activities: [] }

// Mit Filtern:
{
  id: 'beach-towel',
  name: 'Strandtuch',
  category: 'Strand',
  status: 'pending',
  activities: ['beach'],
  weather: 'warm',
  gender: 'all',
}
```

## Build & Deployment

```bash
pnpm run dev    # Dev-Server
pnpm run build  # Production Build (generiert auch SW + Manifest)
```

Build-Output: `dist/` mit `sw.js`, `manifest.webmanifest`, `registerSW.js` und App-Assets.

## Debugging

| Problem | Lösung |
|---------|--------|
| Items falsch gefiltert | `activities`, `weather`, `gender`, `transport` in packingData.ts prüfen |
| LocalStorage leer | `localStorage.getItem('packingListTrips')` in Console |
| DnD funktioniert nicht | `DndProvider` in main.tsx vorhanden? Kein isDisabled? |
| Toast erscheint nicht | Cooldown 3s? `shownMilestonesRef` bereits gesetzt? |
| PWA nicht installierbar | HTTPS nötig (lokal: localhost reicht) |
| Weather API Fehler | Open-Meteo erreichbar? Fallback: weatherMock.ts |

---

**Happy Packing mit Pack-Panda!**
