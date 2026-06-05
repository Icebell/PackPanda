import { Check, Clock, X, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { PackingItem, ItemStatus } from '../App';

interface ItemCardProps {
  item: PackingItem;
  onUpdateStatus: (itemId: string, status: ItemStatus) => void;
  onDeleteItem: (itemId: string) => void;
  isDisabled?: boolean;
}

export function ItemCard({ item, onUpdateStatus, onDeleteItem, isDisabled = false }: ItemCardProps) {
  const isCustomItem = item.id.startsWith('custom-');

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
    if (isDisabled) return 'bg-gray-100';
    if (item.status === 'packed') return 'bg-gradient-to-r from-emerald-100 to-teal-100';
    if (item.status === 'later') return 'bg-gradient-to-r from-amber-50 to-orange-50';
    if (item.status === 'not-needed') return 'bg-gray-100';
    return 'bg-white';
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
      className={`border-b border-gray-100 last:border-b-0 transition-colors ${getBackgroundColor()}`}
    >
      <div className="px-4 py-3 flex items-center justify-between">
        <button
          onClick={togglePacked}
          disabled={isDisabled && item.status === 'not-needed'}
          aria-pressed={item.status === 'packed'}
          aria-label={`${item.name} ${item.status === 'packed' ? 'auspacken' : 'einpacken'}`}
          className="flex items-center gap-3 flex-1 hover:opacity-80 transition-opacity disabled:cursor-not-allowed"
        >
          <motion.div
            animate={{
              scale: item.status === 'packed' ? [1, 1.2, 1] : 1,
              rotate: item.status === 'packed' ? [0, 10, -10, 0] : 0,
            }}
            transition={{ duration: 0.3 }}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
              item.status === 'packed'
                ? 'border-emerald-500 bg-gradient-to-br from-emerald-500 to-teal-500'
                : 'border-cyan-400 bg-white'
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
          <span className={`text-sm font-medium ${
            item.status === 'packed' ? 'line-through text-teal-700' : 'text-gray-800'
          }`}>
            {item.name}
          </span>
        </button>

        <div className="flex items-center gap-2">
          {isCustomItem && (
            <button
              onClick={handleDelete}
              className="p-2 rounded-lg transition-colors text-red-500 hover:bg-red-50"
              aria-label={`${item.name} löschen`}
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
                : 'text-teal-600 hover:bg-amber-50'
            }`}
            aria-label={item.status === 'later' ? `${item.name}: nicht mehr später einpacken` : `${item.name} später einpacken`}
            aria-pressed={item.status === 'later'}
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            onClick={toggleNotNeeded}
            disabled={isDisabled && item.status === 'not-needed'}
            className={`p-2 rounded-lg transition-colors disabled:cursor-not-allowed ${
              item.status === 'not-needed'
                ? 'bg-gray-400 text-white shadow-sm'
                : 'text-teal-600 hover:bg-gray-100'
            }`}
            aria-label={item.status === 'not-needed' ? `${item.name} wieder aktivieren` : `${item.name} nicht benötigt`}
            aria-pressed={item.status === 'not-needed'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
