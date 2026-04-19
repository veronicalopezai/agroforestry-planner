interface SoilGridsLayer {
  name: string;
  unit_measure: { d_factor: number };
  depths: Array<{
    values: { mean: number | null };
  }>;
}

interface SoilGridsResponse {
  properties: {
    layers: SoilGridsLayer[];
  };
}

export interface SoilData {
  ph: number;
  soilType: string;
  clayPercent: number;
  sandPercent: number;
  siltPercent: number;
}

// SoilGrids (ISRIC) — free, no API key, 250m global resolution
// pH stored as pH*10 (d_factor=10), texture in g/kg (divide by 10 for %)
export async function fetchSoilData(lat: number, lon: number): Promise<SoilData> {
  const url = new URL('https://rest.isric.org/soilgrids/v2.0/properties/query');
  url.searchParams.set('lon', String(lon));
  url.searchParams.set('lat', String(lat));
  ['phh2o', 'clay', 'sand', 'silt'].forEach(p => url.searchParams.append('property', p));
  url.searchParams.set('depth', '0-30cm');
  url.searchParams.set('value', 'mean');

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error(`SoilGrids returned ${response.status}`);

  const data: SoilGridsResponse = await response.json();

  const getMean = (name: string): number | null => {
    const layer = data.properties.layers.find(l => l.name === name);
    const raw = layer?.depths[0]?.values?.mean;
    if (raw == null) return null;
    return raw / (layer!.unit_measure.d_factor ?? 1);
  };

  const ph = getMean('phh2o') ?? 6.5;
  // Texture values come back in g/kg after d_factor; divide by 10 for %
  const clayPct = (getMean('clay') ?? 200) / 10;
  const sandPct = (getMean('sand') ?? 400) / 10;
  const siltPct = (getMean('silt') ?? 400) / 10;

  let soilType: string;
  if (clayPct > 40) soilType = 'Clay';
  else if (sandPct > 65) soilType = 'Sandy loam';
  else if (siltPct > 50) soilType = 'Silt loam';
  else soilType = 'Loamy';

  return { ph, soilType, clayPercent: clayPct, sandPercent: sandPct, siltPercent: siltPct };
}
