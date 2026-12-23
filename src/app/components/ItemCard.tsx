import { Check, Clock, X, Trash2, Minus, Plus, GripVertical } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { PackingItem, ItemStatus } from '../App';
import { getItemName } from '../i18n/helpers';
import { RAIN_ITEMS } from '../utils/packingData';

interface ItemCardProps {
  item: PackingItem;
  onUpdateStatus: (itemId: string, status: ItemStatus) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onDeleteItem: (itemId: string) => void;
  isDisabled?: boolean;
  dragHandleRef?: React.RefObject<HTMLDivElement>;
  isDragging?: boolean;
  rainExpected?: boolean;
}

export function ItemCard({ item, onUpdateStatus, onUpdateQuantity, onDeleteItem, isDisabled = false, dragHandleRef, isDragging = false, rainExpected = false }: ItemCardProps) {
  const { t } = useTranslation();
  const name = getItemName(t, item);
  const isCustomItem = item.id.startsWith('custom-');
  const qty = item.quantity ?? 1;
  const showRainHint = rainExpected && RAIN_ITEMS.has(item.id) && (item.status === 'pending' || item.status === 'later');
  const showQty = !isDisabled && item.status !== 'not-needed';

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateQuantity(item.id, qty + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (qty > 1) onUpdateQuantity(item.id, qty - 1);
  };

  const togglePacked = () => {
    if (isDisabled) return;
    onUpdateStatus(item.id, item.status === 'packed' ? 'pending' : 'packed');
  };

  const toggleLater = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDisabled) return;
    onUpdateStatus(item.id, item.status === 'later' ? 'pending' : 'later');
  };

  const toggleNotNeeded = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDisabled) return;
    onUpdateStatus(item.id, item.status === 'not-needed' ? 'pending' : 'not-needed');
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteItem(item.id);
  };

  const getBackgroundColor = () => {
    if (isDisabled) return 'bg-gray-100 dark:bg-gray-700/50';
    if (item.status === 'packed') return 'bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-950/50 dark:to-teal-950/50';
    if (item.status === 'later') return 'bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50';
    if (item.status === 'not-needed') return 'bg-gray-100 dark:bg-gray-700/50';
    return 'bg-white dark:bg-gray-800';
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        layout: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
      }}
      style={{ opacity: isDragging ? 0.35 : 1 }}
      className={`border-b border-gray-100 dark:border-gray-700 last:border-b-0 transition-colors ${getBackgroundColor()}`}
    >
      <div className="px-4 py-3 flex items-center justify-between gap-1">
        {dragHandleRef && (
          <div
            ref={dragHandleRef}
            className="shrink-0 cursor-grab active:cursor-grabbing text-gray-300 dark:text-gray-600 hover:text-gray-400 dark:hover:text-gray-400 touch-none -ml-1 mr-1"
            onClick={e => e.stopPropagation()}
          >
            <GripVertical className="w-4 h-4" />
          </div>
        )}
        <button
          onClick={togglePacked}
          disabled={isDisabled && item.status === 'not-needed'}
          aria-pressed={item.status === 'packed'}
          aria-label={item.status === 'packed' ? t('ui.itemUnpack', { name }) : t('ui.itemPack', { name })}
          className="flex items-center gap-3 flex-1 hover:opacity-80 transition-opacity disabled:cursor-not-allowed"
        >
          <motion.div
            animate={{
              scale: item.status === 'packed' ? [1, 1.2, 1] : 1,
              rotate: item.status === 'packed' ? [0, 10, -10, 0] : 0,
            }}
            transition={{ duration: 0.3 }}
            className={`w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${
              item.status === 'packed'
                ? 'border-emerald-500 bg-gradient-to-br from-emerald-500 to-teal-500'
                : 'border-cyan-400 bg-white dark:bg-gray-700'
            }`}
          >
            {item.status === 'packed' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
              >
                <Check className="w-4 h-4 text-white" />
              </motion.div>
            )}
          </motion.div>
          <span className={`flex flex-col items-start text-sm font-medium text-left ${
            item.status === 'packed' ? 'line-through text-teal-700 dark:text-teal-400' :
            item.status === 'not-needed' ? 'text-gray-400 dark:text-gray-300' :
            'text-gray-800 dark:text-gray-100'
          }`}>
            {name}
            {showRainHint && (
              <span className="text-xs text-blue-700 dark:text-blue-300">
                <span aria-hidden="true">🌧️</span> {t('ui.rainHint')}
              </span>
            )}
          </span>
          {qty > 1 && (
            <span className="text-xs font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/40 border border-teal-200 dark:border-teal-700 rounded-full px-1.5 py-0.5 ml-1">
              ×{qty}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2">
          {showQty && (
            <div className="flex items-center gap-1">
              {qty > 1 && (
                <button
                  onClick={handleDecrement}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-teal-500 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 transition-colors"
                  aria-label={t('ui.itemDecrease', { name })}
                >
                  <Minus className="w-4 h-4" />
                </button>
              )}
              {qty > 1 && (
                <span className="text-xs font-bold text-teal-700 dark:text-teal-300 min-w-[16px] text-center">
                  {qty}
                </span>
              )}
              <button
                onClick={handleIncrement}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/30 transition-colors"
                aria-label={t('ui.itemIncrease', { name })}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
          {isCustomItem && (
            <button
              onClick={handleDelete}
              className="p-2 rounded-lg transition-colors text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
              aria-label={t('ui.itemDelete', { name })}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={toggleLater}
            disabled={isDisabled && item.status === 'not-needed'}
            className={`p-2 rounded-lg transition-colors disabled:cursor-not-allowed ${
              item.status === 'later'
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm'
                : 'text-teal-600 dark:text-teal-400 hover:bg-amber-50 dark:hover:bg-amber-950/30'
            }`}
            aria-label={item.status === 'later' ? t('ui.itemLaterOff', { name }) : t('ui.itemLater', { name })}
            aria-pressed={item.status === 'later'}
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            onClick={toggleNotNeeded}
            disabled={isDisabled && item.status === 'not-needed'}
            className={`p-2 rounded-lg transition-colors disabled:cursor-not-allowed ${
              item.status === 'not-needed'
                ? 'bg-gray-400 dark:bg-gray-600 text-white shadow-sm'
                : 'text-teal-600 dark:text-teal-400 hover:bg-gray-100 dark:hover:bg-gray-600'
            }`}
            aria-label={item.status === 'not-needed' ? t('ui.itemReactivate', { name }) : t('ui.itemNotNeeded', { name })}
            aria-pressed={item.status === 'not-needed'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
