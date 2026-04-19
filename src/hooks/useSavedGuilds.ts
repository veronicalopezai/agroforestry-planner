import { useState } from 'react';
import { PermacultureLayer } from '@/types/guild';

export interface SavedGuildEntry {
  id: string;
  name: string;
  savedAt: string;
  layers: Record<PermacultureLayer, string[]>; // layer → array of species names
}

const STORAGE_KEY = 'permaculture_saved_guilds';

function load(): SavedGuildEntry[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function useSavedGuilds() {
  const [savedGuilds, setSavedGuilds] = useState<SavedGuildEntry[]>(load);

  const saveGuild = (name: string, layers: Record<PermacultureLayer, string[]>) => {
    const entry: SavedGuildEntry = {
      id: `guild-${Date.now()}`,
      name,
      savedAt: new Date().toISOString(),
      layers,
    };
    const updated = [...load(), entry];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSavedGuilds(updated);
    return entry;
  };

  const removeGuild = (id: string) => {
    const updated = load().filter(g => g.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSavedGuilds(updated);
  };

  return { savedGuilds, saveGuild, removeGuild };
}
