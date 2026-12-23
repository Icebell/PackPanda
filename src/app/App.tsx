import { useState, useEffect } from 'react';
import { TripSetup } from './components/TripSetup';
import { PackingList } from './components/PackingList';
import { TripHistory } from './components/TripHistory';
import { DefaultListEditor } from './components/DefaultListEditor';
import { applyWeatherChange, mergePackingList, DefaultListPrefs, EMPTY_PREFS } from './utils/packingData';
import { loadPrefs, savePrefs } from './utils/prefs';
import { ParsedBackup } from './utils/backup';
import { getWeatherMock } from './utils/weatherMock';
import type { GeoLocation, DailyForecast } from './utils/openMeteo';

export type ItemStatus = 'pending' | 'packed' | 'later' | 'not-needed';

export interface PackingItem {
  id: string;
  name: string;
  category: string;
  status: ItemStatus;
  activities: string[];
  weather?: 'cold' | 'warm' | 'rain' | 'all';
  gender?: 'male' | 'female' | 'all';
  transport?: 'car' | 'motorcycle' | 'plane' | 'train' | 'camper' | 'foot' | 'all';
  quantity?: number;
  /** Items mit demselben linkKey werden beim Abhaken synchron aktualisiert (z.B. Powerbank an zwei Orten). */
  linkKey?: string;
}

export interface TripData {
  destination: string;
  duration: number;
  startDate?: string;
  endDate?: string;
  activities: string[];
  gender?: 'male' | 'female' | 'couple';
  transport?: 'car' | 'motorcycle' | 'plane' | 'train' | 'camper' | 'foot';
}

export interface WeatherSnapshot {
  location: GeoLocation;
  forecasts: DailyForecast[];
}

export interface SavedTrip {
  id: string;
  tripData: TripData;
  items: PackingItem[];
  savedAt: string;
  weatherCondition?: 'cold' | 'warm' | 'rain';
  weatherSnapshot?: WeatherSnapshot;
}

type ViewMode = 'setup' | 'packing' | 'history' | 'editing' | 'defaults';

