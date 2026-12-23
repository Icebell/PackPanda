import { useState, useRef } from 'react';
import { MapPin, X, History, Coffee, SlidersHorizontal } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useTranslation } from 'react-i18next';
import { TripData } from '../App';
import { MainPandaLogo, MalePanda, FemalePanda, CouplePanda } from './PandaIcons';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';
import { InstallButton } from './InstallButton';
import { FeedbackButton } from './FeedbackButton';
import { getActivityLabel } from '../i18n/helpers';

interface TripSetupProps {
  onComplete: (data: TripData) => void;
  initialData?: TripData;
  onCancel?: () => void;
  onShowHistory?: () => void;
  onShowDefaults?: () => void;
}

const ACTIVITIES = [
  { id: 'beach', icon: '🏖️' },
  { id: 'outdoor', icon: '🥾' },
  { id: 'business', icon: '💼' },
  { id: 'sports', icon: '⚽' },
  { id: 'winter', icon: '⛷️' },
  { id: 'city', icon: '🏛️' },
  { id: 'music', icon: '🎷' },
  { id: 'wellness', icon: '🧘' },
  { id: 'romance', icon: '💑' },
  { id: 'celebration', icon: '🥂' },
];

const TRANSPORT_MODES = [
  { id: 'car', icon: '🚗' },
  { id: 'motorcycle', icon: '🏍️' },
  { id: 'camper', icon: '🚐' },
  { id: 'plane', icon: '✈️' },
  { id: 'train', icon: '🚂' },
  { id: 'foot', icon: '🚶' },
] as const;

