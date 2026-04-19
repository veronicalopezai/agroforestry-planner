export interface TreeSpecies {
  id: string;
  common_name: string;
  scientific_name: string;
  category: 'fruit' | 'nut' | 'timber' | 'other';
  
  // Economics
  price_per_kg_fruit: number | null;
  average_yield_per_year: number | null;
  yield_by_year: YieldByYear[];
  time_to_first_harvest_years: number | null;
  cost_per_tree: number;
  planting_cost_per_tree: number;
  
  // Labor
  maintenance_hours_per_year: number | null;
  harvest_hours_per_year: number | null;
  
  // Water & Inputs
  water_consumption_liters_per_year: number | null;
  fertilizer_needs: string | null;
  
  // Agronomy
  ideal_temperature_min: number | null;
  ideal_temperature_max: number | null;
  ideal_rainfall_min_mm: number | null;
  ideal_rainfall_max_mm: number | null;
  ideal_soil_type: string | null;
  ideal_soil_ph_min: number | null;
  ideal_soil_ph_max: number | null;
  sunlight_requirement: 'full sun' | 'partial shade' | 'shade tolerant' | null;
  hardiness_zone: string | null;
  pest_disease_notes: string | null;
  pollination_notes: string | null;
  
  // Nutrition
  calories_per_100g: number | null;
  key_nutrients: string | null;
  health_benefits: string | null;
  
  created_at: string;
  updated_at: string;
}

export interface YieldByYear {
  year: number;
  yieldKg: number;
}

export interface EnvironmentData {
  averageTemperature: number;
  annualRainfallMm: number;
  soilType: string;
  soilPh: number;
  elevation: number;
  slope: 'low' | 'medium' | 'high';
  sunlight: 'full sun' | 'partial shade' | 'shade tolerant';
  growingSeasonDays: number;
  latitude?: number;
  longitude?: number;
  monthlyData?: {
    months: string[];
    temperature: number[];
    rainfall: number[];
    sunshineHours: number[];
  };
}

export interface PlantingArea {
  id: string;
  coordinates: [number, number][];
  treeSpeciesId: string;
  treesPerHectare: number;
  areaHectares: number;
  numberOfTrees: number;
}

export interface TreeRecommendation extends TreeSpecies {
  suitabilityScore: number;
  explanation: string;
}

export interface SolarArea {
  id: string;
  coordinates: [number, number][];
  areaHectares: number;
  areaM2: number;
}

export interface FarmAnalytics {
  totalInitialInvestment: number;
  projectedRevenueByYear: { year: number; revenue: number }[];
  breakEvenYear: number | null;
  totalWaterConsumptionPerYear: number;
  totalMaintenanceHoursPerYear: number;
  totalHarvestHoursPerYear: number;
  speciesMetrics: SpeciesMetrics[];
}

export interface SpeciesMetrics {
  treeSpecies: TreeSpecies;
  numberOfTrees: number;
  yearlyRevenueAfterMaturity: number;
  totalWaterConsumption: number;
  totalMaintenanceHours: number;
  totalHarvestHours: number;
  waterEfficiency: number; // kg per liter
}
