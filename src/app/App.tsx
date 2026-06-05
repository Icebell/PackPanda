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

export interface SavedTrip {
  id: string;
  tripData: TripData;
  items: PackingItem[];
  savedAt: string;
}

type ViewMode = 'setup' | 'packing' | 'history' | 'editing';

export default function App() {
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [currentItems, setCurrentItems] = useState<PackingItem[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('setup');
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);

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

  const saveCurrentTrip = (items: PackingItem[]) => {
    if (!tripData) return;

    const newTrip: SavedTrip = {
      id: Date.now().toString(),
      tripData,
      items,
      savedAt: new Date().toISOString(),
    };

    const updatedTrips = [newTrip, ...savedTrips];
    setSavedTrips(updatedTrips);
    localStorage.setItem('packingListTrips', JSON.stringify(updatedTrips));
  };

  const loadTrip = (trip: SavedTrip) => {
    setTripData(trip.tripData);
    setCurrentItems(trip.items);
    setViewMode('packing');
  };

  const deleteTrip = (tripId: string) => {
    const updatedTrips = savedTrips.filter(t => t.id !== tripId);
    setSavedTrips(updatedTrips);
    localStorage.setItem('packingListTrips', JSON.stringify(updatedTrips));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
      <main>
      {viewMode === 'setup' && (
        <TripSetup
          onComplete={(data) => {
            setTripData(data);
            setCurrentItems([]);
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
          onReset={() => {
            setTripData(null);
            setCurrentItems([]);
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
