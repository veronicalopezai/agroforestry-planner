import { PlantingArea, TreeSpecies } from '@/types/farm';

// Per-species mature sequestration rates (kg CO₂ / tree / year).
// Sources: IPCC Tier 1 biomass tables, peer-reviewed agroforestry studies.
const SPECIES_RATES: Record<string, number> = {
  oak: 22, walnut: 18, chestnut: 20, alder: 18, 'black locust': 22,
  maple: 16, pine: 18, eucalyptus: 28, willow: 20, poplar: 25,
  apple: 8, pear: 7, plum: 6, cherry: 9, peach: 7, apricot: 6,
  fig: 8, olive: 6, persimmon: 9, loquat: 8, quince: 7, medlar: 7,
  mulberry: 12, elderberry: 8, hazel: 10, almond: 7, pomegranate: 6,
  lemon: 7, orange: 8, lime: 7, serviceberry: 8,
  mango: 15, avocado: 12, banana: 8, papaya: 5, moringa: 15,
  coconut: 12, cacao: 10, passionfruit: 5, grape: 4, kiwi: 5,
  pecan: 16, elder: 8,
};

const CATEGORY_DEFAULTS: Record<string, number> = {
  fruit: 8, nut: 15, timber: 20, other: 10,
};

function getRateForTree(tree: TreeSpecies): number {
  const key = tree.common_name.toLowerCase().trim();
  if (SPECIES_RATES[key]) return SPECIES_RATES[key];
  const partial = Object.keys(SPECIES_RATES).find(k => key.includes(k) || k.includes(key));
  return partial ? SPECIES_RATES[partial] : (CATEGORY_DEFAULTS[tree.category] ?? 10);
}

// Carbon ramp-up: trees build to full sequestration capacity at maturity.
// Uses a sigmoid-like ramp reaching 100% at time_to_first_harvest_years.
function rampFactor(year: number, maturityYear: number): number {
  if (year >= maturityYear) return 1;
  return Math.max(0.1, year / maturityYear);
}

export interface CarbonResult {
  totalKgCO2PerYear: number;           // at full maturity
  cumulativeByYear: { year: number; kgCO2: number }[];
  perSpecies: { name: string; kgCO2PerYear: number; trees: number }[];
  equivalents: {
    carKmPerYear: number;              // km driving avoided annually at maturity
    returnFlights20yr: number;         // short-haul return flights over 20 years
    homesHeatingPerYear: number;       // homes' annual heating offset
  };
}

export function calculateCarbon(
  plantingAreas: PlantingArea[],
  treeSpecies: TreeSpecies[],
): CarbonResult {
  const entries = plantingAreas
    .map(area => {
      const tree = treeSpecies.find(t => t.id === area.treeSpeciesId);
      if (!tree) return null;
      return {
        tree,
        trees: area.numberOfTrees,
        rate: getRateForTree(tree),
        maturityYear: tree.time_to_first_harvest_years ?? 5,
      };
    })
    .filter((e): e is NonNullable<typeof e> => e !== null);

  const totalKgCO2PerYear = entries.reduce(
    (sum, e) => sum + e.trees * e.rate, 0,
  );

  // Year-by-year cumulative, accounting for ramp-up
  let cumulative = 0;
  const cumulativeByYear = Array.from({ length: 20 }, (_, i) => {
    const year = i + 1;
    const yearlyTotal = entries.reduce(
      (sum, e) => sum + e.trees * e.rate * rampFactor(year, e.maturityYear), 0,
    );
    cumulative += yearlyTotal;
    return { year, kgCO2: Math.round(cumulative) };
  });

  const perSpecies = entries.map(e => ({
    name: e.tree.common_name,
    kgCO2PerYear: Math.round(e.trees * e.rate),
    trees: e.trees,
  }));

  const total20yr = cumulativeByYear[19]?.kgCO2 ?? 0;

  return {
    totalKgCO2PerYear: Math.round(totalKgCO2PerYear),
    cumulativeByYear,
    perSpecies,
    equivalents: {
      carKmPerYear: Math.round(totalKgCO2PerYear / 0.21),        // 0.21 kg CO₂/km
      returnFlights20yr: Math.round(total20yr / 255),            // 255 kg CO₂/short-haul return
      homesHeatingPerYear: Math.round(totalKgCO2PerYear / 2500), // 2,500 kg CO₂/home/yr heating
    },
  };
}
