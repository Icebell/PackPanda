import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App, { type SavedTrip } from './App';
import i18n from './i18n';
import { todayIso } from './utils/openMeteo';
import { generatePackingList } from './utils/packingData';

vi.mock('canvas-confetti', () => ({ default: vi.fn() })); // jsdom hat kein Canvas

const storedTrips = (): SavedTrip[] => JSON.parse(localStorage.getItem('packingListTrips') ?? '[]');
const statusOf = (trip: SavedTrip, id: string) => trip.items.find(i => i.id === id)?.status;
const click = (name: string | RegExp) => fireEvent.click(screen.getAllByRole('button', { name })[0]);
const renderApp = () => render(<DndProvider backend={HTML5Backend}><App /></DndProvider>);

const location = { id: 1, name: 'Bern', country: 'Schweiz', latitude: 47, longitude: 7 };
let forecastCode: number | 'offline';
let requests: string[];

function createTrip() {
  click('Frau');
  fireEvent.change(screen.getByLabelText('Reiseziel'), { target: { value: 'Bern' } });
  fireEvent.change(screen.getByLabelText('Reisedauer'), { target: { value: '5' } });
  click('Packliste erstellen');
}

beforeEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage('de');
  forecastCode = 0;
  requests = [];
  window.scrollTo = vi.fn() as typeof window.scrollTo;
  vi.stubGlobal('confirm', () => true);
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  vi.stubGlobal('fetch', async (url: string) => {
    requests.push(new URL(url).hostname);
    if (url.includes('geocoding')) return Response.json({ results: [location] });
    if (forecastCode === 'offline') throw new Error('offline');
    return Response.json({
      daily: { time: ['2026-07-01', '2026-07-02'], temperature_2m_max: [21, 22], temperature_2m_min: [11, 12], weathercode: [forecastCode, forecastCode] },
    });
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Speichern', () => {
  it('speichert eine neue Reise schon ohne Änderung an der Liste', () => {
    renderApp();
    createTrip();
    expect(storedTrips()).toHaveLength(1);
  });

  it('legt für eine unberührte Basisliste ohne Ziel keinen Eintrag an', () => {
    renderApp();
    click(/Ohne Angaben fortfahren/);
    expect(storedTrips()).toHaveLength(0);
    click('Reisepass einpacken');
    expect(storedTrips()).toHaveLength(1);
  });

  it('behält das letzte Häkchen, wenn man die Liste sofort verlässt', () => {
    renderApp();
    createTrip();
    click('Reisepass einpacken');
    click('Neue Reise');
    expect(storedTrips()).toHaveLength(1);
    expect(statusOf(storedTrips()[0], 'passport')).toBe('packed');
  });

  it('speichert bearbeitete Reisedaten sofort', () => {
    renderApp();
    createTrip();
    click('Bearbeiten');
    fireEvent.change(screen.getByLabelText('Reisedauer'), { target: { value: '9' } });
    click('Änderungen speichern');
    expect(storedTrips().map(t => t.tripData.duration)).toEqual([9]);
  });

  it('schliesst die offene Reise, wenn sie gelöscht wird', () => {
    renderApp();
    createTrip();
    click('Bisherige Reisen');
    click('Bern löschen');
    click('Zurück');
    expect(storedTrips()).toHaveLength(0);
    createTrip();
    expect(storedTrips()).toHaveLength(1);
  });
});

describe('Wetter gespeicherter Reisen', () => {
  const store = (endDate?: string) => {
    const tripData = { destination: 'Bern', duration: 2, activities: [], startDate: endDate && '2020-06-01', endDate };
    const trip: SavedTrip = {
      id: '1', savedAt: '2020-01-01T00:00:00Z', tripData, items: generatePackingList(tripData, 'cold'), weatherCondition: 'cold',
      weatherSnapshot: { location, forecasts: [{ date: '2020-06-01', tempMax: 5, tempMin: 1, weatherCode: 0, condition: 'cold' }] },
    };
    localStorage.setItem('packingListTrips', JSON.stringify([trip]));
  };
  const open = async () => {
    renderApp();
    click('Bisherige Reisen');
    await act(async () => click(/^Bern/));
  };

  it('erneuert die Vorhersage ohne neue Ortssuche und hebt Regensachen hervor', async () => {
    store();
    forecastCode = 61;
    await open();
    await waitFor(() => expect(screen.getAllByText('Regen angesagt').length).toBeGreaterThan(0));
    expect(requests).toEqual(['api.open-meteo.com']);
    expect(storedTrips()[0].weatherSnapshot?.forecasts[0].tempMax).toBe(21);
  });

  it('behält offline die gespeicherte Vorhersage', async () => {
    store(todayIso());
    forecastCode = 'offline';
    await open();
    expect(requests).toHaveLength(1);
    expect(screen.getAllByText('5°C').length).toBeGreaterThan(0);
  });

  it('lässt vergangene Reisen unverändert', async () => {
    store('2020-06-02');
    await open();
    expect(requests).toEqual([]);
    expect(storedTrips()[0].savedAt).toBe('2020-01-01T00:00:00Z');
  });
});
