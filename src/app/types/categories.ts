export interface CategoryConfig {
  name: string;
  icon: string;
  order: number;
  group: 'essentials' | 'wetter' | 'aktivitaeten' | 'transport' | 'extras';
}

export const CATEGORIES: CategoryConfig[] = [
  // ESSENTIALS
  { name: 'Dokumente', icon: '📄', order: 1, group: 'essentials' },
  { name: 'Kleidung', icon: '👔', order: 2, group: 'essentials' },
  { name: 'Necessaire', icon: '🧴', order: 3, group: 'essentials' },
  { name: 'Technik', icon: '📱', order: 4, group: 'essentials' },
  { name: 'Medikamente', icon: '💊', order: 5, group: 'essentials' },

  // WETTER
  { name: 'Winter', icon: '🧥', order: 6, group: 'wetter' },
  { name: 'Sommer', icon: '☀️', order: 7, group: 'wetter' },

  // AKTIVITÄTEN
  { name: 'Business', icon: '💼', order: 8, group: 'aktivitaeten' },
  { name: 'Ski', icon: '⛷️', order: 9, group: 'aktivitaeten' },
  { name: 'Strand', icon: '🏖️', order: 10, group: 'aktivitaeten' },
  { name: 'Outdoor', icon: '🥾', order: 11, group: 'aktivitaeten' },
  { name: 'Sport', icon: '⚽', order: 12, group: 'aktivitaeten' },
  { name: 'Wellness', icon: '🧘', order: 13, group: 'aktivitaeten' },
  { name: 'Romantik', icon: '💑', order: 14, group: 'aktivitaeten' },
  { name: 'Musik', icon: '🎷', order: 15, group: 'aktivitaeten' },
  { name: 'Feier', icon: '🥂', order: 16, group: 'aktivitaeten' },
  // TRANSPORT
  { name: 'Motorrad', icon: '🏍️', order: 17, group: 'transport' },
  { name: 'Auto/Roadtrip', icon: '🚗', order: 18, group: 'transport' },
  { name: 'Camper', icon: '🚐', order: 19, group: 'transport' },
  { name: 'Flugzeug', icon: '✈️', order: 20, group: 'transport' },
  { name: 'Zug', icon: '🚂', order: 21, group: 'transport' },
  { name: 'Zu Fuss', icon: '🚶', order: 22, group: 'transport' },

  // EXTRAS
  { name: 'Unterhaltung', icon: '🎮', order: 23, group: 'extras' },
  { name: 'Lebensmittel', icon: '🍎', order: 24, group: 'extras' },
  { name: 'Schreibwaren', icon: '✏️', order: 25, group: 'extras' },
  { name: 'Sonstiges', icon: '📦', order: 26, group: 'extras' },

  // SPECIAL (nicht in regulärer Liste)
  { name: 'To Do\'s', icon: '✓', order: 0, group: 'essentials' },
];

export const CATEGORY_GROUPS = {
  essentials: 'ESSENTIALS',
  wetter: 'WETTER',
  aktivitaeten: 'AKTIVITÄTEN',
  transport: 'TRANSPORT',
  extras: 'EXTRAS',
} as const;

// Helper functions
export function getCategoryIcon(categoryName: string): string {
  return CATEGORIES.find(c => c.name === categoryName)?.icon || '📦';
}

export function getCategoryOrder(categoryName: string): number {
  return CATEGORIES.find(c => c.name === categoryName)?.order || 999;
}

export function getCategoryGroup(categoryName: string): string | undefined {
  return CATEGORIES.find(c => c.name === categoryName)?.group;
}

export function sortCategoriesByOrder(categoryNames: string[]): string[] {
  return [...categoryNames].sort((a, b) => getCategoryOrder(a) - getCategoryOrder(b));
}
