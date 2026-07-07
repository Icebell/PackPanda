import { DefaultListPrefs, EMPTY_PREFS } from './packingData';

const STORAGE_KEY = 'packpanda-default-prefs';

/** Lädt die persönlichen Standardlisten-Voreinstellungen aus dem localStorage. */
export function loadPrefs(): DefaultListPrefs {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { ...EMPTY_PREFS };
    const parsed = JSON.parse(stored) as Partial<DefaultListPrefs>;
    return {
      neverItems: parsed.neverItems ?? [],
      alwaysItems: parsed.alwaysItems ?? [],
      customItems: parsed.customItems ?? [],
    };
  } catch (e) {
    console.error('Fehler beim Laden der Voreinstellungen', e);
    return { ...EMPTY_PREFS };
  }
}

/** Speichert die persönlichen Standardlisten-Voreinstellungen im localStorage. */
export function savePrefs(prefs: DefaultListPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (e) {
    console.error('Fehler beim Speichern der Voreinstellungen', e);
  }
}
