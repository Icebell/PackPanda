import { isColdSeason, isWarmAllYear, seasonMonth } from './season';

type WeatherCondition = 'cold' | 'warm' | 'rain';

interface WeatherData {
  temp: number;
  condition: WeatherCondition;
  description: string;
  latitude?: number; // nur nötig, wo die Jahreszeiten vom Norden abweichen
}

const WEATHER_DATABASE: Record<string, WeatherData> = {
  'barcelona': { temp: 22, condition: 'warm', description: 'Sonnig' },
  'tokyo': { temp: 18, condition: 'warm', description: 'Bewölkt' },
  'new york': { temp: 15, condition: 'rain', description: 'Regnerisch' },
  'london': { temp: 12, condition: 'rain', description: 'Regnerisch' },
  'paris': { temp: 16, condition: 'warm', description: 'Leicht bewölkt' },
  'berlin': { temp: 14, condition: 'rain', description: 'Wechselhaft' },
  'zurich': { temp: 3, condition: 'cold', description: 'Schnee' },
  'alps': { temp: -5, condition: 'cold', description: 'Schnee' },
  'dubai': { temp: 35, condition: 'warm', description: 'Sehr heiss', latitude: 25 },
  'miami': { temp: 28, condition: 'warm', description: 'Sonnig', latitude: 26 },
  'iceland': { temp: 2, condition: 'cold', description: 'Kalt' },
  'norway': { temp: -2, condition: 'cold', description: 'Schnee' },
  'thailand': { temp: 32, condition: 'warm', description: 'Heiss', latitude: 15 },
  'bali': { temp: 30, condition: 'warm', description: 'Tropisch', latitude: -8 },
  'sydney': { temp: 24, condition: 'warm', description: 'Sonnig', latitude: -34 },
};

/** Annahme, bis die echte Vorhersage da ist. Im Herbst/Winter gilt immer "cold" (siehe season.ts). */
export function getWeatherMock(destination: string, startDate?: string, latitude?: number): WeatherData {
  const normalizedDestination = destination.toLowerCase().trim();
  const lat = latitude ??
    Object.entries(WEATHER_DATABASE).find(([city]) => normalizedDestination.includes(city))?.[1].latitude;

  if (isColdSeason(startDate, lat)) {
    return { temp: 5, condition: 'cold', description: 'Kalt' };
  }

  // Frühling (Mär-Mai): mild, Sommer (Jun-Aug): wärmer
  let seasonalAdjustment = 0;
  if (!isWarmAllYear(lat)) {
    seasonalAdjustment = seasonMonth(startDate, lat) <= 4 ? -3 : 5;
  }

  for (const [city, weather] of Object.entries(WEATHER_DATABASE)) {
    if (normalizedDestination.includes(city)) {
      const adjustedTemp = weather.temp + seasonalAdjustment;
      let condition: WeatherCondition = weather.condition;

      if (adjustedTemp < 10) condition = 'cold';
      else if (adjustedTemp > 25) condition = 'warm';

      return {
        ...weather,
        temp: Math.round(adjustedTemp),
        condition,
      };
    }
  }

  if (normalizedDestination.includes('ski') || normalizedDestination.includes('winter')) {
    return { temp: -3, condition: 'cold', description: 'Schnee' };
  }
  if (normalizedDestination.includes('beach') || normalizedDestination.includes('strand')) {
    return { temp: 28, condition: 'warm', description: 'Sonnig' };
  }

  const baseTemp = 18 + seasonalAdjustment;
  return {
    temp: Math.round(baseTemp),
    condition: baseTemp > 22 ? 'warm' : baseTemp < 12 ? 'cold' : 'warm',
    description: 'Angenehm',
  };
}
