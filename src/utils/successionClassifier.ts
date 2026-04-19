import { TreeSpecies } from '@/types/farm';
import { SuccessionEntry, SuccessionPhase } from '@/types/succession';

// Phase boundaries based on years to first harvest
const PHASE_THRESHOLDS: Record<SuccessionPhase, number> = {
  pioneer: 2,       // 0–2 years
  establishment: 5, // 3–5 years
  mature: 10,       // 6–10 years
  climax: Infinity, // 11+ years
};

function getPhase(tree: TreeSpecies): SuccessionPhase {
  const harvest = tree.time_to_first_harvest_years ?? 5;
  if (harvest <= PHASE_THRESHOLDS.pioneer)       return 'pioneer';
  if (harvest <= PHASE_THRESHOLDS.establishment) return 'establishment';
  if (harvest <= PHASE_THRESHOLDS.mature)        return 'mature';
  return 'climax';
}

function getRole(tree: TreeSpecies, phase: SuccessionPhase): string {
  if (phase === 'pioneer') {
    return 'Establishes quickly; creates shelter and builds soil for slower species';
  }
  if (tree.category === 'timber' && phase === 'climax') {
    return 'Long-term structural and economic anchor of the system';
  }
  if (phase === 'climax') {
    return 'Climax producer — full system cornerstone once established';
  }
  if (phase === 'mature') {
    return 'Mature food producer; begins yielding as the canopy closes';
  }
  return 'Building productivity while the system gains structure';
}

// Stagger planting: pioneers go in year 1, later species in years 2 or 3
// to let pioneers condition the soil first
const PLANT_YEAR: Record<SuccessionPhase, number> = {
  pioneer:       1,
  establishment: 1,
  mature:        2,
  climax:        3,
};

// How long (years) a species remains the dominant element in that layer
const DURATION: Record<SuccessionPhase, number> = {
  pioneer:       6,
  establishment: 12,
  mature:        20,
  climax:        35,
};

export function classifySuccession(species: TreeSpecies[]): SuccessionEntry[] {
  return species.map(tree => {
    const phase = getPhase(tree);
    const plantYear = PLANT_YEAR[phase];
    const peakYear = plantYear + (tree.time_to_first_harvest_years ?? 5);
    return {
      species: tree,
      phase,
      plantYear,
      peakYear,
      durationYears: DURATION[phase],
      role: getRole(tree, phase),
    };
  });
}
