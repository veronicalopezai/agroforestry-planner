import { WindData, CardinalDirection } from '@/types/sector';

interface NASAPowerResponse {
  properties: {
    parameter: {
      WD2M: Record<string, number>;
      WS2M: Record<string, number>;
    };
  };
}

function degToCardinal(deg: number): CardinalDirection {
  const dirs: CardinalDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

// NASA POWER API — free, no API key, agricultural community dataset
// WD2M = wind direction at 2m height (meteorological: direction wind comes FROM)
// WS2M = wind speed at 2m height (m/s)
export async function fetchWindData(lat: number, lon: number): Promise<WindData> {
  const url =
    `https://power.larc.nasa.gov/api/temporal/climatology/point` +
    `?parameters=WD2M,WS2M&community=AG&longitude=${lon}&latitude=${lat}&format=JSON`;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`NASA POWER returned ${response.status}`);

  const data: NASAPowerResponse = await response.json();
  const directionDeg = data.properties.parameter.WD2M.ANN;
  const speedMs = data.properties.parameter.WS2M.ANN;

  return {
    directionDeg,
    speedMs: Math.round(speedMs * 10) / 10,
    cardinal: degToCardinal(directionDeg),
  };
}
