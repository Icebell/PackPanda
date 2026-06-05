import { useState, useEffect } from 'react';
import { TripSetup } from './components/TripSetup';
import { PackingList } from './components/PackingList';
import { TripHistory } from './components/TripHistory';

export type ItemStatus = 'pending' | 'packed' | 'later' | 'not-needed';

export interface PackingItem {
  id: string;
  name: string;
  category: string;
  status: ItemStatus;
  activities: string[];
  weather?: 'cold' | 'warm' | 'rain' | 'all';
  gender?: 'male' | 'female' | 'all';
  transport?: 'car' | 'motorcycle' | 'plane' | 'all';
  quantity?: number;
}

export interface TripData {
  destination: string;
  duration: number;
  startDate?: string;
  endDate?: string;
  activities: string[];
  gender?: 'male' | 'female';
  transport?: 'car' | 'motorcycle' | 'plane';
}

export interface WeatherSnapshot {
  location: { id: number; name: string; country: string; region?: string; latitude: number; longitude: number };
  forecasts: Array<{ date: string; tempMin: number; tempMax: number; weatherCode: number }>;
}

export interface SavedTrip {
  id: string;
  tripData: TripData;
  items: PackingItem[];
  savedAt: string;
  weatherCondition?: 'cold' | 'warm' | 'rain';
  weatherSnapshot?: WeatherSnapshot;
}

type ViewMode = 'setup' | 'packing' | 'history' | 'editing';

export default function App() {
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [currentItems, setCurrentItems] = useState<PackingItem[]>([]);
  const [currentWeatherCondition, setCurrentWeatherCondition] = useState<'cold' | 'warm' | 'rain' | undefined>(undefined);
  const [currentWeatherSnapshot, setCurrentWeatherSnapshot] = useState<WeatherSnapshot | undefined>(undefined);
  const [viewMode, setViewMode] = useState<ViewMode>('setup');
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  const [currentTripId, setCurrentTripId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [viewMode]);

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
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50 dark:from-gray-950 dark:via-cyan-950 dark:to-teal-950 palm-bg">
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
        />
      )}

      {viewMode === 'editing' && tripData && (
        <TripSetup
          onComplete={(data) => {
            setTripData(data);
            setViewMode('packing');
          }}
          initialData={tripData}
          onCancel={() => setViewMode('packing')}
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
