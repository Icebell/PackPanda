import type { SavedTrip } from '../App';

const STORAGE_KEY = 'packingListTrips';

/** Lädt die gespeicherten Reisen aus dem localStorage. */
export function loadTrips(): SavedTrip[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as SavedTrip[]) : [];
  } catch (e) {
    console.error('Fehler beim Laden der Trips', e);
    return [];
  }
}

/** Speichert die Reisen im localStorage. */
export function storeTrips(trips: SavedTrip[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch (e) {
    console.error('Fehler beim Speichern der Trips', e);
  }
}

/** Ersetzt die Reise mit derselben ID oder fügt sie vorne an, falls es sie noch nicht gibt. */
export function upsertTrip(trips: SavedTrip[], trip: SavedTrip): SavedTrip[] {
  return trips.some(t => t.id === trip.id)
    ? trips.map(t => (t.id === trip.id ? trip : t))
    : [trip, ...trips];
}
