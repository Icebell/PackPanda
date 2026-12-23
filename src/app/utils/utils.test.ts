import { describe, expect, it } from 'vitest';
import type { PackingItem, SavedTrip, TripData } from '../App';
import { isRainExpected, type DailyForecast } from './openMeteo';
import { applyWeatherChange, generatePackingList, mergePackingList, reorderItems } from './packingData';
import { upsertTrip } from './trips';

const trip: TripData = { destination: 'Bern', duration: 5, activities: [], gender: 'female' };
const setStatus = (items: PackingItem[], id: string, status: PackingItem['status']) =>
  items.map(i => (i.id === id ? { ...i, status } : i));
const idsOf = (items: PackingItem[], category: string) => items.filter(i => i.category === category).map(i => i.id);
const find = (items: PackingItem[], id: string) => items.find(i => i.id === id)!;

describe('upsertTrip', () => {
  const saved = (id: string, savedAt = ''): SavedTrip => ({ id, savedAt, tripData: trip, items: [] });

  it('fügt eine unbekannte Reise vorne an und ersetzt eine bekannte an Ort und Stelle', () => {
    expect(upsertTrip([saved('a')], saved('b')).map(t => t.id)).toEqual(['b', 'a']);
    expect(upsertTrip([saved('a'), saved('b')], saved('b', 'neu')).map(t => t.savedAt)).toEqual(['', 'neu']);
  });
});

describe('reorderItems', () => {
  const items = generatePackingList(trip, 'warm');
  const reversed = idsOf(items, 'Dokumente').reverse();

  it('ändert nur die Reihenfolge der betroffenen Kategorie', () => {
    const result = reorderItems(items, 'Dokumente', reversed);
    expect(idsOf(result, 'Dokumente')).toEqual(reversed);
    expect(idsOf(result, 'Kleidung')).toEqual(idsOf(items, 'Kleidung'));
    expect(result).toHaveLength(items.length);
  });

  it('gibt bei unveränderter Reihenfolge dieselbe Liste zurück', () => {
    expect(reorderItems(items, 'Dokumente', idsOf(items, 'Dokumente'))).toBe(items);
  });

  it('kommt mit einer gefilterten Auswahl zurecht', () => {
    const [first, second, third] = idsOf(items, 'Dokumente');
    const result = reorderItems(items, 'Dokumente', [third, first]);
    expect(idsOf(result, 'Dokumente').slice(0, 3)).toEqual([third, second, first]);
  });

  it('übersteht das Bearbeiten der Reise', () => {
    const merged = mergePackingList(reorderItems(items, 'Dokumente', reversed), { ...trip, duration: 9 }, 'warm');
    expect(idsOf(merged, 'Dokumente')).toEqual(reversed);
  });
});

describe('mergePackingList', () => {
  it('behält Gepacktes und passt Mengen an die neue Dauer an', () => {
    const packed = setStatus(generatePackingList(trip, 'warm'), 'passport', 'packed');
    const merged = mergePackingList(packed, { ...trip, duration: 9 }, 'warm');
    expect(find(merged, 'passport').status).toBe('packed');
    expect(find(merged, 'tshirts').quantity).toBe(9);
  });
});

describe('applyWeatherChange', () => {
  it('tauscht Sommer gegen Winter, lässt Gepacktes aber stehen', () => {
    const items = setStatus(generatePackingList(trip, 'warm'), 'shorts', 'packed');
    const result = applyWeatherChange(items, trip, 'warm', 'cold');
    expect(find(result, 'winter-jacket').status).toBe('pending');
    expect(find(result, 'sun-hat').status).toBe('not-needed');
    expect(find(result, 'shorts').status).toBe('packed');
  });
});

describe('isRainExpected', () => {
  const days = (...codes: number[]) =>
    codes.map((weatherCode): DailyForecast => ({ date: '2026-07-01', tempMax: 20, tempMin: 10, weatherCode, condition: 'warm' }));

  it.each([
    [[], false],
    [[0, 0, 61, 0, 0], false],
    [[61, 0], true],
    [[0, 61, 0, 80, 0, 0, 0], true],
    [[71, 73], false],
  ])('%j → %s', (codes, expected) => {
    expect(isRainExpected(days(...codes))).toBe(expected);
  });
});
