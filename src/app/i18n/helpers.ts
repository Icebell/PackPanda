import type { TFunction } from 'i18next';
import type { PackingItem } from '../App';

/**
 * Resolves an item's display name in the active language. Built-in items are
 * translated by their stable `id`; custom items (and any unknown id from an
 * older saved trip) fall back to the name stored on the item.
 */
export function getItemName(t: TFunction, item: Pick<PackingItem, 'id' | 'name'>): string {
  if (item.id.startsWith('custom-')) return item.name;
  return t(`items.${item.id}`, { defaultValue: item.name });
}

/** Translates a category by its German key, falling back to the key itself. */
export function getCategoryName(t: TFunction, category: string): string {
  return t(`categories.${category}`, { defaultValue: category });
}

/** Translates a category group id (essentials, wetter, …). */
export function getCategoryGroupLabel(t: TFunction, group: string): string {
  return t(`categoryGroups.${group}`, { defaultValue: group });
}

/** Translates an activity id (beach, outdoor, …). */
export function getActivityLabel(t: TFunction, activityId: string): string {
  return t(`activities.${activityId}`, { defaultValue: activityId });
}
