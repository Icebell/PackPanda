import { useState, useEffect, useRef } from 'react';
import {
  Cloud, CloudRain, CloudSun, CloudLightning, Sun, Snowflake,
  ChevronDown, ChevronUp, MapPin, AlertCircle, Loader2,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  searchLocations, fetchForecast, conditionForLocation, isRainCode, isRainExpected, todayIso,
  type GeoLocation, type DailyForecast,
} from '../utils/openMeteo';
import { dateLocale } from '../i18n';

interface WeatherForecastProps {
  destination: string;
  startDate?: string;
  endDate?: string;
  duration: number;
  initialData?: { location: GeoLocation; forecasts: DailyForecast[] };
  onWeatherResolved?: (condition: 'cold' | 'warm' | 'rain' | null) => void;
  onWeatherLoaded?: (snapshot: { location: GeoLocation; forecasts: DailyForecast[] }) => void;
}

type Status = 'loading' | 'ambiguous' | 'not_found' | 'loaded' | 'skipped' | 'error';

interface WeatherState {
  status: Status;
  candidates?: GeoLocation[];
  forecasts?: DailyForecast[];
  location?: GeoLocation;
}

// Open-Meteo WMO codes: 0-3, 45, 48, 51-57, 61-67, 71-77, 80-82, 85-86, 95, 96, 99
function wmoToIcon(code: number, tempMax: number): LucideIcon {
  if (code === 95 || code === 96 || code === 99) return CloudLightning;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return Snowflake;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return CloudRain;
  if (code === 45 || code === 48 || code === 3) return Cloud;
  if (code === 2) return CloudSun;
  if (code === 1) return tempMax >= 12 ? CloudSun : Cloud;
  return tempMax >= 12 ? Sun : Snowflake;
}

function toDayLabel(dateStr: string, index: number, startDate: string | undefined, todayLabel: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  const today = todayIso();
  if (index === 0 && (startDate ?? today) === today) return todayLabel;
  return date.toLocaleDateString(dateLocale(), { weekday: 'short' });
}

function DataCredit() {
  const { t } = useTranslation();
  const link = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
      {label}
    </a>
  );
  return (
    <p className="text-[10px] text-cyan-100">
      {t('ui.weatherCredit')}: {link('https://open-meteo.com/', 'Open-Meteo.com')}
      {' · '}{t('ui.placesCredit')}: {link('https://www.geonames.org/', 'GeoNames')}
      {' · '}{link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}
    </p>
  );
}