export function TripSetup({ onComplete, initialData, onCancel, onShowHistory, onShowDefaults }: TripSetupProps) {
  const [destination, setDestination] = useState(initialData?.destination || '');
  const [useDate, setUseDate] = useState(!!initialData?.startDate);
  const [duration, setDuration] = useState(initialData?.duration?.toString() || '');
  const [startDate, setStartDate] = useState(initialData?.startDate || '');
  const [endDate, setEndDate] = useState(initialData?.endDate || '');
  const [selectedActivities, setSelectedActivities] = useState<string[]>(initialData?.activities || []);
  const [gender, setGender] = useState<'male' | 'female' | 'couple' | null>(initialData?.gender ?? null);
  const [transport, setTransport] = useState<'car' | 'motorcycle' | 'plane' | 'train' | 'camper' | 'foot' | null>(initialData?.transport ?? null);
  const [genderError, setGenderError] = useState(false);
  const genderRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  const { resolvedTheme } = useTheme();
  const dateColorScheme = resolvedTheme === 'dark' ? 'dark' : 'light';

  const toggleActivity = (activityId: string) => {
    setSelectedActivities(prev =>
      prev.includes(activityId)
        ? prev.filter(id => id !== activityId)
        : [...prev, activityId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender) {
      setGenderError(true);
      genderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (useDate) {
      if (destination && startDate && endDate) {
        const days = Math.ceil(
          (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
        ) + 1;
        onComplete({
          destination,
          duration: days,
          startDate,
          endDate,
          activities: selectedActivities,
          gender,
          transport: transport ?? undefined,
        });
      }
    } else {
      const days = parseInt(duration);
      if (destination && days > 0) {
        onComplete({
          destination,
          duration: days,
          activities: selectedActivities,
          gender,
          transport: transport ?? undefined,
        });
      }
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <div className="flex justify-end items-center gap-1 mb-2">
        <LanguageSelector className="p-2 text-teal-500 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-gray-700 rounded-lg transition-colors" />
        <ThemeToggle className="p-2 text-teal-500 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-gray-700 rounded-lg transition-colors" />
      </div>
      {onCancel && (
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-teal-600 dark:text-teal-400 hover:text-teal-800 mb-4"
        >
          <X className="w-5 h-5" />
          <span className="text-sm">{t('ui.cancel')}</span>
        </button>
      )}

      <div className="text-center mb-8 pt-8">
        <div className="inline-flex items-center justify-center mb-3">
          <MainPandaLogo size={88} />
        </div>
        <h1 className="text-3xl font-bold text-teal-800 dark:text-teal-200 mb-1">
          Pack-Panda
        </h1>
        <p className="text-teal-600 dark:text-teal-400 text-sm">
          {initialData ? t('ui.editSubtitle') : t('ui.tagline')}
        </p>

        {!initialData && (
          <div className="mt-4 flex flex-col items-center gap-3">
            <InstallButton />
            {(onShowHistory || onShowDefaults) && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {onShowHistory && (
                  <button
                    type="button"
                    onClick={onShowHistory}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border-2 border-cyan-300 dark:border-cyan-700 text-teal-700 dark:text-teal-300 rounded-lg hover:bg-cyan-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <History className="w-4 h-4" />
                    <span className="text-sm font-medium">{t('ui.pastTrips')}</span>
                  </button>
                )}
                {onShowDefaults && (
                  <button
                    type="button"
                    onClick={onShowDefaults}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border-2 border-cyan-300 dark:border-cyan-700 text-teal-700 dark:text-teal-300 rounded-lg hover:bg-cyan-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span className="text-sm font-medium">{t('ui.defaults.button')}</span>
                  </button>
                )}
              </div>
            )}
            <div className="w-full border-t border-teal-300 dark:border-teal-800 mt-1" />
            <button
              type="button"
              onClick={() => onComplete({ destination: '', duration: 7, activities: [] })}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-cyan-400 dark:border-cyan-600 text-teal-700 dark:text-teal-200 hover:bg-cyan-50 dark:hover:bg-gray-700 hover:border-cyan-500 transition-colors text-sm font-semibold"
            >
              <span>{t('ui.continueWithoutDetails')}</span>
              <span aria-hidden="true">→</span>
            </button>
            <div className="w-full flex items-center gap-3 mt-1">
              <div className="flex-1 h-px bg-teal-300/60 dark:bg-teal-800" />
              <span className="text-xs text-teal-500 dark:text-teal-500 uppercase tracking-wider">{t('ui.or')}</span>
              <div className="flex-1 h-px bg-teal-300/60 dark:bg-teal-800" />
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div ref={genderRef}>
          <label className="text-sm font-medium text-teal-700 dark:text-teal-300 mb-3 block">
            {t('ui.packingForLabel')}
          </label>
          <div className={`grid grid-cols-3 gap-3 rounded-xl transition-all ${genderError && !gender ? 'ring-2 ring-rose-400 ring-offset-2' : ''}`}>
            <button
              type="button"
              onClick={() => { setGender('female'); setGenderError(false); }}
              aria-pressed={gender === 'female'}
              className={`p-4 rounded-xl border-2 text-center transition-all ${
                gender === 'female'
                  ? 'border-pink-400 bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900 dark:to-rose-900 shadow-md'
                  : 'border-cyan-200 dark:border-cyan-800 bg-white dark:bg-gray-800 hover:border-cyan-300'
              }`}
            >
              <div className="mb-1 flex justify-center" aria-hidden="true"><FemalePanda size={56} /></div>
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t('ui.female')}</div>
            </button>
            <button
              type="button"
              onClick={() => { setGender('male'); setGenderError(false); }}
              aria-pressed={gender === 'male'}
              className={`p-4 rounded-xl border-2 text-center transition-all ${
                gender === 'male'
                  ? 'border-cyan-400 bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-teal-900 dark:to-cyan-900 shadow-md'
                  : 'border-cyan-200 dark:border-cyan-800 bg-white dark:bg-gray-800 hover:border-cyan-300'
              }`}
            >
              <div className="mb-1 flex justify-center" aria-hidden="true"><MalePanda size={56} /></div>
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t('ui.male')}</div>
            </button>
            <button
              type="button"
              onClick={() => { setGender('couple'); setGenderError(false); }}
              aria-pressed={gender === 'couple'}
              className={`p-4 rounded-xl border-2 text-center transition-all ${
                gender === 'couple'
                  ? 'border-purple-400 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900 dark:to-pink-900 shadow-md'
                  : 'border-cyan-200 dark:border-cyan-800 bg-white dark:bg-gray-800 hover:border-cyan-300'
              }`}
            >
              <div className="mb-1 flex justify-center" aria-hidden="true"><CouplePanda size={56} /></div>
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t('ui.couple')}</div>
            </button>
          </div>
          {genderError && !gender && (
            <p className="text-xs text-rose-500 mt-2">{t('ui.genderError')}</p>
          )}
        </div>

        <div>
          <label htmlFor="destination" className="flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-300 mb-2">
            <MapPin className="w-4 h-4" aria-hidden="true" />
            {t('ui.destination')}
          </label>
          <input
            id="destination"
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder={t('ui.destinationPlaceholder')}
            className="w-full px-4 py-3 border-2 border-cyan-200 dark:border-cyan-800 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label htmlFor="duration" className="text-sm font-medium text-teal-700 dark:text-teal-300">
              {t('ui.duration')}
            </label>
            <div role="group" aria-label={t('ui.durationInputMode')} className="flex items-center gap-2 bg-white dark:bg-gray-800 border-2 border-cyan-200 dark:border-cyan-800 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setUseDate(false)}
                aria-pressed={!useDate}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  !useDate
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white'
                    : 'text-teal-600 dark:text-teal-400 hover:bg-cyan-50 dark:hover:bg-gray-700'
                }`}
              >
                {t('ui.daysTab')}
              </button>
              <button
                type="button"
                onClick={() => setUseDate(true)}
                aria-pressed={useDate}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  useDate
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white'
                    : 'text-teal-600 dark:text-teal-400 hover:bg-cyan-50 dark:hover:bg-gray-700'
                }`}
              >
                {t('ui.dateTab')}
              </button>
            </div>
          </div>

          {useDate ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="start-date" className="flex items-center gap-2 text-xs text-teal-700 mb-2 font-medium">
                  {t('ui.from')}
                </label>
                <div className="relative">
                  <input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-cyan-300 dark:border-cyan-800 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm cursor-pointer hover:border-cyan-400 transition-colors"
                    required
                    style={{ colorScheme: dateColorScheme }}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="end-date" className="flex items-center gap-2 text-xs text-teal-700 mb-2 font-medium">
                  {t('ui.to')}
                </label>
                <div className="relative">
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-cyan-300 dark:border-cyan-800 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm cursor-pointer hover:border-cyan-400 transition-colors"
                    required
                    style={{ colorScheme: dateColorScheme }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="relative">
              <input
                id="duration"
                type="number"
                min="1"
                max="365"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder={t('ui.durationPlaceholder')}
                className="w-full px-4 py-3 pr-16 border-2 border-cyan-200 dark:border-cyan-800 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
                required={!useDate}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-teal-600 dark:text-teal-400">
                {t('ui.daysLabel')}
              </span>
            </div>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-teal-700 dark:text-teal-300 mb-3 block">
            {t('ui.activitiesQuestion')}
          </label>
          <div className="grid grid-cols-2 gap-3">
            {ACTIVITIES.map(activity => (
              <button
                key={activity.id}
                type="button"
                onClick={() => toggleActivity(activity.id)}
                aria-pressed={selectedActivities.includes(activity.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedActivities.includes(activity.id)
                    ? 'border-teal-400 bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-teal-900 dark:to-cyan-900 shadow-md'
                    : 'border-cyan-200 dark:border-cyan-800 bg-white dark:bg-gray-800'
                }`}
              >
                <div className="text-2xl mb-1" aria-hidden="true">{activity.icon}</div>
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {getActivityLabel(t, activity.id)}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-teal-700 dark:text-teal-300 mb-3 block">
            {t('ui.transportLabel')}
          </label>
          <div className="grid grid-cols-3 gap-3">
            {TRANSPORT_MODES.map(mode => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTransport(prev => prev === mode.id ? null : mode.id)}
                aria-pressed={transport === mode.id}
                className={`p-4 rounded-lg border-2 text-center transition-all ${
                  transport === mode.id
                    ? 'border-teal-400 bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-teal-900 dark:to-cyan-900 shadow-md'
                    : 'border-cyan-200 dark:border-cyan-800 bg-white dark:bg-gray-800 hover:border-cyan-300'
                }`}
              >
                <div className="text-2xl mb-1" aria-hidden="true">{mode.icon}</div>
                <div className="text-xs font-medium text-gray-900 dark:text-gray-100">{t(`transport.${mode.id}`)}</div>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white font-medium py-4 rounded-lg transition-all shadow-lg hover:shadow-xl"
        >
          {initialData ? t('ui.saveChanges') : t('ui.createList')}
        </button>
      </form>

      {!initialData && (
        <div className="mt-6 pt-6 flex flex-col items-center gap-2 border-t border-teal-300 dark:border-teal-800">
          <FeedbackButton />
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('ui.supportApp')}</p>
          <a
            href="https://buymeacoffee.com/icebell"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
          >
            <Coffee className="w-4 h-4" />
            <span>Buy me a coffee</span>
          </a>
          <a
            href="/third-party-licenses.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-500 dark:text-gray-400 underline underline-offset-2 hover:text-gray-700 dark:hover:text-gray-200"
          >
            {t('ui.licenses')}
          </a>
        </div>
      )}
    </div>
  );
}
