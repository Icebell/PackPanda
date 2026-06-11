import { useState, useRef, useEffect } from 'react';
import { Languages, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, LANGUAGE_NAMES, type LanguageCode } from '../i18n';

interface LanguageSelectorProps {
  className?: string;
}

export function LanguageSelector({ className = '' }: LanguageSelectorProps) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = (i18n.resolvedLanguage ?? i18n.language) as LanguageCode;

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const selectLanguage = (lng: LanguageCode) => {
    void i18n.changeLanguage(lng);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-label={t('ui.selectLanguage')}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={className}
      >
        <Languages className="w-4 h-4" aria-hidden="true" />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('ui.selectLanguage')}
          className="absolute right-0 mt-2 w-44 max-h-72 overflow-auto rounded-xl bg-white dark:bg-gray-800 shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-50"
        >
          {SUPPORTED_LANGUAGES.map(lng => {
            const isActive = lng === current;
            return (
              <li key={lng}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => selectLanguage(lng)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left transition-colors ${
                    isActive
                      ? 'bg-cyan-50 dark:bg-cyan-950/40 text-teal-700 dark:text-teal-300 font-medium'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <span>{LANGUAGE_NAMES[lng]}</span>
                  {isActive && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