export function WeatherForecast({ destination, startDate, endDate, duration, initialData, onWeatherResolved, onWeatherLoaded }: WeatherForecastProps) {
  const { t } = useTranslation();
  const [state, setState] = useState<WeatherState>(() =>
    initialData?.forecasts.length ? { status: 'loaded', ...initialData } : { status: 'loading' }
  );
  const [isExpanded, setIsExpanded] = useState(true);
  const onResolvedRef = useRef(onWeatherResolved);
  const onLoadedRef = useRef(onWeatherLoaded);
  useEffect(() => { onResolvedRef.current = onWeatherResolved; });
  useEffect(() => { onLoadedRef.current = onWeatherLoaded; });

  const loadForecast = async (location: GeoLocation, isCancelled: () => boolean, fallback?: DailyForecast[]) => {
    if (!fallback?.length) setState({ status: 'loading' });
    try {
      const forecasts = await fetchForecast(
        location.latitude,
        location.longitude,
        startDate,
        Math.min(duration, 7),
      );
      if (isCancelled()) return;
      setState({ status: 'loaded', forecasts, location });
      onResolvedRef.current?.(conditionForLocation(location.latitude, startDate, forecasts));
      onLoadedRef.current?.({ location, forecasts });
    } catch {
      if (isCancelled()) return;
      // Beim Erneuern (z.B. offline) die gespeicherte Vorhersage stehen lassen.
      if (fallback?.length) return;
      setState({ status: 'error' });
      // Ohne Vorhersage (z.B. Reise in ferner Zukunft) zählt trotzdem die Jahreszeit am Ort.
      onResolvedRef.current?.(conditionForLocation(location.latitude, startDate, []));
      // Den gewählten Ort trotzdem merken, damit später nur noch die Vorhersage geladen werden muss.
      onLoadedRef.current?.({ location, forecasts: [] });
    }
  };

  // Gespeicherte Vorhersage beim Öffnen erneuern, ausser die Reise ist schon vorbei.
  const restored = useRef(initialData);

  useEffect(() => {
    let cancelled = false;
    const isCancelled = () => cancelled;

    const saved = restored.current;
    restored.current = undefined;
    if (saved) {
      const isOver = !!endDate && endDate < todayIso();
      if (!isOver || !saved.forecasts.length) loadForecast(saved.location, isCancelled, saved.forecasts);
      return () => { cancelled = true; };
    }

    const run = async () => {
      setState({ status: 'loading' });
      try {
        const locations = await searchLocations(destination);
        if (cancelled) return;

        if (locations.length === 0) {
          setState({ status: 'not_found' });
          return;
        }
        if (locations.length === 1) {
          await loadForecast(locations[0], isCancelled);
          return;
        }
        setState({ status: 'ambiguous', candidates: locations });
      } catch {
        if (!cancelled) setState({ status: 'error' });
      }
    };

    run();
    return () => { cancelled = true; };
  }, [destination, startDate]);

  const skip = () => {
    setState({ status: 'skipped' });
    onResolvedRef.current?.(null);
  };

  if (state.status === 'skipped') return null;

  if (state.status === 'loading') {
    return (
      <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3 flex items-center gap-2">
        <Loader2 className="w-4 h-4 text-white animate-spin" />
        <span className="text-sm text-white">{t('ui.weatherLoading')}</span>
      </div>
    );
  }

  if (state.status === 'not_found' || state.status === 'error') {
    return (
      <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
        <div className="flex items-start gap-2 text-white mb-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="text-sm">
            {state.status === 'not_found'
              ? t('ui.weatherNotFound', { destination })
              : t('ui.weatherError')}
          </span>
        </div>
        <button
          onClick={skip}
          className="text-xs text-cyan-100 underline underline-offset-2 hover:text-white"
        >
          {t('ui.weatherSkip')}
        </button>
      </div>
    );
  }

  if (state.status === 'ambiguous' && state.candidates) {
    let ambiguousCancelled = false;
    return (
      <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
        <div className="flex items-center gap-2 text-white mb-2">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="text-sm font-medium">{t('ui.weatherWhich', { destination })}</span>
        </div>
        <div className="flex flex-col gap-1 mb-3">
          {state.candidates.map(loc => (
            <button
              key={loc.id}
              onClick={() => {
                ambiguousCancelled = false;
                loadForecast(loc, () => ambiguousCancelled);
              }}
              className="text-left px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 transition-colors text-sm text-white"
            >
              {loc.name}{loc.region ? `, ${loc.region}` : ''} — {loc.country}
            </button>
          ))}
        </div>
        <button
          onClick={skip}
          className="text-xs text-cyan-100 underline underline-offset-2 hover:text-white"
        >
          {t('ui.weatherSkip')}
        </button>
        <div className="mt-2">
          <DataCredit />
        </div>
      </div>
    );
  }

  const { forecasts, location } = state;
  if (!forecasts?.length) return null;

  const first = forecasts[0];
  const FirstIcon = wmoToIcon(first.weatherCode, first.tempMax);
  const rainDays = forecasts.filter(f => isRainCode(f.weatherCode)).length;

  return (
    <div className="bg-white/20 backdrop-blur-sm rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(prev => !prev)}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? t('ui.weatherCollapseAria') : t('ui.weatherExpandAria')}
        className="w-full px-4 py-2 flex items-center justify-between hover:bg-white/10 transition-colors"
      >
        <div className="flex items-center gap-2">
          <FirstIcon className="w-5 h-5 text-white" />
          <span className="text-sm font-medium text-white">{first.tempMax}°C</span>
          {location && <span className="text-xs text-cyan-100">{location.name}</span>}
          {isExpanded && (
            <span className="text-xs text-cyan-100">{t('ui.weatherForecastDays', { count: forecasts.length })}</span>
          )}
          {isRainExpected(forecasts) && (
            <span className="text-xs bg-blue-500/40 text-white rounded-full px-2 py-0.5 flex items-center gap-1">
              🌧️ {t('ui.weatherRainDays', { count: rainDays })}
            </span>
          )}
        </div>
        {isExpanded
          ? <ChevronUp className="w-4 h-4 text-white" />
          : <ChevronDown className="w-4 h-4 text-white" />
        }
      </button>

      {isExpanded && (
        <div className="px-3 pb-3 overflow-x-auto">
          <div className="flex gap-3 min-w-max">
            {forecasts.map((forecast, index) => {
              const Icon = wmoToIcon(forecast.weatherCode, forecast.tempMax);
              const dayLbl = toDayLabel(forecast.date, index, startDate, t('ui.weatherToday'));
              const dateLbl = new Date(forecast.date + 'T12:00:00').toLocaleDateString(dateLocale(), {
                day: '2-digit',
                month: '2-digit',
              });
              return (
                <div
                  key={forecast.date}
                  className="flex flex-col items-center gap-1 bg-white/10 rounded-lg p-2 min-w-[70px]"
                >
                  <span className="text-xs font-medium text-white">{dayLbl}</span>
                  <span className="text-[10px] text-cyan-100">{dateLbl}</span>
                  <Icon className="w-6 h-6 text-white my-1" />
                  <span className="text-sm font-bold text-white">{forecast.tempMax}°C</span>
                  <span className="text-[10px] text-cyan-100">{forecast.tempMin}°C</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-4 pb-2">
        <DataCredit />
      </div>
    </div>
  );
}
