import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Plus, Trash2, Search, X, Ban, Pin, Download, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PackingItem, SavedTrip } from '../App';
import { getPackingItems, DefaultListPrefs } from '../utils/packingData';
import { buildBackup, downloadJson, parseBackup, ParsedBackup } from '../utils/backup';
import { CATEGORIES, getCategoryIcon, sortCategoriesByOrder } from '../types/categories';
import { getItemName, getCategoryName } from '../i18n/helpers';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';

interface DefaultListEditorProps {
  prefs: DefaultListPrefs;
  onChange: (prefs: DefaultListPrefs) => void;
  onBack: () => void;
  savedTrips: SavedTrip[];
  onImport: (data: ParsedBackup) => void;
}

export function DefaultListEditor({ prefs, onChange, onBack, savedTrips, onImport }: DefaultListEditorProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Sonstiges');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const catalog = useMemo(() => getPackingItems().filter(i => i.category !== "To Do's"), []);

  // Auswählbare Kategorien für eigene Items (ohne To Do's)
  const categoryOptions = useMemo(
    () => CATEGORIES.filter(c => c.name !== "To Do's").sort((a, b) => a.order - b.order),
    [],
  );

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const byCategory = new Map<string, PackingItem[]>();
    for (const item of catalog) {
      if (q && !getItemName(t, item).toLowerCase().includes(q)) continue;
      if (!byCategory.has(item.category)) byCategory.set(item.category, []);
      byCategory.get(item.category)!.push(item);
    }
    return sortCategoriesByOrder([...byCategory.keys()]).map(name => ({
      category: name,
      items: byCategory.get(name)!,
    }));
  }, [catalog, search, t]);

  const isNever = (id: string) => prefs.neverItems.includes(id);
  const isAlways = (id: string) => prefs.alwaysItems.includes(id);

  const toggleNever = (id: string) => {
    if (isNever(id)) {
      onChange({ ...prefs, neverItems: prefs.neverItems.filter(x => x !== id) });
    } else {
      onChange({
        ...prefs,
        neverItems: [...prefs.neverItems, id],
        alwaysItems: prefs.alwaysItems.filter(x => x !== id),
      });
    }
  };

  const toggleAlways = (id: string) => {
    if (isAlways(id)) {
      onChange({ ...prefs, alwaysItems: prefs.alwaysItems.filter(x => x !== id) });
    } else {
      onChange({
        ...prefs,
        alwaysItems: [...prefs.alwaysItems, id],
        neverItems: prefs.neverItems.filter(x => x !== id),
      });
    }
  };

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    const item: PackingItem = {
      id: `custom-pref-${Date.now()}`,
      name,
      category: newCategory,
      status: 'pending',
      activities: [],
      weather: 'all',
    };
    onChange({ ...prefs, customItems: [...prefs.customItems, item] });
    setNewName('');
  };

  const removeCustom = (id: string) => {
    onChange({ ...prefs, customItems: prefs.customItems.filter(i => i.id !== id) });
  };

  const handleExport = () => {
    const now = new Date();
    downloadJson(`packpanda-backup-${now.toISOString().slice(0, 10)}.json`, buildBackup(prefs, savedTrips, now.toISOString()));
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // zurücksetzen, damit dieselbe Datei erneut wählbar ist
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImport(parseBackup(String(reader.result)));
        toast(t('ui.defaults.importSuccess'), { icon: '🐼' });
      } catch {
        toast(t('ui.defaults.importError'));
      }
    };
    reader.onerror = () => toast(t('ui.defaults.importError'));
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="sticky top-0 bg-gradient-to-r from-cyan-500 to-teal-500 shadow-lg z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={onBack}
              aria-label={t('ui.back')}
              className="flex items-center gap-2 text-white hover:text-cyan-100 transition-opacity"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              <span className="text-sm">{t('ui.back')}</span>
            </button>
            <div className="flex items-center gap-2">
              <LanguageSelector className="p-2.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-colors" />
              <ThemeToggle className="p-2.5 text-white hover:text-cyan-100 bg-white/20 backdrop-blur-sm rounded-lg transition-colors" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white">{t('ui.defaults.title')}</h1>
          <p className="text-sm text-cyan-100">{t('ui.defaults.subtitle')}</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Sichern & Wiederherstellen */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          <h2 className="font-semibold text-teal-800 dark:text-teal-200 mb-1">{t('ui.defaults.backupTitle')}</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{t('ui.defaults.backupHint')}</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white rounded-lg hover:from-cyan-600 hover:to-teal-600 text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              <span>{t('ui.defaults.export')}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border-2 border-cyan-300 dark:border-cyan-700 text-teal-700 dark:text-teal-300 rounded-lg hover:bg-cyan-50 dark:hover:bg-gray-600 text-sm font-medium"
            >
              <Upload className="w-4 h-4" />
              <span>{t('ui.defaults.import')}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Eigene Dauer-Items */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          <h2 className="font-semibold text-teal-800 dark:text-teal-200 mb-1">{t('ui.defaults.customTitle')}</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{t('ui.defaults.customHint')}</p>
          <form onSubmit={addCustom} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder={t('ui.defaults.customPlaceholder')}
              className="flex-1 px-3 py-2 border-2 border-cyan-200 dark:border-cyan-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            <select
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              aria-label={t('ui.defaults.categoryLabel')}
              className="px-3 py-2 border-2 border-cyan-200 dark:border-cyan-700 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            >
              {categoryOptions.map(c => (
                <option key={c.name} value={c.name}>{getCategoryName(t, c.name)}</option>
              ))}
            </select>
            <button
              type="submit"
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white rounded-lg hover:from-cyan-600 hover:to-teal-600 text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>{t('ui.defaults.add')}</span>
            </button>
          </form>
          {prefs.customItems.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {prefs.customItems.map(item => (
                <li key={item.id} className="flex items-center justify-between gap-2 bg-gray-50 dark:bg-gray-700/40 rounded-lg px-3 py-2">
                  <span className="text-sm text-gray-800 dark:text-gray-100">
                    {item.name}
                    <span className="ml-2 text-xs text-teal-600 dark:text-teal-400">{getCategoryName(t, item.category)}</span>
                  </span>
                  <button
                    onClick={() => removeCustom(item.id)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                    aria-label={t('ui.defaults.removeCustomAria', { name: item.name })}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Suche */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('ui.searchPlaceholder')}
            aria-label={t('ui.searchAria')}
            className="w-full pl-9 pr-9 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-800 dark:text-gray-100"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label={t('ui.searchReset')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Katalog: pro Item "Nie" / "Immer" markieren */}
        {grouped.map(({ category, items }) => (
          <div key={category} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
            <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-cyan-50 to-teal-50 dark:from-gray-700 dark:to-gray-700">
              <span className="text-xl" aria-hidden="true">{getCategoryIcon(category)}</span>
              <h3 className="font-semibold text-teal-800 dark:text-teal-200">{getCategoryName(t, category)}</h3>
            </div>
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {items.map(item => (
                <li key={item.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <span className={`text-sm text-left ${isNever(item.id) ? 'text-gray-400 line-through' : 'text-gray-800 dark:text-gray-100'}`}>
                    {getItemName(t, item)}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => toggleNever(item.id)}
                      aria-pressed={isNever(item.id)}
                      aria-label={t('ui.defaults.neverAria', { name: getItemName(t, item) })}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                        isNever(item.id)
                          ? 'bg-gray-400 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>{t('ui.defaults.never')}</span>
                    </button>
                    <button
                      onClick={() => toggleAlways(item.id)}
                      aria-pressed={isAlways(item.id)}
                      aria-label={t('ui.defaults.alwaysAria', { name: getItemName(t, item) })}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                        isAlways(item.id)
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white'
                          : 'bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 hover:bg-teal-100'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                      <span>{t('ui.defaults.always')}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
