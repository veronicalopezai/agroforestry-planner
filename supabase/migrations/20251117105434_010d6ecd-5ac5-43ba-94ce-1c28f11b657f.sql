-- Create tree species table with comprehensive data
CREATE TABLE public.tree_species (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  common_name TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('fruit', 'nut', 'timber', 'other')),
  
  -- Economics
  price_per_kg_fruit DECIMAL(10, 2),
  average_yield_per_year DECIMAL(10, 2),
  yield_by_year JSONB DEFAULT '[]'::jsonb,
  time_to_first_harvest_years INTEGER,
  cost_per_tree DECIMAL(10, 2) NOT NULL,
  planting_cost_per_tree DECIMAL(10, 2) NOT NULL,
  
  -- Labor
  maintenance_hours_per_year DECIMAL(6, 2),
  harvest_hours_per_year DECIMAL(6, 2),
  
  -- Water & Inputs
  water_consumption_liters_per_year INTEGER,
  fertilizer_needs TEXT,
  
  -- Agronomy
  ideal_temperature_min DECIMAL(5, 2),
  ideal_temperature_max DECIMAL(5, 2),
  ideal_rainfall_min_mm INTEGER,
  ideal_rainfall_max_mm INTEGER,
  ideal_soil_type TEXT,
  ideal_soil_ph_min DECIMAL(3, 1),
  ideal_soil_ph_max DECIMAL(3, 1),
  sunlight_requirement TEXT CHECK (sunlight_requirement IN ('full sun', 'partial shade', 'shade tolerant')),
  hardiness_zone TEXT,
  pest_disease_notes TEXT,
  pollination_notes TEXT,
  
  -- Nutrition (for fruit/nut)
  calories_per_100g INTEGER,
  key_nutrients TEXT,
  health_benefits TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (public read access for this use case)
ALTER TABLE public.tree_species ENABLE ROW LEVEL SECURITY;

-- Allow public read access to tree species
CREATE POLICY "Public can read tree species"
  ON public.tree_species
  FOR SELECT
  USING (true);

-- Create index for faster lookups
CREATE INDEX idx_tree_species_category ON public.tree_species(category);
CREATE INDEX idx_tree_species_common_name ON public.tree_species(common_name);

