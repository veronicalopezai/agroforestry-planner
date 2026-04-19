interface ElevationPoint {
  latitude: number;
  longitude: number;
  elevation: number;
}

interface ElevationResponse {
  results: ElevationPoint[];
}

export type SlopeCategory = 'low' | 'medium' | 'high';

// Open-Elevation — free, no API key
// Samples 5 points (center + 4 cardinal directions at ~111m offset) to calculate actual slope gradient
export async function fetchSlope(lat: number, lon: number): Promise<SlopeCategory> {
  // 0.001° ≈ 111m latitude, longitude offset corrected for latitude
  const latOff = 0.001;
  const lonOff = 0.001 / Math.cos((lat * Math.PI) / 180);

  const locations = [
    { latitude: lat, longitude: lon },
    { latitude: lat + latOff, longitude: lon },
    { latitude: lat - latOff, longitude: lon },
    { latitude: lat, longitude: lon + lonOff },
    { latitude: lat, longitude: lon - lonOff },
  ];

  const response = await fetch('https://api.open-elevation.com/api/v1/lookup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locations }),
  });

  if (!response.ok) throw new Error(`Open-Elevation returned ${response.status}`);

  const data: ElevationResponse = await response.json();
  const [, north, south, east, west] = data.results.map(r => r.elevation);

  // rise/run in each axis then convert to degrees
  const nsGradient = Math.abs((north - south) / 222); // 222m total N-S distance
  const ewGradient = Math.abs((east - west) / 222);
  const maxGradient = Math.max(nsGradient, ewGradient);
  const slopeDegrees = Math.atan(maxGradient) * (180 / Math.PI);

  if (slopeDegrees > 15) return 'high';
  if (slopeDegrees > 5) return 'medium';
  return 'low';
}
