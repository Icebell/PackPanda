import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import de from './locales/de';
import gsw from './locales/gsw';
import en from './locales/en';
import it from './locales/it';
import fr from './locales/fr';
import el from './locales/el';
import ja from './locales/ja';

export const SUPPORTED_LANGUAGES = ['gsw', 'de', 'en', 'it', 'fr', 'el', 'ja'] as const;
export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

/** Native language names for the language selector. */
export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  gsw: 'Schwiizerdütsch',
  de: 'Deutsch',
  en: 'English',
  it: 'Italiano',
  fr: 'Français',
  el: 'Ελληνικά',
  ja: '日本語',
};

/** Maps each app language to a BCP-47 locale for Intl date formatting. */
const DATE_LOCALES: Record<LanguageCode, string> = {
  gsw: 'de-CH',
  de: 'de-DE',
  en: 'en-GB',
  it: 'it-IT',
  fr: 'fr-FR',
  el: 'el-GR',
  ja: 'ja-JP',
};

export function dateLocale(): string {
  const lng = (i18n.resolvedLanguage ?? i18n.language ?? 'de') as LanguageCode;
  return DATE_LOCALES[lng] ?? 'de-DE';
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      gsw: { translation: gsw },
      de: { translation: de },
      en: { translation: en },
      it: { translation: it },
      fr: { translation: fr },
      el: { translation: el },
      ja: { translation: ja },
    },
    supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
    fallbackLng: 'de',
    // Map Swiss browser locales to our Swiss German voice.
    load: 'all',
    nonExplicitSupportedLngs: true,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'packpanda-lang',
      caches: ['localStorage'],
    },
  });

// de-CH / gsw-CH browsers should land on our Swiss German voice.
const detected = (i18n.resolvedLanguage ?? i18n.language ?? '').toLowerCase();
if (detected.startsWith('gsw') || detected.startsWith('de-ch')) {
  void i18n.changeLanguage('gsw');
}

export default i18n;
