interface ElevationPoint {
  latitude: number;
  longitude: number;
  elevation: number;
}

interface ElevationResponse {
  results: ElevationPoint[];
}

export type SlopeCategory = 'low' | 'medium' | 'high';

interface ElevationProfile {
  slope: SlopeCategory;
  aspectAzimuth: number;     // degrees from North; direction the slope faces (downhill)
  centerElevation: number;
}

async function queryElevationProfile(lat: number, lon: number): Promise<ElevationProfile> {
  // 0.001° ≈ 111m latitude; longitude offset corrected for latitude
  const latOff = 0.001;
  const lonOff = 0.001 / Math.cos((lat * Math.PI) / 180);

  const locations = [
    { latitude: lat, longitude: lon },           // center
    { latitude: lat + latOff, longitude: lon },  // north
    { latitude: lat - latOff, longitude: lon },  // south
    { latitude: lat, longitude: lon + lonOff },  // east
    { latitude: lat, longitude: lon - lonOff },  // west
  ];

  const response = await fetch('https://api.open-elevation.com/api/v1/lookup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locations }),
  });

  if (!response.ok) throw new Error(`Open-Elevation returned ${response.status}`);

  const data: ElevationResponse = await response.json();
  const [center, north, south, east, west] = data.results.map(r => r.elevation);

  // Rise/run in each axis → slope degrees
  const nsGradient = (north - south) / 222;  // signed: positive = slopes north
  const ewGradient = (east - west) / 222;    // signed: positive = slopes east
  const maxGradient = Math.max(Math.abs(nsGradient), Math.abs(ewGradient));
  const slopeDegrees = Math.atan(maxGradient) * (180 / Math.PI);

  const slope: SlopeCategory = slopeDegrees > 15 ? 'high' : slopeDegrees > 5 ? 'medium' : 'low';

  // Aspect: direction the slope faces = downhill direction (atan2 of gradient vector)
  // nsGradient > 0 means higher in north → slopes downhill to south (azimuth 180°)
  const aspectRad = Math.atan2(ewGradient, nsGradient);
  const aspectAzimuth = ((aspectRad * (180 / Math.PI)) + 360) % 360;

  return { slope, aspectAzimuth, centerElevation: center };
}

// Open-Elevation — free, no API key
export async function fetchSlope(lat: number, lon: number): Promise<SlopeCategory> {
  const profile = await queryElevationProfile(lat, lon);
  return profile.slope;
}

export async function fetchAspectAzimuth(lat: number, lon: number): Promise<number> {
  const profile = await queryElevationProfile(lat, lon);
  return profile.aspectAzimuth;
}
