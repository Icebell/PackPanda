type WeatherCondition = 'cold' | 'warm' | 'rain';

interface WeatherData {
  temp: number;
  condition: WeatherCondition;
  description: string;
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
  'dubai': { temp: 35, condition: 'warm', description: 'Sehr heiss' },
  'miami': { temp: 28, condition: 'warm', description: 'Sonnig' },
  'iceland': { temp: 2, condition: 'cold', description: 'Kalt' },
  'norway': { temp: -2, condition: 'cold', description: 'Schnee' },
  'thailand': { temp: 32, condition: 'warm', description: 'Heiss' },
  'bali': { temp: 30, condition: 'warm', description: 'Tropisch' },
  'sydney': { temp: 24, condition: 'warm', description: 'Sonnig' },
};

export function getWeatherMock(destination: string, startDate?: string): WeatherData {
  const normalizedDestination = destination.toLowerCase().trim();

  // Saisonales Wetter basierend auf Datum
  let seasonalAdjustment = 0;
  if (startDate) {
    const date = new Date(startDate);
    const month = date.getMonth(); // 0-11

    // Winter (Dez-Feb): kälter
    if (month === 11 || month === 0 || month === 1) {
      seasonalAdjustment = -8;
    }
    // Frühling (Mär-Mai): mild
    else if (month >= 2 && month <= 4) {
      seasonalAdjustment = -3;
    }
    // Sommer (Jun-Aug): wärmer
    else if (month >= 5 && month <= 7) {
      seasonalAdjustment = 5;
    }
    // Herbst (Sep-Nov): mild
    else {
      seasonalAdjustment = 0;
    }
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
