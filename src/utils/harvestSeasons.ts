// Calculate harvest season based on tree type and location
export function getHarvestSeason(
  commonName: string,
  latitude: number,
  timeToFirstHarvest?: number | null
): string {
  const isNorthernHemisphere = latitude >= 0;
  
  // Default harvest periods for different tree categories
  const harvestPatterns: Record<string, { north: string; south: string }> = {
    // Citrus
    'Orange': { north: 'Dec-May', south: 'Jun-Nov' },
    'Lemon': { north: 'Year-round', south: 'Year-round' },
    'Lime': { north: 'Year-round', south: 'Year-round' },
    'Grapefruit': { north: 'Dec-Jun', south: 'Jun-Dec' },
    
    // Stone fruits
    'Peach': { north: 'Jun-Aug', south: 'Dec-Feb' },
    'Cherry': { north: 'May-Jul', south: 'Nov-Jan' },
    'Plum': { north: 'Jul-Sep', south: 'Jan-Mar' },
    'Apricot': { north: 'Jun-Aug', south: 'Dec-Feb' },
    
    // Pome fruits
    'Apple': { north: 'Aug-Nov', south: 'Feb-May' },
    'Pear': { north: 'Aug-Oct', south: 'Feb-Apr' },
    
    // Berries
    'Blueberry': { north: 'Jun-Aug', south: 'Dec-Feb' },
    'Raspberry': { north: 'Jun-Sep', south: 'Dec-Mar' },
    'Blackberry': { north: 'Jul-Sep', south: 'Jan-Mar' },
    
    // Nuts
    'Almond': { north: 'Aug-Oct', south: 'Feb-Apr' },
    'Walnut': { north: 'Sep-Nov', south: 'Mar-May' },
    'Pecan': { north: 'Oct-Dec', south: 'Apr-Jun' },
    'Chestnut': { north: 'Sep-Oct', south: 'Mar-Apr' },
    
    // Tropical/Subtropical
    'Avocado': { north: 'Mar-Sep', south: 'Sep-Mar' },
    'Mango': { north: 'May-Sep', south: 'Nov-Mar' },
    'Fig': { north: 'Jun-Sep', south: 'Dec-Mar' },
    'Olive': { north: 'Sep-Dec', south: 'Mar-Jun' },
    'Date Palm': { north: 'Sep-Dec', south: 'Mar-Jun' },
  };
  
  // Find matching pattern
  const pattern = Object.entries(harvestPatterns).find(([key]) => 
    commonName.toLowerCase().includes(key.toLowerCase())
  );
  
  if (pattern) {
    const season = isNorthernHemisphere ? pattern[1].north : pattern[1].south;
    const yearsToHarvest = timeToFirstHarvest || 3;
    return `${season} (from year ${yearsToHarvest})`;
  }
  
  // Default fallback
  const defaultSeason = isNorthernHemisphere ? 'Summer-Fall' : 'Winter-Spring';
  const yearsToHarvest = timeToFirstHarvest || 3;
  return `${defaultSeason} (from year ${yearsToHarvest})`;
}