import { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { ArrowLeft, ChevronsDown, ChevronsUp, Edit, Save, History, Check, ChevronDown, ChevronRight, X, ChevronUp, Search, Clock, EyeOff, Coffee } from 'lucide-react';
import { TripData, PackingItem, ItemStatus, WeatherSnapshot } from '../App';

const PANDA_MESSAGES = [
  // Schweizerdeutsch
  'Du schaffsch daas! 💪🐼',
  'Jetzt nöd ufgäh! E cooli Reis wartet! 🧳',
  'Super gmacht! Witer so! 🤩',
  'Eifach mal packä – du chasch das! 🐼',
  'Und zäck! Witer öppis drin. 💪',

  // Ironisch
  'Statistisch gesehen packen 84% aller Menschen erst 2h vor Abflug. Du bist nicht sie. 👑',
  "Der Koffer packt sich leider nicht von selbst... ich hab's versucht. 🐼",
  'Du könntest alles dort kaufen. Aber du nimmst es mit. Respekt. 🛍️😅',
  'Fun fact: Nichts vergessen geht auch – wenn alles eingepackt ist. 🧳',
  'Die Alternative wäre gar nicht verreisen... also weiter! 😅',

  // Panda-Facts
  'Panda-Fakt: Pandas schlafen 14h täglich. Du packst stattdessen. Held! 🐼💤',
  'Panda-Fakt: Ein Panda frisst ~12kg Bambus pro Tag. Dein Koffer wiegt hoffentlich weniger. 🎍',
  'Panda-Fakt: Babypandas wiegen 100g bei Geburt – so viel wie ein T-Shirt. Koinzidenz? 🐼👕',
  'Panda-Fakt: Pandas sind farbenblind für Rot. Aber dein Fortschritt sieht trotzdem grün aus! 🐼',
  'Panda-Fakt: Pandas können nicht rückwärtslaufen. Du aber schon – und machst trotzdem vorwärts! 🐼🚀',

  // Urlaubs-Träume
  'Irgendwo wartet gerade ein Sonnenuntergang auf dich. 🌅',
  'Vorstellung: Sonnencreme auftragen statt Koffer packen... bald! ☀️',
  'Der Strand weiss noch nicht, dass du kommst. Überraschung! 🏖️',
  'Bald Aperol am Meer statt App am Bildschirm 🍊🌊',
  'In ein paar Tagen lachst du entspannt über diesen Moment. 🌴😄',

  // Kurz & knackig
  'Gut gmacht! 🐼',
  'Ja! So geht das! 🙌',
  'Pack-Panda ist beeindruckt. Das passiert selten. 🐼👀',
  'Jedes Item ein kleiner Sieg! 🏆',
  'Du bist offiziell besser als das Gestern-du! ✨',
];

const MILESTONE_MESSAGES: Record<string, string> = {
  first: "S'Erschte isch immer s'Schwärschte – und du häschs druf! 🐼🎉",
  '25': 'En Viertel gschafft! Pack-Panda dreiht es Ehreründeli für dich! 🐼💫',
  '50': 'Halbzyt! Panda-Fakt: Du bisch genau halb so fertig wie... fertig! 🐼🏆',
  '75': 'De Panda quietscht vor Stolz. 75%! Fasch gschafft! 🐼😭❤️',
};
import { CategorySection } from './CategorySection';
import { WeatherForecast } from './WeatherForecast';
import { ThemeToggle } from './ThemeToggle';
import { PandaCelebration } from './PandaCelebration';
import { getPackingItems, QUANTITY_BY_DURATION } from '../utils/packingData';
import { getWeatherMock } from '../utils/weatherMock';
import { sortCategoriesByOrder, getCategoryGroup, CATEGORY_GROUPS } from '../types/categories';

interface PackingListProps {
  tripData: TripData;
  initialItems?: PackingItem[];
  initialWeatherCondition?: 'cold' | 'warm' | 'rain';
  initialWeatherSnapshot?: WeatherSnapshot;
  onReset: () => void;
  onEdit: () => void;
  onSave: (items: PackingItem[], weatherCondition?: 'cold' | 'warm' | 'rain', weatherSnapshot?: WeatherSnapshot) => void;
  onShowHistory: () => void;
}

export function PackingList({ tripData, initialItems = [], initialWeatherCondition, initialWeatherSnapshot, onReset, onEdit, onSave, onShowHistory }: PackingListProps) {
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
  const lastMessageTimeRef = useRef(0);
  const shownMilestonesRef = useRef(new Set<string>());
  const wasCompleteRef = useRef(false);
  const [celebration, setCelebration] = useState<{ message: string; isCompletion: boolean } | null>(null);
  const [showNotNeeded, setShowNotNeeded] = useState(false);
  const [hideNotNeededItems, setHideNotNeededItems] = useState(false);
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
      setCelebration({ message: MILESTONE_MESSAGES['first'], isCompletion: false });
      return;
    }
    const hitPct = ([75, 50, 25] as const).find(p => pct >= p && !shownMilestonesRef.current.has(String(p)));
    if (hitPct !== undefined) {
      shownMilestonesRef.current.add(String(hitPct));
      lastMessageTimeRef.current = now;
      setCelebration({ message: MILESTONE_MESSAGES[String(hitPct)], isCompletion: false });
      return;
    }
    if (Math.random() < 0.35) {
      lastMessageTimeRef.current = now;
      showMotivationToast(PANDA_MESSAGES[Math.floor(Math.random() * PANDA_MESSAGES.length)]);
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
      const allItems = getPackingItems();
      const filteredItems = allItems.map(item => {
        const isActivityMatch = item.activities.length === 0 ||
          item.activities.some(a => tripData.activities.includes(a));
        const isWeatherMatch = !item.weather || item.weather === 'all' || item.weather === weatherCondition;
        const isGenderMatch = !item.gender || item.gender === 'all' ||
          !tripData.gender || item.gender === tripData.gender;
        const isTransportMatch = !item.transport ||
          (!!tripData.transport && item.transport === tripData.transport);

        return {
          ...item,
          status: (isActivityMatch && isWeatherMatch && isGenderMatch && isTransportMatch) ? 'pending' : 'not-needed' as ItemStatus,
          quantity: (() => {
            const q = QUANTITY_BY_DURATION[item.id];
            if (!q) return undefined;
            return Math.max(1, Math.min(Math.round(tripData.duration * q.factor) + (q.extra ?? 0), q.max));
          })(),
        };
      });
      setItems(filteredItems);
    }
  }, [tripData.activities, weatherCondition, initialItems.length]);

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
      toast(`"${currentItem.name}" deaktiviert`, {
        duration: 5000,
        action: { label: 'Rückgängig', onClick: () => {
          setItems(prev => prev.map(item => item.id === itemId ? { ...item, status: prevStatus } : item));
        }},
      });
      return;
    }

    setItems(prev => prev.map(item => item.id === itemId ? { ...item, status } : item));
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
      toast(`Kategorie "${category}" deaktiviert`, {
        duration: 5000,
        action: { label: 'Rückgängig', onClick: () => {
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
          items: c.items.filter(i => i.name.toLowerCase().includes(q)),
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
      ? todoItems.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase().trim()))
      : todoItems;
    return [
      ...base.filter(i => i.status !== 'packed'),
      ...base.filter(i => i.status === 'packed'),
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

  // Detect when all items are packed for the first time → big panda celebration
  useEffect(() => {
    const isNowComplete = stats.packed === stats.total && stats.total > 0;
    if (isNowComplete && !wasCompleteRef.current && hasUserInteracted.current) {
      setCelebration({ message: 'Alles ipackt! De Pack-Panda tanzt vor Freud! 🐼🎉', isCompletion: true });
    }
    wasCompleteRef.current = isNowComplete;
  }, [stats.packed, stats.total]);

  useEffect(() => {
    if (!hasUserInteracted.current) return;
    const timer = setTimeout(() => {
      onSaveRef.current(items, weatherCondition, weatherSnapshot);
    }, 1500);
    return () => clearTimeout(timer);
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
              aria-label="Neue Reise"
              className="flex items-center gap-2 text-white hover:text-cyan-100 transition-opacity"
            >
              <ArrowLeft className={isScrolled ? "w-4 h-4" : "w-5 h-5"} aria-hidden="true" />
              {!isScrolled && <span className="text-sm" aria-hidden="true">Neue Reise</span>}
            </button>
            <div className={`flex items-center transition-all duration-200 ${isScrolled ? 'gap-2' : 'gap-2'}`}>
              <button
                onClick={onShowHistory}
                aria-label="Bisherige Reisen"
                className={`flex items-center gap-1.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-all duration-200 ${
                  isScrolled ? 'p-2.5' : 'px-3 py-2'
                }`}
              >
                <History className="w-4 h-4" aria-hidden="true" />
                {!isScrolled && <span className="text-sm" aria-hidden="true">Historie</span>}
              </button>
              <button
                onClick={() => {
                  onSave(items, weatherCondition, weatherSnapshot);
                  setSavedFeedback(true);
                  setTimeout(() => setSavedFeedback(false), 2000);
                }}
                aria-label="Speichern"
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
                    {savedFeedback ? 'Gespeichert' : 'Speichern'}
                  </span>
                )}
              </button>
              <button
                onClick={onEdit}
                aria-label="Reise bearbeiten"
                className={`flex items-center gap-1.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-all duration-200 ${
                  isScrolled ? 'p-2.5' : 'px-3 py-2'
                }`}
              >
                <Edit className="w-4 h-4" aria-hidden="true" />
                {!isScrolled && <span className="text-sm" aria-hidden="true">Bearbeiten</span>}
              </button>
              <ThemeToggle className="p-2.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-colors" />
            </div>
          </div>

          {!isScrolled ? (
            <div className="mb-4">
              <h1 className="text-2xl font-bold text-white">
                {tripData.destination || 'Meine Packliste'}
              </h1>
              <p className="text-sm text-cyan-100">
                {tripData.startDate && tripData.endDate ? (
                  <>
                    {new Date(tripData.startDate).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })} - {new Date(tripData.endDate).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })} ({tripData.duration} {tripData.duration === 1 ? 'Tag' : 'Tage'})
                  </>
                ) : tripData.duration > 0 ? (
                  <>
                    {tripData.duration} {tripData.duration === 1 ? 'Tag' : 'Tage'}
                  </>
                ) : null}
              </p>
            </div>
          ) : (
            <div className="mb-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-white">
                  {tripData.destination || 'Meine Packliste'}
                </p>
                {tripData.duration > 0 && (
                  <span className="text-xs text-cyan-100">
                    {tripData.duration} {tripData.duration === 1 ? 'Tag' : 'Tage'}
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
                duration={tripData.duration}
                initialData={initialWeatherSnapshot}
                onWeatherResolved={(condition) => {
                  if (condition !== null) setWeatherCondition(condition);
                }}
                onWeatherLoaded={(snapshot) => setWeatherSnapshot(snapshot)}
              />
            </div>
          )}

          {!isScrolled ? (
            <div className="grid grid-cols-4 gap-2 text-center mb-4">
              <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{stats.packed}</div>
                <div className="text-xs text-emerald-50 font-medium">Gepackt</div>
              </div>
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{stats.later}</div>
                <div className="text-xs text-amber-50 font-medium">Später</div>
              </div>
              <div className="bg-cyan-800/60 backdrop-blur-sm rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{stats.pending}</div>
                <div className="text-xs text-cyan-100 font-medium">Offen</div>
              </div>
              <div className="bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg shadow-md p-3">
                <div className="text-2xl font-bold text-white">{todoStats.pending}</div>
                <div className="text-xs text-purple-50 font-medium">To Do's</div>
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
                  aria-label="Header ausklappen"
                  className="flex items-center gap-1 text-white/80 hover:text-white bg-white/20 rounded px-2 py-0.5 text-xs transition-colors"
                >
                  <ChevronUp className="w-3 h-3" />
                  <span>Aufklappen</span>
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
              <span aria-hidden="true">🐼</span> Pack-Panda ist stolz auf dich! Gute Reise! <span aria-hidden="true">🎒</span>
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
              <span>Alle Kategorien einklappen</span>
            </>
          ) : (
            <>
              <ChevronsDown className="w-4 h-4" />
              <span>Alle Kategorien ausklappen</span>
            </>
          )}
        </button>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Items suchen..."
            aria-label="Items suchen"
            className="w-full pl-9 pr-9 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-800 dark:text-gray-100"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Suche zurücksetzen"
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
              <span>Später ({stats.later})</span>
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
              <span>Nicht benötigt ({categoriesWithActive.filter(c => c.hasActive).reduce((n, c) => n + c.items.filter(i => i.status === 'not-needed').length, 0)})</span>
            </button>
          )}
          {searchQuery.trim() && (
            <p className="text-xs text-teal-600 dark:text-teal-400 px-1">
              {searchMatchCount === 0 ? 'Keine Ergebnisse' : `${searchMatchCount} Treffer`}
            </p>
          )}
          {showLaterOnly && (
            <p className="text-xs text-amber-600 dark:text-amber-400 px-1">
              {filteredCategoriesWithActive.reduce((n, c) => n + c.items.length, 0)} Items auf später
            </p>
          )}
        </div>

        {filteredTodoItems.length > 0 && (!todosAllDone || !!searchQuery.trim()) && (
          <motion.div layoutId="todos-section" layout transition={{ type: 'spring', stiffness: 250, damping: 30 }}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandTodos(!expandTodos)}
                aria-expanded={expandTodos}
                aria-label={`To Do's vor der Abreise ${expandTodos ? 'einklappen' : 'ausklappen'}`}
                className="w-full bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" aria-hidden="true">✓</span>
                    <div className="text-left">
                      <h2 className="font-semibold text-purple-800 dark:text-purple-300">To Do's vor der Abreise</h2>
                      <p className="text-xs text-purple-600 dark:text-purple-400">
                        {todoStats.pending} offen, {todoStats.done} erledigt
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
                          {todo.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateItemStatus(todo.id, todo.status === 'not-needed' ? 'pending' : 'not-needed')}
                        className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors ${
                          todo.status === 'not-needed' ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'
                        }`}
                        aria-label={`${todo.name}: ${todo.status === 'not-needed' ? 'wieder aktivieren' : 'nicht relevant'}`}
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
                    {CATEGORY_GROUPS[currentGroup!]}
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
                expandAll={searchQuery.trim() || showLaterOnly ? true : expandAll}
                isSearchActive={!!searchQuery.trim() || showLaterOnly}
                hideNotNeededItems={hideNotNeededItems}
              />
            </motion.div>
          );
        })}

        {filteredTodoItems.length > 0 && todosAllDone && !searchQuery.trim() && (
          <motion.div layoutId="todos-section" layout transition={{ type: 'spring', stiffness: 250, damping: 30 }}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandTodos(!expandTodos)}
                aria-expanded={expandTodos}
                aria-label={`To Do's vor der Abreise ${expandTodos ? 'einklappen' : 'ausklappen'}`}
                className="w-full bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" aria-hidden="true">✓</span>
                    <div className="text-left">
                      <h2 className="font-semibold text-purple-800 dark:text-purple-300">To Do's vor der Abreise</h2>
                      <p className="text-xs text-purple-600 dark:text-purple-400">
                        {todoStats.pending} offen, {todoStats.done} erledigt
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
                          {todo.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateItemStatus(todo.id, todo.status === 'not-needed' ? 'pending' : 'not-needed')}
                        className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors ${
                          todo.status === 'not-needed' ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'
                        }`}
                        aria-label={`${todo.name}: ${todo.status === 'not-needed' ? 'wieder aktivieren' : 'nicht relevant'}`}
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

        {!searchQuery.trim() && filteredCategoriesWithActive.some(c => c.hasActive && c.isFullyPacked) && (
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent"></div>
            <span className="text-xs font-bold text-teal-600 tracking-wider px-2">Fertig gepackt</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent"></div>
          </div>
        )}

        {filteredCategoriesWithActive.filter(c => c.hasActive && c.isFullyPacked).map(({ category, items: categoryItems }) => (
          <motion.div key={category} layout transition={{ type: 'spring', stiffness: 250, damping: 30 }}>
            <CategorySection
              category={category}
              items={categoryItems}
              onUpdateStatus={updateItemStatus}
              onUpdateQuantity={updateItemQuantity}
              onToggleCategoryNotNeeded={toggleCategoryNotNeeded}
              onAddItem={addCustomItem}
              onDeleteItem={deleteItem}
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
              Nicht benötigte Kategorien ({filteredCategoriesWithActive.filter(c => !c.hasActive).length})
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
                isDisabled
                expandAll={expandAll}
              />
            ))}
          </div>
        )}
        <div className="pt-8 pb-4 flex flex-col items-center gap-2 border-t border-teal-300 dark:border-teal-800">
          <p className="text-xs text-gray-500 dark:text-gray-400">Wenn dir die App gefällt:</p>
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
