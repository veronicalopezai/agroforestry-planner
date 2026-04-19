import { TreeSpecies } from './farm';

export type SuccessionPhase = 'pioneer' | 'establishment' | 'mature' | 'climax';

export interface SuccessionEntry {
  species: TreeSpecies;
  phase: SuccessionPhase;
  plantYear: number;       // recommended year to plant (1-indexed)
  peakYear: number;        // year first full harvest is reached
  durationYears: number;   // how long the species remains productive/dominant
  role: string;            // human-readable role in the system
}
