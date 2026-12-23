/** Unterhalb dieses Breitengrads (Tropen/Subtropen) gibt es keinen Winter, der die Winterkachel rechtfertigt. */
const WARM_ALL_YEAR_LATITUDE = 30;

export function isWarmAllYear(latitude?: number): boolean {
  return latitude !== undefined && Math.abs(latitude) < WARM_ALL_YEAR_LATITUDE;
}

/**
 * Monat (0-11) der Reise, auf die Nordhalbkugel umgerechnet (Juli in Sydney = Januar).
 * Ohne Startdatum zählt der aktuelle Monat, ohne Breitengrad gilt die Nordhalbkugel.
 */
export function seasonMonth(startDate?: string, latitude?: number): number {
  const month = startDate ? Number(startDate.slice(5, 7)) - 1 : new Date().getMonth();
  return latitude !== undefined && latitude < 0 ? (month + 6) % 12 : month;
}

/** Herbst oder Winter (Sep-Feb) am Reiseziel. */
export function isColdSeason(startDate?: string, latitude?: number): boolean {
  if (isWarmAllYear(latitude)) return false;
  const month = seasonMonth(startDate, latitude);
  return month >= 8 || month <= 1;
}
