# 🐼 Pack-Panda

**Dein kuscheliger Reise-Begleiter** – Eine intelligente Packlisten-App für entspannte Reisevorbereitung.

## Was ist Pack-Panda?

Pack-Panda ist eine mobile-optimierte PWA, die dir hilft, nichts zu vergessen wenn du verreist. Basierend auf Reiseziel, Wetterbedingungen, Dauer, Aktivitäten, Geschlecht und Transportmittel schlägt Pack-Panda automatisch vor, was du einpacken solltest – mit motivierenden Panda-Nachrichten auf Schweizerdeutsch.

---

## Features ✨

- 🎯 **Smart Filtering** – Items werden automatisch nach Aktivitäten, Wetter, Geschlecht und Transport gefiltert
- 🌤️ **Wettervorhersage** – 7-Tage Wettervorschau für dein Reiseziel (Open-Meteo)
- 📋 **23 Kategorien** – Über 250 Items sinnvoll gruppiert
- ✅ **To Do's** – Checkliste für Aufgaben vor der Abreise
- 🕐 **Später-Filter** – Alle auf später verschobenen Items auf einen Blick
- 💾 **Auto-Save** – Packliste wird automatisch 1.5s nach jeder Änderung gespeichert
- 📖 **Historie** – Frühere Reisen laden und weiterbearbeiten
- 🌴 **Palm-Pattern** – Sanftes Palmen-Emoji-Hintergrundbild
- 🌙 **Dark Mode** – Vollständige Dark-Mode-Unterstützung
- 📱 **PWA** – Installierbar, offline-fähig, mobile-first

---

## Kategorien (23)

### ESSENTIALS
📄 Dokumente · 👔 Kleidung · 🧴 Necessaire · 📱 Technik · 💊 Medikamente

### WETTER
🧥 Winter · ☀️ Sommer

### AKTIVITÄTEN
💼 Business · ⛷️ Ski · 🏖️ Strand · 🥾 Outdoor · ⚽ Sport · 🧘 Wellness · 💑 Romantik · 🎷 Musik · 🥂 Feier

### TRANSPORT
🏍️ Motorrad · 🚗 Auto/Roadtrip · ✈️ Flugzeug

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
| PWA | vite-plugin-pwa + Workbox |

---

## Quick Start

```bash
npm run dev      # Entwicklungsserver
npm run build    # Production Build
```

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
  transport: 'plane',                 // optional: 'car' | 'motorcycle' | 'plane'
}
```

### Neue Kategorie hinzufügen

1. `src/app/types/categories.ts` – Eintrag in `CATEGORIES[]` mit Name, Icon, Order und Group
2. `src/app/utils/packingData.ts` – Items mit passendem `category`-Feld erstellen

---

## Entwickler-Dokumentation

Ausführliche technische Dokumentation: **[CLAUDE.md](./CLAUDE.md)**

---

**Pack-Panda wünscht dir eine gute Reise! 🐼🎒✈️**
