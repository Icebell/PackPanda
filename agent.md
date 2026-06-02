# Pack-Panda 🐼 - Agent Documentation

Diese Dokumentation richtet sich an Menschen und LLMs, die diese Packliste-Webapp verstehen, bearbeiten oder erweitern möchten.

## Projektübersicht

**Pack-Panda** - Eine mobile-optimierte React-Webapp in deutscher Sprache für intelligente Packlisten bei Reisen. Die App schlägt Items basierend auf Ziel, Wetter, Dauer und Aktivitäten vor.

**Technologie-Stack:**
- React 18.3.1 + TypeScript
- Tailwind CSS v4 (ocean/beach Theme: cyan, turquoise, teal)
- Motion/React (Framer Motion) für Animationen
- LocalStorage für Persistenz
- Vite als Build-Tool

**Sprache:** Alle UI-Texte in Deutsch, keine ß-Zeichen (immer "ss" verwenden)

## Projektstruktur

```
/workspaces/default/code/
├── src/
│   ├── app/
│   │   ├── App.tsx              # Haupt-Orchestrator, View-Management
│   │   ├── components/          # React Komponenten
│   │   │   ├── TripSetup.tsx    # Reise-Konfiguration
│   │   │   ├── PackingList.tsx  # Hauptansicht Packliste
│   │   │   ├── CategorySection.tsx  # Kategorie mit Items
│   │   │   ├── ItemCard.tsx     # Einzelnes Item (forwardRef!)
│   │   │   ├── WeatherForecast.tsx  # 7-Tage Wettervorschau
│   │   │   └── TripHistory.tsx  # Gespeicherte Reisen
│   │   ├── types/
│   │   │   └── categories.ts    # ZENTRALE Kategorien-Definition
│   │   └── utils/
│   │       ├── packingData.ts   # Item-Datenbank (200+ Items)
│   │       └── weatherMock.ts   # Mock-Wetterdaten
│   ├── styles/
│   │   ├── theme.css            # CSS Custom Properties
│   │   └── fonts.css            # Font Imports
│   └── index.css                # Tailwind Imports
├── CATEGORIES.md                # Dokumentation aller Items
└── agent.md                     # Diese Datei
```

## Kernkonzepte

### 1. Kategorien-System (WICHTIG!)

**Zentrale Definition:** `src/app/types/categories.ts`

Alle Kategorien werden hier mit Namen, Icon, Reihenfolge und Gruppe definiert:

```typescript
export interface CategoryConfig {
  name: string;        // z.B. "Kleidung"
  icon: string;        // z.B. "👔"
  order: number;       // Sortierreihenfolge (1-19)
  group: 'essentials' | 'wetter' | 'aktivitaeten' | 'extras';
}
```

**Gruppen:**
1. **ESSENTIALS** - Dokumente, Kleidung, Necessaire, Technik, Medikamente
2. **WETTER** - Winter, Sommer
3. **AKTIVITÄTEN** - Business, Ski, Strand, Outdoor, Sport, Wellness, Romantik, Musik, Motorrad, Roadtrip
4. **EXTRAS** - Sonstiges, Vorschläge

**Neue Kategorie hinzufügen:**
1. Eintrag in `CATEGORIES` Array in `categories.ts`
2. Items in `packingData.ts` mit `category: "NeuerName"` erstellen
3. Fertig! Icons und Sortierung automatisch übernommen

### 2. Item-Status

Jedes PackingItem hat einen Status:
- `pending` - Noch zu packen (Standard)
- `packed` - Gepackt (grüner Hintergrund)
- `later` - Später einpacken (oranger Hintergrund)
- `not-needed` - Nicht benötigt (grauer Hintergrund)

### 3. Smart Filtering

Items werden automatisch als `pending` oder `not-needed` markiert basierend auf:

**Weather Matching:**
```typescript
weather: 'all' | 'warm' | 'cold' | 'rain'
```

**Activity Matching:**
```typescript
activities: string[]  // z.B. ['beach', 'outdoor']
```

