import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronRight, Plus, EyeOff, Eye } from 'lucide-react';
import { useDrag, useDrop } from 'react-dnd';
import { AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { PackingItem, ItemStatus } from '../App';
import { ItemCard } from './ItemCard';
import { getCategoryIcon } from '../types/categories';
import { getCategoryName } from '../i18n/helpers';

const DND_TYPE = 'PACKING_ITEM';

interface DraggableItemProps {
  item: PackingItem;
  onMove: (dragId: string, hoverId: string) => void;
  onUpdateStatus: (itemId: string, status: ItemStatus) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onDeleteItem: (itemId: string) => void;
  onDragEnd: () => void;
  rainExpected: boolean;
}

function DraggableItem({ item, onMove, onDragEnd, rainExpected, onUpdateStatus, onUpdateQuantity, onDeleteItem }: DraggableItemProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag, preview] = useDrag({
    type: DND_TYPE,
    item: { id: item.id },
    end: onDragEnd,
    collect: m => ({ isDragging: m.isDragging() }),
  });

  const [, drop] = useDrop<{ id: string }>({
    accept: DND_TYPE,
    hover({ id: dragId }) {
      if (dragId !== item.id) onMove(dragId, item.id);
    },
  });

  preview(drop(containerRef));
  drag(handleRef);

  return (
    <div ref={containerRef}>
      <ItemCard
        item={item}
        onUpdateStatus={onUpdateStatus}
        onUpdateQuantity={onUpdateQuantity}
        onDeleteItem={onDeleteItem}
        rainExpected={rainExpected}
        dragHandleRef={handleRef}
        isDragging={isDragging}
      />
    </div>
  );
}

interface CategorySectionProps {
  category: string;
  items: PackingItem[];
  onUpdateStatus: (itemId: string, status: ItemStatus) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onToggleCategoryNotNeeded: (category: string) => void;
  onAddItem: (category: string, itemName: string) => void;
  onDeleteItem: (itemId: string) => void;
  onReorder: (category: string, orderedIds: string[]) => void;
  rainExpected?: boolean;
  isDisabled?: boolean;
  expandAll?: boolean;
  isSearchActive?: boolean;
  hideNotNeededItems?: boolean;
  hidePackedItems?: boolean;
}

