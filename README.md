# 🐼 Pack-Panda

**Dein kuscheliger Reise-Begleiter** - Eine intelligente Packlisten-App für entspannte Reisevorbereitung.

![Pack-Panda Logo](🐼)

## Was ist Pack-Panda?

Pack-Panda ist eine mobile-optimierte Webapp, die dir hilft, nichts zu vergessen wenn du verreist. Basierend auf deinem Reiseziel, Wetter, Dauer und geplanten Aktivitäten schlägt Pack-Panda automatisch vor, was du einpacken solltest.

### Features ✨

- 🎯 **Smart Filtering** - Items werden automatisch basierend auf Wetter & Aktivitäten vorgeschlagen
- 🌤️ **Wettervorhersage** - 7-Tage Wettervorschau für dein Reiseziel
- 📋 **Kategorisiert** - Über 200 Items in 19 sinnvoll gruppierten Kategorien
- ✅ **To Do's** - Checkliste für Aufgaben vor der Abreise
- 💾 **Speichern** - Deine Packlisten werden lokal gespeichert
- 🎨 **Ocean Theme** - Entspanntes Strand-Design in Cyan & Teal
- 📱 **Mobile First** - Optimiert für dein Smartphone

## Tech Stack

- **React 18.3.1** + TypeScript
- **Tailwind CSS v4** - Utility-first CSS
- **Motion** (Framer Motion) - Flüssige Animationen
- **LocalStorage** - Persistente Datenspeicherung
- **Vite** - Blitzschnelles Development

## Projekt-Struktur

```
src/
├── app/
│   ├── components/     # React Komponenten
│   ├── types/         # TypeScript Types & Kategorien
│   └── utils/         # Item-Datenbank & Wetter-Mock
├── styles/            # CSS & Theme
└── index.css          # Tailwind Imports
```

## Kategorien

Pack-Panda organisiert deine Items in logische Gruppen:

### ESSENTIALS
- 📄 Dokumente
- 👔 Kleidung  
- 🧴 Necessaire
- 📱 Technik
- 💊 Medikamente

### WETTER
- 🧥 Winter
- ☀️ Sommer

### AKTIVITÄTEN
- 💼 Business
- ⛷️ Ski
- 🏖️ Strand
- 🥾 Outdoor
- ⚽ Sport
- 🧘 Wellness
- 💑 Romantik
- 🎷 Musik
- 🏍️ Motorrad
- 🚗 Roadtrip

### EXTRAS
- 📦 Sonstiges
- 💡 Vorschläge

## Für Entwickler

Ausführliche Dokumentation findest du in:
- **[agent.md](./agent.md)** - Komplette Entwickler-Dokumentation
- **[CATEGORIES.md](./CATEGORIES.md)** - Alle Items & Kategorien

### Quick Start

Die App läuft automatisch in Figma Make - kein Setup nötig!

### Neue Kategorie hinzufügen

1. `src/app/types/categories.ts` - Kategorie-Config hinzufügen
2. `src/app/utils/packingData.ts` - Items mit der Kategorie erstellen
3. Fertig! 🎉

### Neue Items hinzufügen

```typescript
{
  id: 'unique-id',
  name: 'Item-Name',
  category: 'Kategorie-Name',
  status: 'pending',
  activities: ['beach', 'outdoor'],  // optional
  weather: 'warm'  // 'all' | 'warm' | 'cold' | 'rain'
}
```

## Aktivitäten

Pack-Panda kennt diese Aktivitäten:

- 🏖️ `beach` - Strand
- 🥾 `outdoor` - Outdoor
- 💼 `business` - Business
- ⚽ `sports` - Sport
- ⛷️ `winter` - Ski/Wintersport
- 🏛️ `city` - Städtetrip
- 🎷 `music` - Musik/Saxophon
- 🏍️ `motorcycle` - Motorrad
- 🧘 `wellness` - Wellness
- 💑 `romance` - Romantik
- 🚗 `roadtrip` - Roadtrip/Auto

## Sprache

Alle Texte sind in **Deutsch** und verwenden "ss" statt "ß".

## Lizenz

Erstellt mit ❤️ und Claude Sonnet 4.5

---

**Pack-Panda wünscht dir eine gute Reise! 🐼🎒✈️**