Logik in `PackingList.tsx` (useEffect):
```typescript
const isActivityMatch = item.activities.length === 0 || 
  item.activities.some(a => tripData.activities.includes(a));
const isWeatherMatch = !item.weather || item.weather === 'all' || 
  item.weather === weather.condition;
```

### 4. To Do's Section

Spezielle Kategorie für Aufgaben vor der Abreise:
- Erscheint ganz oben
- Per Default zugeklappt
- Eigener Statistik-Counter (offene To Do's)
- Items können als "nicht relevant" markiert werden (X-Button)
- Lila/Rosa Design zur Unterscheidung

### 5. LocalStorage Persistenz

**Speicher-Format:**
```typescript
interface SavedTrip {
  id: string;              // UUID
  tripData: TripData;      // Destination, Dauer, Aktivitäten
  items: PackingItem[];    // Alle Items mit Status
  savedAt: string;         // ISO timestamp
}
```

Gespeichert unter: `localStorage.getItem('savedTrips')`

## Komponenten-Details

### App.tsx
- **States:** `view` (setup/packing/editing/history), `tripData`, `savedTrips`
- **View Management:** Wechsel zwischen verschiedenen Ansichten
- **LocalStorage:** Load/Save von Trips

### TripSetup.tsx
- Dual-Mode: Datum-Auswahl ODER Tage-Anzahl
- Aktivitäten-Auswahl (11 Aktivitäten)
- Validierung vor onComplete

### PackingList.tsx
- **Sticky Header:** Komprimiert beim Scrollen (Hysterese 150px/30px)
- **Stats:** Gepackt, Später, Offen + To Do's
- **Gruppierung:** Visuelle Trenner zwischen Kategorien-Gruppen
- **Global Expand/Collapse:** Button für alle Kategorien

### CategorySection.tsx
- **Klickbarer Header:** Toggle einzelne Kategorie
- **useEffect:** Sync mit globalem expandAll
- **Progress Bar:** Visueller Fortschritt
- **Add Custom Item:** Formular für eigene Items
- **Sortierung:** pending → later → packed, dann not-needed

### ItemCard.tsx
- **WICHTIG:** Verwendet `React.forwardRef()` für AnimatePresence
- **Buttons:** Check (packed), Clock (later), X (not-needed), Trash (custom)
- **Motion:** Animationen beim Toggle

### WeatherForecast.tsx
- Mock-Daten aus `weatherMock.ts`
- 7 Tage Vorschau mit Icons
- Saisonale Temperatur-Anpassung

## Styling

### Tailwind v4
- **Theme:** Ocean/Beach (cyan-500, teal-500, emerald-500)
- **Custom Properties:** In `theme.css` definiert
- **Responsive:** Mobile-first Design
- **Keine Config:** Tailwind v4 braucht keine tailwind.config.js

### Farbschema
- Primär: Cyan/Teal Gradienten
- Gepackt: Emerald/Teal
- Später: Amber/Orange
- To Do's: Purple/Pink
- Disabled: Gray

### Animationen
- **Layout Animationen:** Motion's layout prop
- **Transitions:** 200-300ms für smooth feel
- **Scroll:** requestAnimationFrame für Performance

## Häufige Aufgaben

### Neue Kategorie hinzufügen
1. `src/app/types/categories.ts`:
   ```typescript
   { name: 'NeueKategorie', icon: '🎯', order: 20, group: 'aktivitaeten' }
   ```
2. `src/app/utils/packingData.ts`: Items mit `category: 'NeueKategorie'` erstellen
3. `CATEGORIES.md`: Dokumentation ergänzen

### Neue Aktivität hinzufügen
1. `TripSetup.tsx`: ACTIVITIES Array erweitern
2. `packingData.ts`: Items mit dieser Activity taggen
3. `CATEGORIES.md`: Aktivitäten-Mapping aktualisieren

### Neues Item hinzufügen
```typescript
{
  id: 'unique-id',
  name: 'Item-Name',
  category: 'Kategorie-Name',  // Muss in categories.ts existieren
  status: 'pending',
  activities: ['beach', 'outdoor'],  // Optional, leer = immer
  weather: 'warm',  // 'all' | 'warm' | 'cold' | 'rain'
}
```

### Header Verhalten ändern
`PackingList.tsx` - Scroll Handler:
- `isScrolled` Hysterese: 150px (runter) / 30px (hoch)
- Kompakter Modus: Reduzierte Padding, inline Stats

### Kategorie-Icons ändern
`src/app/types/categories.ts` - `CATEGORIES` Array, `icon` Property

## Wichtige Regeln

### ✅ DO's
- Immer "ss" statt "ß"
- forwardRef für Komponenten mit AnimatePresence
- type="button" für Buttons in Forms
- Zentrale Kategorien-Definition nutzen
- Mobile-first denken
- Konsistente Farben (Ocean Theme)

### ❌ DON'Ts
- Keine ß-Zeichen
- Keine verschachtelten Buttons
- Keine direkten Icon-Mappings (nutze categories.ts)
- Keine hardcoded Kategorien-Reihenfolge
- Keine git commits ohne Aufforderung
- Keine .env oder credentials committen

## Debugging

### Kategorien klappen nicht auf/zu
- Check: CategorySection hat klickbaren Button-Header
- Check: useEffect synct mit expandAll
- Check: isLocalExpanded State vorhanden

### Items falsch gefiltert
- Check: activities Array in packingData.ts
- Check: weather Property korrekt
- Check: TripData enthält richtige activities

### LocalStorage Probleme
- Console: `localStorage.getItem('savedTrips')`
- Clear: `localStorage.removeItem('savedTrips')`
- Format: Array von SavedTrip Objekten

### Animationen ruckeln
- Check: forwardRef in ItemCard
- Check: key prop bei map()
- Check: AnimatePresence mode="popLayout"

## Testing

**Manuell testen:**
1. Dev Server starten (automatisch in Figma Make)
2. Neue Reise erstellen mit verschiedenen Aktivitäten
3. Items packen/später/nicht-benötigt markieren
4. Kategorien auf-/zuklappen (einzeln + global)
5. Custom Items hinzufügen/löschen
6. Reise speichern & laden
7. To Do's abhaken & als irrelevant markieren
8. Scrollen (Header komprimiert?)

**Edge Cases:**
- 0 Tage Reise
- Keine Aktivitäten gewählt
- Alle Items gepackt (Konfetti-Message)
- LocalStorage voll
- Sehr lange Reise (> 30 Tage)

## Performance

- **Lazy Loading:** Keine - App ist klein
- **Memoization:** useMemo für Stats, Categories
- **Virtual Scroll:** Nicht nötig (max ~200 Items)
- **requestAnimationFrame:** Für Scroll Handler

## Deployment

**Figma Make:**
- Automatisches Deployment
- Kein Build-Command nötig
- Vite Dev Server läuft automatisch

**Hinweis:** NICHT `vite build` oder `npm run build` ausführen!

## Troubleshooting

| Problem | Lösung |
|---------|--------|
| Kategorien falsche Reihenfolge | Check `order` in categories.ts |
| Icons fehlen | Check CATEGORIES Array in categories.ts |
| Gruppen-Trenner an falscher Stelle | Check `group` Property in categories.ts |
| To Do's erscheinen doppelt | Check Filter in categoriesWithActive |
| Header flackert beim Scrollen | Hysterese erhöhen (150/30px) |

## Kontakt & Hilfe

- GitHub Issues: https://github.com/anthropics/claude-code/issues (für Claude Code Feedback)
- Projekt erstellt mit: Claude Sonnet 4.5
- Figma Make: https://www.figma.com/make

## Changelog

**Wichtige Änderungen:**
- 2026-06: Kategorien zentralisiert in types/categories.ts
- 2026-06: To Do's als separate Section mit X-Button
- 2026-06: Kategorien-Gruppen mit visuellen Trennern
- 2026-06: Neue Kategorien: Sommer, Business, Ski
- 2026-06: Fix für Category auf-/zuklappen

---

**Happy Coding mit Pack-Panda! 🐼🎒✈️**