export default function App() {
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [currentItems, setCurrentItems] = useState<PackingItem[]>([]);
  const [currentWeatherCondition, setCurrentWeatherCondition] = useState<'cold' | 'warm' | 'rain' | undefined>(undefined);
  const [currentWeatherSnapshot, setCurrentWeatherSnapshot] = useState<WeatherSnapshot | undefined>(undefined);
  const [viewMode, setViewMode] = useState<ViewMode>('setup');
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  const [currentTripId, setCurrentTripId] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<DefaultListPrefs>(EMPTY_PREFS);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [viewMode]);

  // Persönliche Standardlisten-Voreinstellungen beim Start laden
  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  const updatePrefs = (next: DefaultListPrefs) => {
    setPrefs(next);
    savePrefs(next);
  };

  // Backup importieren: Voreinstellungen ersetzen, Reisen per ID zusammenführen (nichts löschen).
  const handleImportBackup = (data: ParsedBackup) => {
    if (data.prefs) updatePrefs(data.prefs);
    if (data.trips && data.trips.length) {
      setSavedTrips(prev => {
        const byId = new Map(prev.map(trip => [trip.id, trip]));
        for (const trip of data.trips!) byId.set(trip.id, trip);
        const merged = [...byId.values()].sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
        localStorage.setItem('packingListTrips', JSON.stringify(merged));
        return merged;
      });
    }
  };

  // Live-Stand aus der PackingList spiegeln, damit "Bearbeiten" nie etwas verliert.
  const handleItemsChange = (items: PackingItem[], weatherCondition?: 'cold' | 'warm' | 'rain') => {
    setCurrentItems(items);
    if (weatherCondition) setCurrentWeatherCondition(weatherCondition);
  };

  // Lade gespeicherte Trips beim Start
  useEffect(() => {
    const stored = localStorage.getItem('packingListTrips');
    if (stored) {
      try {
        setSavedTrips(JSON.parse(stored));
      } catch (e) {
        console.error('Fehler beim Laden der Trips', e);
      }
    }
  }, []);

  const saveCurrentTrip = (items: PackingItem[], weatherCondition?: 'cold' | 'warm' | 'rain', weatherSnapshot?: WeatherSnapshot) => {
    if (!tripData) return;

    const tripId = currentTripId ?? Date.now().toString();
    const trip: SavedTrip = {
      id: tripId,
      tripData,
      items,
      savedAt: new Date().toISOString(),
      weatherCondition,
      weatherSnapshot,
    };

    const updatedTrips = currentTripId
      ? savedTrips.map(t => t.id === currentTripId ? trip : t)
      : [trip, ...savedTrips];

    setSavedTrips(updatedTrips);
    setCurrentTripId(tripId);
    localStorage.setItem('packingListTrips', JSON.stringify(updatedTrips));
  };

  const loadTrip = (trip: SavedTrip) => {
    setTripData(trip.tripData);
    setCurrentItems(trip.items);
    setCurrentWeatherCondition(trip.weatherCondition);
    setCurrentWeatherSnapshot(trip.weatherSnapshot);
    setCurrentTripId(trip.id);
    setViewMode('packing');
  };

  const deleteTrip = (tripId: string) => {
    const updatedTrips = savedTrips.filter(t => t.id !== tripId);
    setSavedTrips(updatedTrips);
    localStorage.setItem('packingListTrips', JSON.stringify(updatedTrips));
  };

  return (
    <div className="min-h-screen palm-bg">
      <main>
      {viewMode === 'setup' && (
        <TripSetup
          onComplete={(data) => {
            setTripData(data);
            setCurrentItems([]);
            setCurrentTripId(null);
            setViewMode('packing');
          }}
          onShowHistory={() => setViewMode('history')}
          onShowDefaults={() => setViewMode('defaults')}
        />
      )}

      {viewMode === 'editing' && tripData && (
        <TripSetup
          onComplete={(data) => {
            // Bestehende Auswahl/Status erhalten und mit neuen Reisedaten zusammenführen.
            let items = currentItems;
            let weather = currentWeatherCondition;
            const sameDestination = data.destination === tripData.destination;
            if (!sameDestination || data.startDate !== tripData.startDate) {
              // Anderes Ziel/Datum: Jahreszeit neu bestimmen und die Vorhersage neu laden lassen.
              const latitude = sameDestination ? currentWeatherSnapshot?.location.latitude : undefined;
              weather = getWeatherMock(data.destination, data.startDate, latitude).condition;
              items = applyWeatherChange(items, tripData, currentWeatherCondition, weather, prefs);
              setCurrentWeatherCondition(weather);
              setCurrentWeatherSnapshot(undefined);
            }
            setCurrentItems(mergePackingList(items, data, weather, prefs, tripData));
            setTripData(data);
            setViewMode('packing');
          }}
          initialData={tripData}
          onCancel={() => setViewMode('packing')}
        />
      )}

      {viewMode === 'defaults' && (
        <DefaultListEditor
          prefs={prefs}
          onChange={updatePrefs}
          onBack={() => setViewMode(tripData ? 'packing' : 'setup')}
          savedTrips={savedTrips}
          onImport={handleImportBackup}
        />
      )}

      {viewMode === 'packing' && tripData && (
        <PackingList
          tripData={tripData}
          initialItems={currentItems}
          initialWeatherCondition={currentWeatherCondition}
          initialWeatherSnapshot={currentWeatherSnapshot}
          onReset={() => {
            setTripData(null);
            setCurrentItems([]);
            setCurrentWeatherCondition(undefined);
            setCurrentWeatherSnapshot(undefined);
            setCurrentTripId(null);
            setViewMode('setup');
          }}
          onEdit={() => setViewMode('editing')}
          onSave={saveCurrentTrip}
          onShowHistory={() => setViewMode('history')}
          prefs={prefs}
          onItemsChange={handleItemsChange}
        />
      )}

      {viewMode === 'history' && (
        <TripHistory
          trips={savedTrips}
          onLoadTrip={loadTrip}
          onDeleteTrip={deleteTrip}
          onBack={() => setViewMode(tripData ? 'packing' : 'setup')}
        />
      )}
      </main>
    </div>
  );
}