export function CategorySection({ category, items, onUpdateStatus, onUpdateQuantity, onToggleCategoryNotNeeded, onAddItem, onDeleteItem, onReorder, rainExpected = false, isDisabled = false, expandAll = true, isSearchActive = false, hideNotNeededItems = false, hidePackedItems = false }: CategorySectionProps) {
  const { t } = useTranslation();
  const categoryLabel = getCategoryName(t, category);
  const [isAdding, setIsAdding] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [isLocalExpanded, setIsLocalExpanded] = useState(true);
  const [orderedIds, setOrderedIds] = useState<string[]>(() => items.map(i => i.id));

  useEffect(() => {
    setIsLocalExpanded(expandAll);
  }, [expandAll]);

  // items ist massgebend; orderedIds weicht nur während des Ziehens davon ab.
  useEffect(() => {
    setOrderedIds(items.map(i => i.id));
  }, [items]);

  const moveItem = (dragId: string, hoverId: string) => {
    setOrderedIds(prev => {
      const from = prev.indexOf(dragId);
      const to = prev.indexOf(hoverId);
      if (from === -1 || to === -1 || from === to) return prev;
      const next = [...prev];
      next.splice(from, 1);
      next.splice(to, 0, dragId);
      return next;
    });
  };

  const notNeededItems = items.filter(i => i.status === 'not-needed');
  const allNotNeeded = items.length > 0 && items.every(i => i.status === 'not-needed');

  const activeItems = items.filter(i => i.status !== 'not-needed');
  const packedCount = items.filter(i => i.status === 'packed').length;
  const isFullyPacked = activeItems.length > 0 && packedCount === activeItems.length;

  // Auto-collapse when all active items are packed (not during search)
  useEffect(() => {
    if (isFullyPacked && !isSearchActive) {
      setIsLocalExpanded(false);
    }
  }, [isFullyPacked, isSearchActive]);

  // Render active items: unpacked first (user order), packed at bottom
  const baseOrderedItems = orderedIds
    .map(id => items.find(i => i.id === id))
    .filter((i): i is PackingItem => !!i && i.status !== 'not-needed');
  const orderedActiveItems = [
    ...baseOrderedItems.filter(i => i.status === 'pending'),
    ...baseOrderedItems.filter(i => i.status === 'later'),
    ...(hidePackedItems ? [] : baseOrderedItems.filter(i => i.status === 'packed')),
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
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
      <div className={isDisabled ? 'opacity-60' : ''}>
      <button
        type="button"
        onClick={() => setIsLocalExpanded(!isLocalExpanded)}
        aria-expanded={isLocalExpanded}
        aria-label={isLocalExpanded ? t('ui.categoryCollapseAria', { category: categoryLabel }) : t('ui.categoryExpandAria', { category: categoryLabel })}
        className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-cyan-50 to-teal-50 hover:from-cyan-100 hover:to-teal-100 dark:from-gray-700 dark:to-gray-700 dark:hover:from-gray-600 dark:hover:to-gray-600 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl" aria-hidden="true">{getCategoryIcon(category)}</span>
          <div className="text-left">
            <h3 className="font-semibold text-teal-800 dark:text-teal-200">{categoryLabel}</h3>
            <p className="text-xs text-teal-600 dark:text-teal-400">
              {t('ui.packedOfCount', { packed: packedCount, total: activeItems.length })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isDisabled && activeItems.length > 0 && (
            <div className="w-16 bg-teal-200 dark:bg-teal-900 rounded-full h-2 overflow-hidden">
              <div className="flex h-full">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all shadow-sm"
                  style={{ width: `${(packedCount / activeItems.length) * 100}%` }}
                />
                <div
                  className="bg-gradient-to-r from-amber-400 to-orange-400 h-full transition-all"
                  style={{ width: `${(activeItems.filter(i => i.status === 'later').length / activeItems.length) * 100}%` }}
                />
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleCategoryNotNeeded(category); }}
            aria-label={allNotNeeded ? t('ui.categoryReactivateAria', { category: categoryLabel }) : t('ui.categoryNotNeededAria', { category: categoryLabel })}
            aria-pressed={allNotNeeded}
            className={`p-1.5 rounded-lg transition-colors ${
              allNotNeeded
                ? 'bg-gray-400 text-white'
                : 'text-teal-400 hover:bg-gray-100 dark:hover:bg-gray-600 hover:text-gray-500'
            }`}
          >
            {allNotNeeded ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          {isLocalExpanded ? (
            <ChevronDown className="w-5 h-5 text-teal-400" />
          ) : (
            <ChevronRight className="w-5 h-5 text-teal-400" />
          )}
        </div>
      </button>

      {isLocalExpanded && (
        <div className="border-t border-gray-100 dark:border-gray-700">
          <AnimatePresence mode="popLayout">
            {isDisabled
              ? orderedActiveItems.map(item => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onUpdateStatus={onUpdateStatus}
                    onUpdateQuantity={onUpdateQuantity}
                    onDeleteItem={onDeleteItem}
                    isDisabled
                  />
                ))
              : orderedActiveItems.map(item => (
                  <DraggableItem
                    key={item.id}
                    item={item}
                    onMove={moveItem}
                    onDragEnd={() => onReorder(category, orderedIds)}
                    rainExpected={rainExpected}
                    onUpdateStatus={onUpdateStatus}
                    onUpdateQuantity={onUpdateQuantity}
                    onDeleteItem={onDeleteItem}
                  />
                ))
            }
          </AnimatePresence>

          {notNeededItems.length > 0 && !hideNotNeededItems && (
            <>
              {activeItems.length > 0 && (
                <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700/50">
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t('ui.notNeededSubheader')}</p>
                </div>
              )}
              <AnimatePresence mode="popLayout">
                {notNeededItems.map(item => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onUpdateStatus={onUpdateStatus}
                    onUpdateQuantity={onUpdateQuantity}
                    onDeleteItem={onDeleteItem}
                    isDisabled={false}
                  />
                ))}
              </AnimatePresence>
            </>
          )}

          {!isDisabled && (
            <div className="border-t border-gray-100 dark:border-gray-700">
              {isAdding ? (
                <form onSubmit={handleAddItem} className="p-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder={t('ui.newItemPlaceholder')}
                      className="flex-1 px-3 py-2 border-2 border-cyan-200 dark:border-cyan-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white rounded-lg hover:from-cyan-600 hover:to-teal-600 text-sm font-medium"
                    >
                      {t('ui.ok')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsAdding(false); setNewItemName(''); }}
                      className="px-4 py-2 bg-cyan-100 dark:bg-cyan-900/40 text-teal-700 dark:text-teal-300 rounded-lg hover:bg-cyan-200 dark:hover:bg-cyan-900/60 text-sm font-medium"
                    >
                      {t('ui.cancel')}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setIsAdding(true)}
                  className="w-full px-4 py-3 flex items-center gap-2 text-teal-600 dark:text-teal-400 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-50 dark:hover:from-gray-700 dark:hover:to-gray-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">{t('ui.addItem')}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
