import { useState } from 'react';
import { Cloud, CloudRain, Sun, Snowflake, ChevronDown, ChevronUp, type LucideIcon } from 'lucide-react';
import { getWeatherMock } from '../utils/weatherMock';

interface WeatherForecastProps {
  destination: string;
  startDate?: string;
  duration: number;
}

export function WeatherForecast({ destination, startDate, duration }: WeatherForecastProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const daysToShow = Math.min(duration, 7);
  const forecasts = [];

  // Wenn kein Startdatum angegeben ist, ab morgen beginnen
  const baseDate = startDate ? new Date(startDate) : new Date();
  if (!startDate) {
    baseDate.setDate(baseDate.getDate() + 1); // Morgen
  }

  for (let i = 0; i < daysToShow; i++) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const weather = getWeatherMock(destination, dateStr);

    forecasts.push({
      date,
      dayLabel: startDate && i === 0 ? 'Heute' : date.toLocaleDateString('de-DE', { weekday: 'short' }),
      dateLabel: date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
      weather,
    });
  }

  const firstDayWeather = forecasts[0]?.weather || getWeatherMock(destination, startDate);
  const FirstDayIcon = {
    cold: Snowflake,
    warm: Sun,
    rain: CloudRain,
  }[firstDayWeather.condition] || Cloud;

  return (
    <div className="bg-white/20 backdrop-blur-sm rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? 'Wettervorhersage einklappen' : 'Wettervorhersage ausklappen'}
        className="w-full px-4 py-2 flex items-center justify-between hover:bg-white/10 transition-colors"
      >
        <div className="flex items-center gap-2">
          <FirstDayIcon className="w-5 h-5 text-white" />
          <span className="text-sm font-medium text-white">{firstDayWeather.temp}°C</span>
          {isExpanded && <span className="text-xs text-cyan-100">{forecasts.length}-Tage Vorhersage</span>}
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-white" />
        ) : (
          <ChevronDown className="w-4 h-4 text-white" />
        )}
      </button>

      {isExpanded && (
        <div className="px-3 pb-3 overflow-x-auto">
          <div className="flex gap-3 min-w-max">
            {forecasts.map((forecast, index) => {
              const WeatherIcon = {
                cold: Snowflake,
                warm: Sun,
                rain: CloudRain,
              }[forecast.weather.condition] || Cloud;

              return (
                <div
                  key={index}
                  className="flex flex-col items-center gap-1 bg-white/10 rounded-lg p-2 min-w-[70px]"
                >
                  <span className="text-xs font-medium text-white">
                    {forecast.dayLabel}
                  </span>
                  <span className="text-[10px] text-cyan-100">
                    {forecast.dateLabel}
                  </span>
                  <WeatherIcon className="w-6 h-6 text-white my-1" />
                  <span className="text-sm font-bold text-white">
                    {forecast.weather.temp}°C
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
