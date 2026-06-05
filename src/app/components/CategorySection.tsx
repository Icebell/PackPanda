import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Plus, EyeOff, Eye } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { PackingItem, ItemStatus } from '../App';
import { ItemCard } from './ItemCard';
import { getCategoryIcon } from '../types/categories';

interface CategorySectionProps {
  category: string;
  items: PackingItem[];
  onUpdateStatus: (itemId: string, status: ItemStatus) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onToggleCategoryNotNeeded: (category: string) => void;
  onAddItem: (category: string, itemName: string) => void;
  onDeleteItem: (itemId: string) => void;
  isDisabled?: boolean;
  expandAll?: boolean;
}

export function CategorySection({ category, items, onUpdateStatus, onUpdateQuantity, onToggleCategoryNotNeeded, onAddItem, onDeleteItem, isDisabled = false, expandAll = true }: CategorySectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [isLocalExpanded, setIsLocalExpanded] = useState(true);

  // Sync with expandAll prop
  useEffect(() => {
    setIsLocalExpanded(expandAll);
  }, [expandAll]);

  const isExpanded = isLocalExpanded;

  const pendingItems = items.filter(i => i.status === 'pending');
  const packedItems = items.filter(i => i.status === 'packed');
  const laterItems = items.filter(i => i.status === 'later');
  const notNeededItems = items.filter(i => i.status === 'not-needed');
  const allNotNeeded = items.length > 0 && items.every(i => i.status === 'not-needed');

  const activeItems = [...pendingItems, ...packedItems, ...laterItems];
  const packedCount = packedItems.length;

  const sortedActiveItems = [
    ...pendingItems,
    ...laterItems,
    ...packedItems,
  ];

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemName.trim()) {
      onAddItem(category, newItemName.trim());
      setNewItemName('');
      setIsAdding(false);
    }
  };

  return (
    <div className={`bg-white rounded-xl shadow-md overflow-hidden ${isDisabled ? 'opacity-60' : ''}`}>
      <button
        type="button"
        onClick={() => setIsLocalExpanded(!isLocalExpanded)}
        aria-expanded={isExpanded}
        aria-label={`${category} ${isExpanded ? 'einklappen' : 'ausklappen'}`}
        className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-cyan-50 to-teal-50 hover:from-cyan-100 hover:to-teal-100 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl" aria-hidden="true">{getCategoryIcon(category)}</span>
          <div className="text-left">
            <h3 className="font-semibold text-teal-800">{category}</h3>
            <p className="text-xs text-teal-600">
              {packedCount} von {activeItems.length} gepackt
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isDisabled && activeItems.length > 0 && (
            <div className="w-16 bg-teal-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all shadow-sm"
                style={{ width: `${(packedCount / activeItems.length) * 100}%` }}
              />
            </div>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleCategoryNotNeeded(category); }}
            aria-label={allNotNeeded ? `${category} wieder aktivieren` : `${category} nicht benötigt`}
            aria-pressed={allNotNeeded}
            className={`p-1.5 rounded-lg transition-colors ${
              allNotNeeded
                ? 'bg-gray-400 text-white'
                : 'text-teal-400 hover:bg-gray-100 hover:text-gray-500'
            }`}
          >
            {allNotNeeded ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-teal-400" />
          ) : (
            <ChevronRight className="w-5 h-5 text-teal-400" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-gray-100">
          <AnimatePresence mode="popLayout">
            {sortedActiveItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                onUpdateStatus={onUpdateStatus}
                onUpdateQuantity={onUpdateQuantity}
                onDeleteItem={onDeleteItem}
                isDisabled={isDisabled}
              />
            ))}
          </AnimatePresence>

          {notNeededItems.length > 0 && (
            <>
              {activeItems.length > 0 && (
                <div className="px-4 py-2 bg-gray-50">
                  <p className="text-xs text-gray-500 font-medium">Nicht benötigt</p>
                </div>
              )}
              <AnimatePresence mode="popLayout">
                {notNeededItems.map(item => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onUpdateStatus={onUpdateStatus}
                    onDeleteItem={onDeleteItem}
                    isDisabled={false}
                  />
                ))}
              </AnimatePresence>
            </>
          )}

          {!isDisabled && (
            <div className="border-t border-gray-100">
              {isAdding ? (
                <form onSubmit={handleAddItem} className="p-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="Item-Name..."
                      className="flex-1 px-3 py-2 border-2 border-cyan-200 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-sm"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white rounded-lg hover:from-cyan-600 hover:to-teal-600 text-sm font-medium"
                    >
                      OK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setNewItemName('');
                      }}
                      className="px-4 py-2 bg-cyan-100 text-teal-700 rounded-lg hover:bg-cyan-200 text-sm font-medium"
                    >
                      Abbrechen
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setIsAdding(true)}
                  className="w-full px-4 py-3 flex items-center gap-2 text-teal-600 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-50 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">Item hinzufügen</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
