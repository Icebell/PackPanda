import { isColdSeason, isWarmAllYear } from './season';

export interface GeoLocation {
  id: number;
  name: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  condition: 'cold' | 'warm' | 'rain';
}

export async function searchLocations(query: string): Promise<GeoLocation[]> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', query);
  url.searchParams.set('count', '5');
  url.searchParams.set('language', 'de');
  url.searchParams.set('format', 'json');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Geocoding error: ${res.status}`);
  const data = await res.json() as { results?: Record<string, unknown>[] };

  if (!data.results?.length) return [];

  return data.results.map(r => ({
    id: r.id as number,
    name: r.name as string,
    country: r.country as string,
    region: r.admin1 as string | undefined,
    latitude: r.latitude as number,
    longitude: r.longitude as number,
  }));
}

export function isRainCode(code: number): boolean {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code === 95 || code === 96 || code === 99;
}

/** Regen ist ein Thema ab zwei Regentagen oder wenn es an mindestens der Hälfte der Tage regnet. */
export function isRainExpected(forecasts: DailyForecast[]): boolean {
  const rainDays = forecasts.filter(f => isRainCode(f.weatherCode)).length;
  return rainDays >= 2 || (rainDays > 0 && rainDays >= forecasts.length / 2);
}

/** Heutiges Datum (YYYY-MM-DD) in der Zeitzone des Geräts. */
export function todayIso(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}

function wmoToCondition(code: number, tempMax: number): 'cold' | 'warm' | 'rain' {
  const isWet =
    (code >= 51 && code <= 67) ||
    (code >= 71 && code <= 77) ||
    (code >= 80 && code <= 99);
  if (isWet) return tempMax < 3 ? 'cold' : 'rain';
  return tempMax < 12 ? 'cold' : 'warm';
}

export async function fetchForecast(
  latitude: number,
  longitude: number,
  startDate: string | undefined,
  days: number,
): Promise<DailyForecast[]> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,weathercode');
  url.searchParams.set('timezone', 'auto');

  const clampedDays = Math.min(days, 16);
  const today = todayIso();

  if (startDate && startDate > today) {
    const end = new Date(startDate);
    end.setDate(end.getDate() + clampedDays - 1);
    url.searchParams.set('start_date', startDate);
    url.searchParams.set('end_date', end.toISOString().split('T')[0]);
  } else {
    url.searchParams.set('forecast_days', String(clampedDays));
  }

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Forecast error: ${res.status}`);
  const data = await res.json() as {
    daily: {
      time: string[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      weathercode: number[];
    };
  };

  return data.daily.time.map((date, i) => {
    const tempMax = Math.round(data.daily.temperature_2m_max[i]);
    const tempMin = Math.round(data.daily.temperature_2m_min[i]);
    const weatherCode = data.daily.weathercode[i];
    return { date, tempMax, tempMin, weatherCode, condition: wmoToCondition(weatherCode, tempMax) };
  });
}

/**
 * Bestimmt Winter- oder Sommerkachel für einen bekannten Ort. Herbst/Winter ergibt immer "cold",
 * sonst entscheidet die Vorhersage. null = keine neue Erkenntnis, bisherige Annahme behalten.
 */
export function conditionForLocation(
  latitude: number,
  startDate: string | undefined,
  forecasts: DailyForecast[],
): 'cold' | 'warm' | null {
  if (isColdSeason(startDate, latitude)) return 'cold';
  if (forecasts.length === 0) return latitude < 0 || isWarmAllYear(latitude) ? 'warm' : null;
  const coldDays = forecasts.filter(f => f.tempMax < 12).length;
  return coldDays > forecasts.length / 2 ? 'cold' : 'warm';
}
