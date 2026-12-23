import { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ChevronsDown, ChevronsUp, Edit, Save, History, Check, CheckCheck, ChevronDown, ChevronRight, X, ChevronUp, Search, Clock, EyeOff, Coffee } from 'lucide-react';
import { TripData, PackingItem, ItemStatus, WeatherSnapshot } from '../App';
import { CategorySection } from './CategorySection';
import { WeatherForecast } from './WeatherForecast';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';
import { InstallButton } from './InstallButton';
import { FeedbackButton } from './FeedbackButton';
import { PandaCelebration } from './PandaCelebration';
import { generatePackingList, applyWeatherChange, reorderItems, DefaultListPrefs, EMPTY_PREFS } from '../utils/packingData';
import { getWeatherMock } from '../utils/weatherMock';
import { isRainExpected } from '../utils/openMeteo';
import { sortCategoriesByOrder, getCategoryGroup } from '../types/categories';
import { dateLocale } from '../i18n';
import { getItemName, getCategoryName, getCategoryGroupLabel } from '../i18n/helpers';

interface PackingListProps {
  tripData: TripData;
  initialItems?: PackingItem[];
  initialWeatherCondition?: 'cold' | 'warm' | 'rain';
  initialWeatherSnapshot?: WeatherSnapshot;
  onReset: () => void;
  onEdit: () => void;
  onSave: (items: PackingItem[], weatherCondition?: 'cold' | 'warm' | 'rain', weatherSnapshot?: WeatherSnapshot) => void;
  onShowHistory: () => void;
  prefs?: DefaultListPrefs;
  onItemsChange?: (items: PackingItem[], weatherCondition?: 'cold' | 'warm' | 'rain', weatherSnapshot?: WeatherSnapshot) => void;
}

