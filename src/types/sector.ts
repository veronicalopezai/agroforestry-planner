export type CardinalDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface WindData {
  directionDeg: number;   // meteorological: direction wind comes FROM (0 = from N, 90 = from E)
  speedMs: number;
  cardinal: CardinalDirection;
}

export interface SunSector {
  season: 'summer' | 'winter' | 'equinox';
  sunriseAzimuth: number;  // degrees from North, clockwise
  sunsetAzimuth: number;
  noonElevation: number;   // degrees above horizon
  daylightHours: number;
}

export interface SectorAnalysis {
  wind: WindData | null;
  sunSectors: SunSector[];
  aspectAzimuth: number | null;  // direction the slope faces (downhill = water flows this way)
}
