import { useState, useCallback } from 'react';
import { EnvironmentData, TreeRecommendation, PlantingArea, TreeSpecies } from '@/types/farm';
import { SectorAnalysis } from '@/types/sector';

export interface FarmDesignSnapshot {
  id: string;
  name: string;
  savedAt: string;
  location: { lat: number; lon: number } | null;
  parcel: { coordinates: [number, number][]; areaHectares: number } | null;
  environmentData: EnvironmentData | null;
  sectorData: SectorAnalysis | null;
  recommendations: TreeRecommendation[];   // top 20 to keep storage lean
  plantingAreas: PlantingArea[];
  selectedTree: TreeSpecies | null;
}

const STORAGE_KEY = 'permaculture_saved_designs';

function readFromStorage(): FarmDesignSnapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FarmDesignSnapshot[]) : [];
  } catch {
    return [];
  }
}

function writeToStorage(designs: FarmDesignSnapshot[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
  } catch {
    console.warn('Could not save design to localStorage — storage may be full.');
  }
}

interface UseSavedDesignsResult {
  savedList: FarmDesignSnapshot[];
  save: (name: string, state: Omit<FarmDesignSnapshot, 'id' | 'name' | 'savedAt'>) => void;
  load: (id: string) => FarmDesignSnapshot | null;
  remove: (id: string) => void;
}

export function useSavedDesigns(): UseSavedDesignsResult {
  const [savedList, setSavedList] = useState<FarmDesignSnapshot[]>(readFromStorage);

  const save = useCallback(
    (name: string, state: Omit<FarmDesignSnapshot, 'id' | 'name' | 'savedAt'>) => {
      const design: FarmDesignSnapshot = {
        id: `design-${Date.now()}`,
        name,
        savedAt: new Date().toISOString(),
        // Keep top 20 recommendations to limit storage size
        ...state,
        recommendations: state.recommendations.slice(0, 20),
      };
      const updated = [design, ...readFromStorage()];
      writeToStorage(updated);
      setSavedList(updated);
    },
    [],
  );

  const load = useCallback((id: string): FarmDesignSnapshot | null => {
    return readFromStorage().find(d => d.id === id) ?? null;
  }, []);

  const remove = useCallback((id: string) => {
    const updated = readFromStorage().filter(d => d.id !== id);
    writeToStorage(updated);
    setSavedList(updated);
  }, []);

  return { savedList, save, load, remove };
}
