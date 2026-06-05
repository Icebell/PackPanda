import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { MainPandaLogo } from './PandaIcons';

interface PandaCelebrationProps {
  message: string | null;
  isCompletion?: boolean;
  onDone: () => void;
}

export function PandaCelebration({ message, isCompletion = false, onDone }: PandaCelebrationProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!message) return;

    if (isCompletion) {
      const pandaShape = confetti.shapeFromText({ text: '🐼', scalar: 2 });
      const end = Date.now() + 3200;
      intervalRef.current = setInterval(() => {
        if (Date.now() > end) {
          clearInterval(intervalRef.current!);
          return;
        }
        confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, shapes: [pandaShape], scalar: 2 });
        confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, shapes: [pandaShape], scalar: 2 });
      }, 180);
    } else {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.55 },
        colors: ['#0d9488', '#06b6d4', '#10b981', '#f59e0b', '#f97316', '#a855f7'],
        scalar: 1.2,
      });
    }

    const delay = isCompletion ? 3600 : 2700;
    timerRef.current = setTimeout(onDone, delay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [message]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key="celebration-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
          <div className="flex flex-col items-center gap-4">
            {/* Panda that enters with a spring and then dances */}
            <motion.div
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 25, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 16 }}
            >
              <motion.div
                animate={{
                  y: [0, -20, 0, -14, 0],
                  rotate: [0, 12, -12, 7, 0],
                }}
                transition={{
                  duration: 1.1,
                  repeat: isCompletion ? Infinity : 1,
                  repeatDelay: isCompletion ? 0.3 : 0,
                  ease: 'easeInOut',
                  delay: 0.15,
                }}
              >
                <MainPandaLogo size={isCompletion ? 145 : 115} />
              </motion.div>
            </motion.div>

            {/* Message bubble */}
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ delay: 0.22, type: 'spring', stiffness: 300, damping: 22 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl px-6 py-3 max-w-xs border border-teal-100 dark:border-teal-800"
            >
              <p className="text-sm font-semibold text-center text-gray-700 dark:text-gray-200 leading-snug">
                {message}
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