-- Insert seed data with 15 diverse tree species
INSERT INTO public.tree_species (
  common_name, scientific_name, category,
  price_per_kg_fruit, average_yield_per_year, time_to_first_harvest_years,
  cost_per_tree, planting_cost_per_tree,
  maintenance_hours_per_year, harvest_hours_per_year,
  water_consumption_liters_per_year, fertilizer_needs,
  ideal_temperature_min, ideal_temperature_max,
  ideal_rainfall_min_mm, ideal_rainfall_max_mm,
  ideal_soil_type, ideal_soil_ph_min, ideal_soil_ph_max,
  sunlight_requirement, hardiness_zone, pest_disease_notes, pollination_notes,
  calories_per_100g, key_nutrients, health_benefits,
  yield_by_year
) VALUES
-- Fruit trees
('Apple', 'Malus domestica', 'fruit', 
 3.50, 50, 3, 25, 15, 8, 20, 500, 'Moderate nitrogen in spring',
 -5, 25, 600, 1200, 'Loamy', 6.0, 7.0,
 'full sun', '3-8', 'Susceptible to apple scab and codling moth', 'Requires cross-pollination',
 52, 'Vitamin C, fiber, antioxidants', 'Supports heart health and digestive wellness',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":5},{"year":3,"yieldKg":20},{"year":4,"yieldKg":40},{"year":5,"yieldKg":50},{"year":6,"yieldKg":50},{"year":7,"yieldKg":55},{"year":8,"yieldKg":55},{"year":9,"yieldKg":60},{"year":10,"yieldKg":60}]'::jsonb),

('Pear', 'Pyrus communis', 'fruit',
 4.00, 45, 4, 28, 15, 8, 18, 550, 'Moderate fertilizer needs',
 -10, 28, 600, 1000, 'Loamy', 6.0, 7.5,
 'full sun', '4-8', 'Fire blight susceptible', 'Requires cross-pollination',
 57, 'Vitamin C, fiber, potassium', 'Good for digestive health',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":10},{"year":4,"yieldKg":25},{"year":5,"yieldKg":45},{"year":6,"yieldKg":45},{"year":7,"yieldKg":50},{"year":8,"yieldKg":50},{"year":9,"yieldKg":50},{"year":10,"yieldKg":55}]'::jsonb),

('Cherry', 'Prunus avium', 'fruit',
 8.00, 30, 4, 35, 20, 10, 25, 600, 'Light nitrogen, potassium in spring',
 -5, 30, 600, 900, 'Sandy loam', 6.0, 7.5,
 'full sun', '5-8', 'Birds, cherry fruit fly', 'Some self-fertile varieties',
 63, 'Vitamin C, anthocyanins', 'Anti-inflammatory properties',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":5},{"year":4,"yieldKg":15},{"year":5,"yieldKg":30},{"year":6,"yieldKg":30},{"year":7,"yieldKg":35},{"year":8,"yieldKg":35},{"year":9,"yieldKg":35},{"year":10,"yieldKg":40}]'::jsonb),

('Olive', 'Olea europaea', 'fruit',
 6.50, 25, 5, 40, 25, 6, 30, 400, 'Low fertilizer needs',
 5, 40, 300, 800, 'Well-drained clay', 7.0, 8.5,
 'full sun', '8-11', 'Olive fruit fly, peacock spot', 'Wind-pollinated',
 115, 'Healthy fats, vitamin E', 'Heart health, anti-inflammatory',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":0},{"year":4,"yieldKg":5},{"year":5,"yieldKg":15},{"year":6,"yieldKg":25},{"year":7,"yieldKg":25},{"year":8,"yieldKg":30},{"year":9,"yieldKg":30},{"year":10,"yieldKg":30}]'::jsonb),

('Peach', 'Prunus persica', 'fruit',
 5.00, 40, 3, 30, 18, 12, 22, 700, 'Regular nitrogen and potassium',
 -10, 35, 600, 1000, 'Sandy loam', 6.0, 7.0,
 'full sun', '5-9', 'Peach leaf curl, brown rot', 'Self-fertile',
 39, 'Vitamin C, vitamin A', 'Skin health, immune support',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":8},{"year":3,"yieldKg":25},{"year":4,"yieldKg":40},{"year":5,"yieldKg":45},{"year":6,"yieldKg":45},{"year":7,"yieldKg":50},{"year":8,"yieldKg":50},{"year":9,"yieldKg":50},{"year":10,"yieldKg":50}]'::jsonb),

('Fig', 'Ficus carica', 'fruit',
 7.00, 35, 2, 28, 15, 5, 15, 450, 'Low fertilizer needs',
 -5, 40, 400, 900, 'Well-drained loam', 6.0, 8.0,
 'full sun', '7-11', 'Generally pest-resistant', 'Self-fertile',
 74, 'Fiber, potassium, calcium', 'Digestive health, bone strength',
 '[{"year":1,"yieldKg":5},{"year":2,"yieldKg":20},{"year":3,"yieldKg":35},{"year":4,"yieldKg":40},{"year":5,"yieldKg":40},{"year":6,"yieldKg":45},{"year":7,"yieldKg":45},{"year":8,"yieldKg":45},{"year":9,"yieldKg":50},{"year":10,"yieldKg":50}]'::jsonb),

-- Nut trees
('Walnut', 'Juglans regia', 'nut',
 12.00, 40, 7, 50, 30, 8, 35, 800, 'Moderate nitrogen',
 -10, 35, 600, 1200, 'Deep loamy', 6.0, 7.5,
 'full sun', '4-9', 'Walnut blight, aphids', 'Wind-pollinated',
 654, 'Omega-3, protein, vitamin E', 'Brain health, heart health',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":0},{"year":4,"yieldKg":0},{"year":5,"yieldKg":5},{"year":6,"yieldKg":10},{"year":7,"yieldKg":25},{"year":8,"yieldKg":40},{"year":9,"yieldKg":45},{"year":10,"yieldKg":50}]'::jsonb),

('Almond', 'Prunus dulcis', 'nut',
 15.00, 35, 5, 45, 28, 10, 40, 1000, 'High nitrogen and potassium',
 5, 40, 300, 700, 'Sandy loam', 6.0, 8.0,
 'full sun', '7-9', 'Navel orangeworm, mites', 'Requires cross-pollination',
 579, 'Protein, healthy fats, vitamin E', 'Heart health, weight management',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":0},{"year":4,"yieldKg":5},{"year":5,"yieldKg":20},{"year":6,"yieldKg":35},{"year":7,"yieldKg":40},{"year":8,"yieldKg":40},{"year":9,"yieldKg":45},{"year":10,"yieldKg":45}]'::jsonb),

('Chestnut', 'Castanea sativa', 'nut',
 10.00, 50, 5, 40, 25, 8, 30, 700, 'Moderate fertilizer',
 -15, 35, 600, 1400, 'Sandy loam', 4.5, 6.5,
 'full sun', '4-8', 'Chestnut blight', 'Requires pollinator',
 213, 'Carbohydrates, fiber, vitamin C', 'Energy, digestive health',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":0},{"year":4,"yieldKg":5},{"year":5,"yieldKg":25},{"year":6,"yieldKg":45},{"year":7,"yieldKg":50},{"year":8,"yieldKg":55},{"year":9,"yieldKg":60},{"year":10,"yieldKg":60}]'::jsonb),

('Hazelnut', 'Corylus avellana', 'nut',
 11.00, 30, 4, 35, 22, 7, 28, 600, 'Low to moderate nitrogen',
 -15, 30, 600, 1200, 'Well-drained loam', 5.5, 7.5,
 'partial shade', '4-9', 'Eastern filbert blight', 'Wind-pollinated, needs multiple trees',
 628, 'Healthy fats, vitamin E, folate', 'Heart health, antioxidant',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":5},{"year":4,"yieldKg":15},{"year":5,"yieldKg":30},{"year":6,"yieldKg":35},{"year":7,"yieldKg":35},{"year":8,"yieldKg":40},{"year":9,"yieldKg":40},{"year":10,"yieldKg":40}]'::jsonb),

-- Timber & other
('Oak', 'Quercus robur', 'timber',
 NULL, NULL, NULL, 20, 12, 3, 0, 400, 'Minimal fertilizer',
 -20, 35, 600, 1500, 'Well-drained clay loam', 5.0, 7.5,
 'full sun', '4-8', 'Oak wilt, gypsy moth', 'Wind-pollinated',
 NULL, NULL, 'Provides wildlife habitat, carbon sequestration',
 '[]'::jsonb),

('Black Locust', 'Robinia pseudoacacia', 'timber',
 NULL, NULL, NULL, 15, 10, 2, 0, 300, 'Nitrogen-fixing, minimal needs',
 -20, 38, 400, 1200, 'Various soil types', 4.5, 8.0,
 'full sun', '4-9', 'Generally pest-resistant', 'Insect-pollinated',
 NULL, NULL, 'Fast-growing, nitrogen fixation, erosion control',
 '[]'::jsonb),

('Poplar', 'Populus species', 'timber',
 NULL, NULL, NULL, 12, 8, 2, 0, 800, 'High nitrogen needs',
 -30, 35, 500, 1500, 'Moist loam', 5.5, 8.0,
 'full sun', '3-9', 'Cankers, leaf beetles', 'Wind-pollinated',
 NULL, NULL, 'Fast growth, biomass production, windbreaks',
 '[]'::jsonb),

('Mulberry', 'Morus alba', 'fruit',
 4.50, 60, 3, 22, 12, 6, 35, 500, 'Low fertilizer needs',
 -10, 40, 500, 1300, 'Well-drained loam', 5.5, 7.0,
 'full sun', '5-9', 'Generally pest-resistant', 'Self-fertile',
 43, 'Vitamin C, iron, antioxidants', 'Immune support, blood health',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":10},{"year":3,"yieldKg":40},{"year":4,"yieldKg":60},{"year":5,"yieldKg":70},{"year":6,"yieldKg":70},{"year":7,"yieldKg":75},{"year":8,"yieldKg":75},{"year":9,"yieldKg":80},{"year":10,"yieldKg":80}]'::jsonb),

('Avocado', 'Persea americana', 'fruit',
 9.00, 60, 4, 55, 35, 12, 50, 1200, 'Moderate nitrogen and zinc',
 10, 40, 800, 1500, 'Well-drained sandy loam', 6.0, 7.5,
 'full sun', '9-11', 'Root rot, thrips', 'Requires pollinator for best yield',
 160, 'Healthy fats, potassium, folate', 'Heart health, nutrient absorption',
 '[{"year":1,"yieldKg":0},{"year":2,"yieldKg":0},{"year":3,"yieldKg":10},{"year":4,"yieldKg":30},{"year":5,"yieldKg":60},{"year":6,"yieldKg":70},{"year":7,"yieldKg":75},{"year":8,"yieldKg":80},{"year":9,"yieldKg":80},{"year":10,"yieldKg":85}]'::jsonb);