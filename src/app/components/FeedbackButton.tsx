import { MessageCircleHeart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const FEEDBACK_EMAIL = 'ice-bell@gmx.ch';

interface FeedbackButtonProps {
  className?: string;
}

export function FeedbackButton({ className = '' }: FeedbackButtonProps) {
  const { t } = useTranslation();
  const href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(t('ui.feedbackSubject'))}`;

  return (
    <a
      href={href}
      className={
        className ||
        'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-teal-700 dark:text-teal-300 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 hover:bg-cyan-100 dark:hover:bg-cyan-900/50 transition-colors'
      }
    >
      <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
      <span>{t('ui.feedback')}</span>
    </a>
  );
}
