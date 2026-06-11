import { ArrowLeft, Trash2, Calendar, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SavedTrip } from '../App';
import { MainPandaLogo } from './PandaIcons';
import { dateLocale } from '../i18n';
import { getActivityLabel } from '../i18n/helpers';

interface TripHistoryProps {
  trips: SavedTrip[];
  onLoadTrip: (trip: SavedTrip) => void;
  onDeleteTrip: (tripId: string) => void;
  onBack: () => void;
}

export function TripHistory({ trips, onLoadTrip, onDeleteTrip, onBack }: TripHistoryProps) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-transparent">
      <div className="sticky top-0 bg-gradient-to-r from-cyan-500 to-teal-500 shadow-lg z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-cyan-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">{t('ui.back')}</span>
          </button>

          <div className="mb-4">
            <h1 className="text-2xl font-bold text-white">{t('ui.pastTrips')}</h1>
            <p className="text-sm text-cyan-100">
              {t('ui.tripsSaved', { count: trips.length })}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {trips.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 text-center">
            <div className="flex justify-center mb-4" aria-hidden="true"><MainPandaLogo size={90} /></div>
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">
              {t('ui.historyEmptyTitle')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              {t('ui.historyEmptySubtitle')}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {trips.map((trip) => {
              const activeItems = trip.items.filter(i => i.status !== 'not-needed');
              const totalCount = activeItems.length;
              const packedCount = activeItems.filter(i => i.status === 'packed').length;
              const laterCount = activeItems.filter(i => i.status === 'later').length;

              return (
                <div
                  key={trip.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <button
                    onClick={() => onLoadTrip(trip)}
                    className="w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-teal-800 dark:text-teal-200 mb-2">
                          {trip.tripData.destination}
                        </h3>

                        <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-teal-500" />
                            {trip.tripData.startDate && trip.tripData.endDate ? (
                              <span>
                                {new Date(trip.tripData.startDate).toLocaleDateString(dateLocale(), {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                })} - {new Date(trip.tripData.endDate).toLocaleDateString(dateLocale(), {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                })}
                              </span>
                            ) : (
                              <span>{t('ui.day', { count: trip.tripData.duration })}</span>
                            )}
                          </div>

                          {trip.tripData.activities.length > 0 && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-teal-500" />
                              <span className="text-xs">
                                {trip.tripData.activities.map(a => getActivityLabel(t, a)).join(', ')}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-2 overflow-hidden">
                            <div className="flex h-full">
                              <div
                                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all"
                                style={{ width: `${totalCount > 0 ? (packedCount / totalCount) * 100 : 0}%` }}
                              />
                              <div
                                className="bg-gradient-to-r from-amber-400 to-orange-400 h-full transition-all"
                                style={{ width: `${totalCount > 0 ? (laterCount / totalCount) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                            {packedCount}{laterCount > 0 ? `+${laterCount}` : ''}/{totalCount}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(t('ui.deleteTripConfirm'))) {
                            onDeleteTrip(trip.id);
                          }
                        }}
                        className="ml-4 p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                        aria-label={t('ui.deleteTripAria', { destination: trip.tripData.destination })}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                      {t('ui.savedAt', {
                        date: new Date(trip.savedAt).toLocaleDateString(dateLocale(), {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }),
                      })}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