export function PackingList({ tripData, initialItems = [], initialWeatherCondition, initialWeatherSnapshot, onReset, onEdit, onSave, onShowHistory, prefs = EMPTY_PREFS, onItemsChange }: PackingListProps) {
  const { t } = useTranslation();
  const [items, setItems] = useState<PackingItem[]>(initialItems);
  const [expandAll, setExpandAll] = useState(true);
  const [expandTodos, setExpandTodos] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showLaterOnly, setShowLaterOnly] = useState(false);
  const [weatherSnapshot, setWeatherSnapshot] = useState<WeatherSnapshot | undefined>(initialWeatherSnapshot);
  const [weatherCondition, setWeatherCondition] = useState<'cold' | 'warm' | 'rain'>(
    () => initialWeatherCondition ?? getWeatherMock(tripData.destination, tripData.startDate).condition,
  );
  const hasUserInteracted = useRef(false);
  const initialItemsRef = useRef(initialItems);
  const initialSnapshotRef = useRef(initialWeatherSnapshot);
  const lastMessageTimeRef = useRef(0);
  const shownMilestonesRef = useRef(new Set<string>());
  const wasCompleteRef = useRef(false);
  const [celebration, setCelebration] = useState<{ message: string; isCompletion: boolean } | null>(null);
  const [showNotNeeded, setShowNotNeeded] = useState(false);
  const [hideNotNeededItems, setHideNotNeededItems] = useState(false);
  const [hidePackedItems, setHidePackedItems] = useState(false);
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;

  const showMotivationToast = (message: string) => {
    toast(message, { icon: '🐼' });
  };

  const tryShowMotivation = (newPackedCount: number, total: number) => {
    const now = Date.now();
    if (now - lastMessageTimeRef.current < 3000) return;
    const pct = total > 0 ? Math.round((newPackedCount / total) * 100) : 0;

    if (newPackedCount === 1 && !shownMilestonesRef.current.has('first')) {
      shownMilestonesRef.current.add('first');
      lastMessageTimeRef.current = now;
      setCelebration({ message: t('panda.milestones.first'), isCompletion: false });
      return;
    }
    const hitPct = ([75, 50, 25] as const).find(p => pct >= p && !shownMilestonesRef.current.has(String(p)));
    if (hitPct !== undefined) {
      shownMilestonesRef.current.add(String(hitPct));
      lastMessageTimeRef.current = now;
      setCelebration({ message: t(`panda.milestones.${hitPct}`), isCompletion: false });
      return;
    }
    if (Math.random() < 0.35) {
      lastMessageTimeRef.current = now;
      const messages = t('panda.messages', { returnObjects: true }) as string[];
      showMotivationToast(messages[Math.floor(Math.random() * messages.length)]);
    }
  };

  const manualExpandRef = useRef(false);
  const manualExpandTimeRef = useRef(0);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;

          // Grace period after manual expand: ignore layout-shift scroll events
          if (Date.now() - manualExpandTimeRef.current < 400) {
            lastScrollYRef.current = currentY;
            ticking = false;
            return;
          }

          if (currentY > 150) {
            if (manualExpandRef.current) {
              // After manual expand: only collapse when scrolling DOWN
              if (currentY > lastScrollYRef.current) {
                manualExpandRef.current = false;
                setIsScrolled(true);
              }
            } else {
              setIsScrolled(true);
            }
          }

          lastScrollYRef.current = currentY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Nur initialisieren wenn keine initialItems vorhanden sind
    if (initialItems.length === 0 && !hasUserInteracted.current) {
      setItems(generatePackingList(tripData, weatherCondition, prefs));
    }
  }, [tripData.activities, weatherCondition, initialItems.length]);

  // Aktuellen Stand nach oben an App spiegeln, damit "Bearbeiten" nie Auswahl/Status verliert.
  const onItemsChangeRef = useRef(onItemsChange);
  onItemsChangeRef.current = onItemsChange;
  useEffect(() => {
    onItemsChangeRef.current?.(items, weatherCondition, weatherSnapshot);
  }, [items, weatherCondition, weatherSnapshot]);

  const updateItemStatus = (itemId: string, status: ItemStatus) => {
    hasUserInteracted.current = true;
    const currentItem = items.find(i => i.id === itemId);

    if (status === 'packed' && currentItem && currentItem.status !== 'packed') {
      const active = items.filter(i => i.status !== 'not-needed' && i.category !== "To Do's");
      const newPackedCount = active.filter(i => i.status === 'packed').length + 1;
      tryShowMotivation(newPackedCount, active.length);
    }

    if (status === 'not-needed' && currentItem && currentItem.status !== 'not-needed') {
      const prevStatus = currentItem.status;
      setItems(prev => prev.map(item => item.id === itemId ? { ...item, status } : item));
      toast(t('ui.itemDeactivated', { name: getItemName(t, currentItem) }), {
        duration: 5000,
        action: { label: t('ui.undo'), onClick: () => {
          setItems(prev => prev.map(item => item.id === itemId ? { ...item, status: prevStatus } : item));
        }},
      });
      return;
    }

    // Verknüpfte Duplikate (gleicher linkKey) synchron mit-aktualisieren – aber deaktivierte
    // (not-needed) Einträge nicht wiederbeleben.
    const linkKey = currentItem?.linkKey;
    setItems(prev => prev.map(item => {
      const isTarget = item.id === itemId ||
        (!!linkKey && item.linkKey === linkKey && item.status !== 'not-needed');
      return isTarget ? { ...item, status } : item;
    }));
  };

  const addCustomItem = (category: string, itemName: string) => {
    hasUserInteracted.current = true;
    const newItem: PackingItem = {
      id: `custom-${Date.now()}`,
      name: itemName,
      category,
      status: 'pending',
      activities: [],
      weather: 'all',
    };
    setItems(prev => [...prev, newItem]);
  };

  const deleteItem = (itemId: string) => {
    hasUserInteracted.current = true;
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const reorderCategory = (category: string, orderedIds: string[]) => {
    const reordered = reorderItems(items, category, orderedIds);
    if (reordered === items) return;
    hasUserInteracted.current = true;
    setItems(reordered);
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    hasUserInteracted.current = true;
    setItems(prev => prev.map(item => item.id === itemId ? { ...item, quantity } : item));
  };

  const toggleCategoryNotNeeded = (category: string) => {
    hasUserInteracted.current = true;
    const categoryItems = items.filter(i => i.category === category);
    const allNotNeeded = categoryItems.every(i => i.status === 'not-needed');

    if (!allNotNeeded) {
      const prevStatuses = Object.fromEntries(categoryItems.map(i => [i.id, i.status])) as Record<string, ItemStatus>;
      setItems(prev => prev.map(item =>
        item.category === category ? { ...item, status: 'not-needed' } : item
      ));
      toast(t('ui.categoryDeactivated', { name: getCategoryName(t, category) }), {
        duration: 5000,
        action: { label: t('ui.undo'), onClick: () => {
          setItems(prev => prev.map(item =>
            item.category === category && prevStatuses[item.id]
              ? { ...item, status: prevStatuses[item.id] }
              : item
          ));
        }},
      });
    } else {
      setItems(prev => prev.map(item =>
        item.category === category ? { ...item, status: 'pending' } : item
      ));
    }
  };

  const rainExpected = isRainExpected(weatherSnapshot?.forecasts ?? []);

  const todoItems = useMemo(() => {
    return items.filter(item => item.category === 'To Do\'s');
  }, [items]);

  const categories = useMemo(() => {
    const grouped = items.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, PackingItem[]>);
    return grouped;
  }, [items]);

  const categoriesWithActive = useMemo(() => {
    const result: { category: string; items: PackingItem[]; hasActive: boolean; isFullyPacked: boolean }[] = [];

    Object.entries(categories).forEach(([category, categoryItems]) => {
      // To Do's werden separat angezeigt
      if (category === 'To Do\'s') return;

      const activeItems = categoryItems.filter(i => i.status !== 'not-needed');
      const hasActive = activeItems.length > 0;
      const isFullyPacked = hasActive && activeItems.every(i => i.status === 'packed');
      result.push({ category, items: categoryItems, hasActive, isFullyPacked });
    });

    // Sortiere mit zentraler Sortierlogik
    const categoryNames = result.map(r => r.category);
    const sortedNames = sortCategoriesByOrder(categoryNames);

    return sortedNames.map(name => result.find(r => r.category === name)!);
  }, [categories]);

  const filteredCategoriesWithActive = useMemo(() => {
    if (showLaterOnly) {
      return categoriesWithActive
        .map(c => ({
          ...c,
          items: c.items.filter(i => i.status === 'later'),
          hasActive: true,
          isFullyPacked: false,
        }))
        .filter(c => c.items.length > 0);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return categoriesWithActive
        .map(c => ({
          ...c,
          items: c.items.filter(i => getItemName(t, i).toLowerCase().includes(q)),
          hasActive: true,
          isFullyPacked: false,
        }))
        .filter(c => c.items.length > 0);
    }

    // Sortierung: aktive in-progress → fertig gepackt → nicht benötigt
    const inProgress = categoriesWithActive.filter(c => c.hasActive && !c.isFullyPacked);
    const fullyPacked = categoriesWithActive.filter(c => c.hasActive && c.isFullyPacked);
    const notActive = categoriesWithActive.filter(c => !c.hasActive);
    return [...inProgress, ...fullyPacked, ...notActive];
  }, [categoriesWithActive, searchQuery, showLaterOnly]);

  const filteredTodoItems = useMemo(() => {
    if (showLaterOnly) return [];
    const base = searchQuery.trim()
      ? todoItems.filter(i => getItemName(t, i).toLowerCase().includes(searchQuery.toLowerCase().trim()))
      : todoItems;
    return [
      ...base.filter(i => i.status !== 'packed' && i.status !== 'not-needed'),
      ...base.filter(i => i.status === 'packed'),
      ...base.filter(i => i.status === 'not-needed'),
    ];
  }, [todoItems, searchQuery]);

  const searchMatchCount = useMemo(() => {
    if (!searchQuery.trim()) return 0;
    return filteredCategoriesWithActive.reduce((n, c) => n + c.items.length, 0)
      + filteredTodoItems.length;
  }, [filteredCategoriesWithActive, filteredTodoItems, searchQuery]);

  const stats = useMemo(() => {
    const active = items.filter(i => i.status !== 'not-needed' && i.category !== 'To Do\'s');
    return {
      total: active.length,
      packed: active.filter(i => i.status === 'packed').length,
      later: active.filter(i => i.status === 'later').length,
      pending: active.filter(i => i.status === 'pending').length,
    };
  }, [items]);

  const todoStats = useMemo(() => {
    const active = todoItems.filter(i => i.status !== 'not-needed');
    return {
      total: active.length,
      done: active.filter(i => i.status === 'packed').length,
      pending: active.filter(i => i.status === 'pending').length,
    };
  }, [todoItems]);

  const todosAllDone = useMemo(() => {
    const active = todoItems.filter(i => i.status !== 'not-needed');
    return active.length > 0 && active.every(i => i.status === 'packed');
  }, [todoItems]);

  useEffect(() => {
    if (showLaterOnly && stats.later === 0) setShowLaterOnly(false);
  }, [stats.later, showLaterOnly]);

  useEffect(() => {
    const notNeededCount = categoriesWithActive.filter(c => c.hasActive).reduce((n, c) => n + c.items.filter(i => i.status === 'not-needed').length, 0);
    if (hideNotNeededItems && notNeededCount === 0) setHideNotNeededItems(false);
  }, [categoriesWithActive, hideNotNeededItems]);

  useEffect(() => {
    if (hidePackedItems && stats.packed === 0) setHidePackedItems(false);
  }, [stats.packed, hidePackedItems]);

  // Detect when all items are packed for the first time → big panda celebration
  useEffect(() => {
    const isNowComplete = stats.packed === stats.total && stats.total > 0;
    if (isNowComplete && !wasCompleteRef.current && hasUserInteracted.current) {
      setCelebration({ message: t('panda.completion'), isCompletion: true });
    }
    wasCompleteRef.current = isNowComplete;
  }, [stats.packed, stats.total]);

  useEffect(() => {
    // Sofort speichern: eine Verzögerung verliert die letzte Änderung beim Verlassen der Liste.
    // Unverändert geöffnete Reisen und unberührte Listen ohne Reiseziel werden nicht gespeichert.
    const isUnchanged = items === initialItemsRef.current && weatherSnapshot === initialSnapshotRef.current;
    if (items.length === 0 || isUnchanged) return;
    if (!hasUserInteracted.current && !tripData.destination) return;
    onSaveRef.current(items, weatherCondition, weatherSnapshot);
  }, [items, weatherCondition, weatherSnapshot]);

  const expandAllMountedRef = useRef(false);
  useEffect(() => {
    if (!expandAllMountedRef.current) { expandAllMountedRef.current = true; return; }
    setExpandTodos(expandAll);
  }, [expandAll]);

  useEffect(() => {
    if (todosAllDone) setExpandTodos(false);
  }, [todosAllDone]);

  return (
    <div className="min-h-screen bg-transparent">
      <div className={`sticky top-0 bg-gradient-to-r from-cyan-500 to-teal-500 shadow-lg z-10 transition-all duration-200 ${
        isScrolled ? 'shadow-xl' : ''
      }`}>
        <div className={`max-w-2xl mx-auto px-4 transition-all duration-200 ${
          isScrolled ? 'py-1' : 'py-4'
        }`}>
          <div className={`flex items-center justify-between transition-all duration-200 ${
            isScrolled ? 'mb-1' : 'mb-4'
          }`}>
            <button
              onClick={onReset}
              aria-label={t('ui.newTrip')}
              className="flex items-center gap-2 text-white hover:text-cyan-100 transition-opacity"
            >
              <ArrowLeft className={isScrolled ? "w-4 h-4" : "w-5 h-5"} aria-hidden="true" />
              {!isScrolled && <span className="text-sm" aria-hidden="true">{t('ui.newTrip')}</span>}
            </button>
            <div className={`flex items-center transition-all duration-200 ${isScrolled ? 'gap-2' : 'gap-2'}`}>
              <button
                onClick={onShowHistory}
                aria-label={t('ui.pastTrips')}
                className={`flex items-center gap-1.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-all duration-200 ${
                  isScrolled ? 'p-2.5' : 'px-3 py-2'
                }`}
              >
                <History className="w-4 h-4" aria-hidden="true" />
                {!isScrolled && <span className="text-sm" aria-hidden="true">{t('ui.history')}</span>}
              </button>
              <button
                onClick={() => {
                  onSave(items, weatherCondition, weatherSnapshot);
                  setSavedFeedback(true);
                  setTimeout(() => setSavedFeedback(false), 2000);
                }}
                aria-label={t('ui.save')}
                className={`flex items-center gap-1.5 text-white bg-white/20 backdrop-blur-sm rounded-lg transition-all duration-200 ${
                  savedFeedback
                    ? 'bg-emerald-500/60'
                    : 'hover:text-cyan-100'
                } ${isScrolled ? 'p-2.5' : 'px-3 py-2'}`}
              >
                {savedFeedback
                  ? <Check className="w-4 h-4" aria-hidden="true" />
                  : <Save className="w-4 h-4" aria-hidden="true" />
                }
                {!isScrolled && (
                  <span className="text-sm" aria-hidden="true">
                    {savedFeedback ? t('ui.saved') : t('ui.save')}
                  </span>
                )}
              </button>
              <button
                onClick={onEdit}
                aria-label={t('ui.edit')}
                className={`flex items-center gap-1.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-all duration-200 ${
                  isScrolled ? 'p-2.5' : 'px-3 py-2'
                }`}
              >
                <Edit className="w-4 h-4" aria-hidden="true" />
                {!isScrolled && <span className="text-sm" aria-hidden="true">{t('ui.edit')}</span>}
              </button>
              <LanguageSelector className="p-2.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-colors" />
              <ThemeToggle className="p-2.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-colors" />
            </div>
          </div>

          {!isScrolled ? (
            <div className="mb-4">
              <h1 className="text-2xl font-bold text-white">
                {tripData.destination || t('ui.myPackingList')}
              </h1>
              <p className="text-sm text-cyan-100">
                {tripData.startDate && tripData.endDate ? (
                  <>
                    {new Date(tripData.startDate).toLocaleDateString(dateLocale(), { day: '2-digit', month: '2-digit' })} - {new Date(tripData.endDate).toLocaleDateString(dateLocale(), { day: '2-digit', month: '2-digit', year: 'numeric' })} ({t('ui.day', { count: tripData.duration })})
                  </>
                ) : tripData.duration > 0 ? (
                  <>
                    {t('ui.day', { count: tripData.duration })}
                  </>
                ) : null}
              </p>
            </div>
          ) : (
            <div className="mb-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-white">
                  {tripData.destination || t('ui.myPackingList')}
                </p>
                {tripData.duration > 0 && (
                  <span className="text-xs text-cyan-100">
                    {t('ui.day', { count: tripData.duration })}
                  </span>
                )}
              </div>
            </div>
          )}

          {!!tripData.destination && (
            <div className={`mb-4 ${isScrolled ? 'hidden' : ''}`}>
              <WeatherForecast
                destination={tripData.destination}
                startDate={tripData.startDate}
                endDate={tripData.endDate}
                duration={tripData.duration}
                initialData={initialWeatherSnapshot}
                onWeatherResolved={(condition) => {
                  if (condition === null || condition === weatherCondition) return;
                  setItems(prev => applyWeatherChange(prev, tripData, weatherCondition, condition, prefs));
                  setWeatherCondition(condition);
                }}
                onWeatherLoaded={(snapshot) => setWeatherSnapshot(snapshot)}
              />
            </div>
          )}

          {!isScrolled ? (
            <div className="grid grid-cols-4 gap-2 text-center mb-4">
              <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{stats.packed}</div>
                <div className="text-xs text-emerald-50 font-medium">{t('ui.statPacked')}</div>
              </div>
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{stats.later}</div>
                <div className="text-xs text-amber-50 font-medium">{t('ui.statLater')}</div>
              </div>
              <div className="bg-cyan-800/60 backdrop-blur-sm rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{stats.pending}</div>
                <div className="text-xs text-cyan-100 font-medium">{t('ui.statPending')}</div>
              </div>
              <div className="bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{todoStats.pending}</div>
                <div className="text-xs text-purple-50 font-medium">{t('ui.statTodos')}</div>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 mb-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                    <span className="font-bold text-emerald-300">{stats.packed}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                    <span className="font-bold text-amber-300">{stats.later}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-300 inline-block" />
                    <span className="font-bold text-cyan-200">{stats.pending}</span>
                  </span>
                  <span className="text-white/40">•</span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-pink-400 inline-block" />
                    <span className="font-bold text-pink-300">{todoStats.pending}</span>
                  </span>
                </div>
                <button
                  onClick={() => { manualExpandRef.current = true; manualExpandTimeRef.current = Date.now(); setIsScrolled(false); }}
                  aria-label={t('ui.expandHeaderAria')}
                  className="flex items-center gap-1 text-white/80 hover:text-white bg-white/20 rounded px-2 py-0.5 text-xs transition-colors"
                >
                  <ChevronUp className="w-3 h-3" />
                  <span>{t('ui.expandHeader')}</span>
                </button>
              </div>
              <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden">
                <div className="flex h-full">
                  <div
                    className="bg-emerald-400 h-full transition-all"
                    style={{ width: `${stats.total > 0 ? (stats.packed / stats.total) * 100 : 0}%` }}
                  />
                  <div
                    className="bg-amber-400 h-full transition-all"
                    style={{ width: `${stats.total > 0 ? (stats.later / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {stats.packed === stats.total && stats.total > 0 && (
            <div className="mb-4 bg-white/40 backdrop-blur-sm text-white px-4 py-3 rounded-lg text-center font-medium shadow-lg">
              <span aria-hidden="true">🐼</span> {t('ui.prideBanner')} <span aria-hidden="true">🎒</span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <button
          onClick={() => setExpandAll(!expandAll)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-teal-700 dark:text-teal-300 bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors shadow-sm"
        >
          {expandAll ? (
            <>
              <ChevronsUp className="w-4 h-4" />
              <span>{t('ui.collapseAll')}</span>
            </>
          ) : (
            <>
              <ChevronsDown className="w-4 h-4" />
              <span>{t('ui.expandAll')}</span>
            </>
          )}
        </button>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('ui.searchPlaceholder')}
            aria-label={t('ui.searchAria')}
            className="w-full pl-9 pr-9 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-800 dark:text-gray-100"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label={t('ui.searchReset')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 -mt-2">
          {stats.later > 0 && (
            <button
              onClick={() => { setShowLaterOnly(v => !v); setSearchQuery(''); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                showLaterOnly
                  ? 'bg-amber-400 text-white shadow-sm'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{t('ui.laterFilter', { count: stats.later })}</span>
            </button>
          )}
          {categoriesWithActive.filter(c => c.hasActive).reduce((n, c) => n + c.items.filter(i => i.status === 'not-needed').length, 0) > 0 && (
            <button
              onClick={() => setHideNotNeededItems(v => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                hideNotNeededItems
                  ? 'bg-gray-400 text-white shadow-sm'
                  : 'bg-gray-100 dark:bg-gray-700/60 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>{t('ui.notNeededFilter', { count: categoriesWithActive.filter(c => c.hasActive).reduce((n, c) => n + c.items.filter(i => i.status === 'not-needed').length, 0) })}</span>
            </button>
          )}
          {stats.packed > 0 && (
            <button
              onClick={() => setHidePackedItems(v => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                hidePackedItems
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              }`}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>{t('ui.hidePackedFilter', { count: stats.packed })}</span>
            </button>
          )}
          {searchQuery.trim() && (
            <p className="text-xs text-teal-600 dark:text-teal-400 px-1">
              {searchMatchCount === 0 ? t('ui.noResults') : t('ui.resultsCount', { count: searchMatchCount })}
            </p>
          )}
          {showLaterOnly && (
            <p className="text-xs text-amber-600 dark:text-amber-400 px-1">
              {t('ui.itemsOnLater', { count: filteredCategoriesWithActive.reduce((n, c) => n + c.items.length, 0) })}
            </p>
          )}
        </div>

        {filteredTodoItems.length > 0 && (!todosAllDone || !!searchQuery.trim()) && (
          <motion.div layoutId="todos-section" layout="position" transition={{ type: 'spring', stiffness: 250, damping: 30 }}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandTodos(!expandTodos)}
                aria-expanded={expandTodos}
                aria-label={expandTodos ? t('ui.todosCollapseAria') : t('ui.todosExpandAria')}
                className="w-full bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" aria-hidden="true">✓</span>
                    <div className="text-left">
                      <h2 className="font-semibold text-purple-800 dark:text-purple-300">{t('ui.todosTitle')}</h2>
                      <p className="text-xs text-purple-600 dark:text-purple-400">
                        {t('ui.todosProgress', { pending: todoStats.pending, done: todoStats.done })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-purple-200 dark:bg-purple-900 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all shadow-sm"
                        style={{ width: `${todoStats.total > 0 ? (todoStats.done / todoStats.total) * 100 : 0}%` }}
                      />
                    </div>
                    {expandTodos ? (
                      <ChevronDown className="w-5 h-5 text-purple-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-purple-400" />
                    )}
                  </div>
                </div>
              </button>
              {expandTodos && (
                <div className="border-t border-teal-300 dark:border-teal-800 p-4 grid grid-cols-1 gap-2">
                  {filteredTodoItems.map(todo => (
                    <motion.div
                      key={todo.id}
                      layout
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        todo.status === 'packed'
                          ? 'bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/40 dark:to-pink-950/40'
                          : todo.status === 'not-needed'
                          ? 'bg-gray-100 dark:bg-gray-700/50 opacity-50'
                          : 'bg-gray-50 dark:bg-gray-700/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => updateItemStatus(todo.id, todo.status === 'packed' ? 'pending' : 'packed')}
                        className="flex items-center gap-3 flex-1 text-left"
                      >
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                          todo.status === 'packed'
                            ? 'bg-gradient-to-br from-purple-500 to-pink-500 border-purple-500'
                            : 'border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700'
                        }`}>
                          {todo.status === 'packed' && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <span className={`text-sm flex-1 ${
                          todo.status === 'packed' ? 'line-through font-medium text-purple-800 dark:text-purple-300' : todo.status === 'not-needed' ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-700 dark:text-gray-200'
                        }`}>
                          {getItemName(t, todo)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateItemStatus(todo.id, todo.status === 'not-needed' ? 'pending' : 'not-needed')}
                        className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors ${
                          todo.status === 'not-needed' ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'
                        }`}
                        aria-label={todo.status === 'not-needed' ? t('ui.todoReactivateAria', { name: getItemName(t, todo) }) : t('ui.todoNotRelevantAria', { name: getItemName(t, todo) })}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {filteredCategoriesWithActive.filter(c => c.hasActive && !c.isFullyPacked).map(({ category, items: categoryItems }, index, array) => {
          const prevCategory = index > 0 ? array[index - 1].category : null;
          const currentGroup = getCategoryGroup(category);
          const prevGroup = prevCategory ? getCategoryGroup(prevCategory) : null;
          const showDivider = !searchQuery.trim() && !!currentGroup && currentGroup !== prevGroup;

          return (
            <motion.div key={category} layout transition={{ type: 'spring', stiffness: 250, damping: 30 }}>
              {showDivider && (
                <div className="flex items-center gap-3 my-6">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent"></div>
                  <span className="text-xs font-bold text-teal-600 tracking-wider px-2">
                    {getCategoryGroupLabel(t, currentGroup!)}
                  </span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent"></div>
                </div>
              )}
              <CategorySection
                category={category}
                items={categoryItems}
                onUpdateStatus={updateItemStatus}
                onUpdateQuantity={updateItemQuantity}
                onToggleCategoryNotNeeded={toggleCategoryNotNeeded}
                onAddItem={addCustomItem}
                onDeleteItem={deleteItem}
                onReorder={reorderCategory}
                rainExpected={rainExpected}
                expandAll={searchQuery.trim() || showLaterOnly ? true : expandAll}
                isSearchActive={!!searchQuery.trim() || showLaterOnly}
                hideNotNeededItems={hideNotNeededItems}
                hidePackedItems={hidePackedItems && !searchQuery.trim() && !showLaterOnly}
              />
            </motion.div>
          );
        })}

        {filteredTodoItems.length > 0 && todosAllDone && !searchQuery.trim() && (
          <motion.div layoutId="todos-section" layout="position" transition={{ type: 'spring', stiffness: 250, damping: 30 }}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandTodos(!expandTodos)}
                aria-expanded={expandTodos}
                aria-label={expandTodos ? t('ui.todosCollapseAria') : t('ui.todosExpandAria')}
                className="w-full bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" aria-hidden="true">✓</span>
                    <div className="text-left">
                      <h2 className="font-semibold text-purple-800 dark:text-purple-300">{t('ui.todosTitle')}</h2>
                      <p className="text-xs text-purple-600 dark:text-purple-400">
                        {t('ui.todosProgress', { pending: todoStats.pending, done: todoStats.done })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-purple-200 dark:bg-purple-900 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all shadow-sm"
                        style={{ width: `${todoStats.total > 0 ? (todoStats.done / todoStats.total) * 100 : 0}%` }}
                      />
                    </div>
                    {expandTodos ? (
                      <ChevronDown className="w-5 h-5 text-purple-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-purple-400" />
                    )}
                  </div>
                </div>
              </button>
              {expandTodos && (
                <div className="border-t border-teal-300 dark:border-teal-800 p-4 grid grid-cols-1 gap-2">
                  {filteredTodoItems.map(todo => (
                    <motion.div
                      key={todo.id}
                      layout
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        todo.status === 'packed'
                          ? 'bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/40 dark:to-pink-950/40'
                          : todo.status === 'not-needed'
                          ? 'bg-gray-100 dark:bg-gray-700/50 opacity-50'
                          : 'bg-gray-50 dark:bg-gray-700/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => updateItemStatus(todo.id, todo.status === 'packed' ? 'pending' : 'packed')}
                        className="flex items-center gap-3 flex-1 text-left"
                      >
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                          todo.status === 'packed'
                            ? 'bg-gradient-to-br from-purple-500 to-pink-500 border-purple-500'
                            : 'border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700'
                        }`}>
                          {todo.status === 'packed' && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <span className={`text-sm flex-1 ${
                          todo.status === 'packed' ? 'line-through font-medium text-purple-800 dark:text-purple-300' : todo.status === 'not-needed' ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-700 dark:text-gray-200'
                        }`}>
                          {getItemName(t, todo)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateItemStatus(todo.id, todo.status === 'not-needed' ? 'pending' : 'not-needed')}
                        className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors ${
                          todo.status === 'not-needed' ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'
                        }`}
                        aria-label={todo.status === 'not-needed' ? t('ui.todoReactivateAria', { name: getItemName(t, todo) }) : t('ui.todoNotRelevantAria', { name: getItemName(t, todo) })}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {!searchQuery.trim() && !hidePackedItems && filteredCategoriesWithActive.some(c => c.hasActive && c.isFullyPacked) && (
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent"></div>
            <span className="text-xs font-bold text-teal-600 tracking-wider px-2">{t('ui.doneDivider')}</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent"></div>
          </div>
        )}

        {!hidePackedItems && filteredCategoriesWithActive.filter(c => c.hasActive && c.isFullyPacked).map(({ category, items: categoryItems }) => (
          <motion.div key={category} layout transition={{ type: 'spring', stiffness: 250, damping: 30 }}>
            <CategorySection
              category={category}
              items={categoryItems}
              onUpdateStatus={updateItemStatus}
              onUpdateQuantity={updateItemQuantity}
              onToggleCategoryNotNeeded={toggleCategoryNotNeeded}
              onAddItem={addCustomItem}
              onDeleteItem={deleteItem}
              onReorder={reorderCategory}
              rainExpected={rainExpected}
              expandAll={searchQuery.trim() ? true : expandAll}
            />
          </motion.div>
        ))}

        {!searchQuery.trim() && filteredCategoriesWithActive.some(c => !c.hasActive) && (
          <div className="pt-4 border-t-2 border-cyan-200 space-y-4">
            <button
              onClick={() => setShowNotNeeded(v => !v)}
              className="flex items-center gap-2 text-sm font-medium text-teal-600 dark:text-teal-400 mb-3 px-4 hover:text-teal-800 dark:hover:text-teal-200 transition-colors w-full text-left"
            >
              {showNotNeeded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {t('ui.notNeededCategories', { count: filteredCategoriesWithActive.filter(c => !c.hasActive).length })}
            </button>
            {showNotNeeded && filteredCategoriesWithActive.filter(c => !c.hasActive).map(({ category, items: categoryItems }) => (
              <CategorySection
                key={category}
                category={category}
                items={categoryItems}
                onUpdateStatus={updateItemStatus}
                onUpdateQuantity={updateItemQuantity}
                onToggleCategoryNotNeeded={toggleCategoryNotNeeded}
                onAddItem={addCustomItem}
                onDeleteItem={deleteItem}
                onReorder={reorderCategory}
                rainExpected={rainExpected}
                isDisabled
                expandAll={expandAll}
              />
            ))}
          </div>
        )}
        <div className="pt-8 pb-4 flex flex-col items-center gap-2 border-t border-teal-300 dark:border-teal-800">
          <InstallButton />
          <FeedbackButton />
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('ui.supportApp')}</p>
          <a
            href="https://buymeacoffee.com/icebell"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
          >
            <Coffee className="w-4 h-4" />
            <span>Buy me a coffee</span>
          </a>
        </div>
      </div>

      <PandaCelebration
        message={celebration?.message ?? null}
        isCompletion={celebration?.isCompletion ?? false}
        onDone={() => setCelebration(null)}
      />
    </div>
  );
}
