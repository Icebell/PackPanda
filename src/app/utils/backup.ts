import { DefaultListPrefs } from './packingData';
import type { SavedTrip } from '../App';

const BACKUP_VERSION = 1;

export interface BackupFile {
  app: 'packpanda';
  version: number;
  exportedAt: string;
  prefs: DefaultListPrefs;
  trips: SavedTrip[];
}

/** Baut das Backup-Objekt (Standardlisten-Voreinstellungen + gespeicherte Reisen). */
export function buildBackup(prefs: DefaultListPrefs, trips: SavedTrip[], exportedAt: string): BackupFile {
  return { app: 'packpanda', version: BACKUP_VERSION, exportedAt, prefs, trips };
}

/** Löst einen Datei-Download mit dem angegebenen JSON-Inhalt aus. */
export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface ParsedBackup {
  prefs?: DefaultListPrefs;
  trips?: SavedTrip[];
}

/** Liest und validiert eine Backup-Datei. Wirft, wenn nichts Brauchbares enthalten ist. */
export function parseBackup(text: string): ParsedBackup {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object') throw new Error('Ungültige Datei');

  const result: ParsedBackup = {};
  const prefs = (data as Record<string, unknown>).prefs;
  if (prefs && typeof prefs === 'object') {
    const p = prefs as Record<string, unknown>;
    result.prefs = {
      neverItems: Array.isArray(p.neverItems) ? (p.neverItems as string[]) : [],
      alwaysItems: Array.isArray(p.alwaysItems) ? (p.alwaysItems as string[]) : [],
      customItems: Array.isArray(p.customItems) ? (p.customItems as DefaultListPrefs['customItems']) : [],
    };
  }
  const trips = (data as Record<string, unknown>).trips;
  if (Array.isArray(trips)) result.trips = trips as SavedTrip[];

  if (!result.prefs && !result.trips) throw new Error('Keine Daten gefunden');
  return result;
}
