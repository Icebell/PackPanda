import { useState, useEffect } from 'react';
import { Download, Share, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** Chrome's non-standard beforeinstallprompt event. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari exposes this non-standard flag when launched from the home screen.
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  const iOSDevice = /iphone|ipad|ipod/i.test(ua);
  // iPadOS 13+ reports as "Mac"; detect via touch support.
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return iOSDevice || iPadOS;
}

interface InstallButtonProps {
  className?: string;
}

export function InstallButton({ className = '' }: InstallButtonProps) {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(() => isStandalone());
  const [showIosHelp, setShowIosHelp] = useState(false);

  const ios = isIos();

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
      setShowIosHelp(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Already installed → nothing to offer. Hide unless we can prompt (Android/desktop)
  // or can show iOS instructions.
  if (installed || (!deferredPrompt && !ios)) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setInstalled(true);
      setDeferredPrompt(null);
    } else if (ios) {
      setShowIosHelp(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          className ||
          'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-teal-700 dark:text-teal-300 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 hover:bg-cyan-100 dark:hover:bg-cyan-900/50 transition-colors'
        }
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        <span>{t('ui.installApp')}</span>
      </button>

      {showIosHelp && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t('ui.installIosTitle')}
          onClick={() => setShowIosHelp(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-5"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-3">
              <h2 className="text-lg font-semibold text-teal-800 dark:text-teal-200">
                {t('ui.installIosTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setShowIosHelp(false)}
                aria-label={t('ui.cancel')}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="space-y-3 text-sm text-gray-700 dark:text-gray-200">
              <li className="flex items-center gap-3">
                <span className="shrink-0 w-7 h-7 rounded-full bg-cyan-100 dark:bg-cyan-900/50 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold">1</span>
                <span className="flex items-center gap-1.5">
                  {t('ui.installIosStep1')}
                  <Share className="w-4 h-4 inline shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="shrink-0 w-7 h-7 rounded-full bg-cyan-100 dark:bg-cyan-900/50 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold">2</span>
                <span className="flex items-center gap-1.5">
                  {t('ui.installIosStep2')}
                  <Plus className="w-4 h-4 inline shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosHelp(false)}
              className="mt-5 w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white font-medium py-2.5 rounded-lg transition-all"
            >
              {t('ui.ok')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
