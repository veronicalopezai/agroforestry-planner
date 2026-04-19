import { SunSector } from '@/types/sector';

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

// Solar declination (degrees) for a given day of year (1–365)
function declination(dayOfYear: number): number {
  return -23.45 * Math.cos(toRad((360 / 365) * (dayOfYear + 10)));
}

function calcSunSector(lat: number, dayOfYear: number, season: SunSector['season']): SunSector {
  const decl = toRad(declination(dayOfYear));
  const latRad = toRad(lat);

  // Hour angle at sunrise (degrees)
  const cosH = -Math.tan(latRad) * Math.tan(decl);
  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const H = toDeg(Math.acos(clampedCosH));
  const daylightHours = Math.round((2 * H) / 15 * 10) / 10;

  // Solar noon elevation angle
  const sinAlt = Math.sin(latRad) * Math.sin(decl) + Math.cos(latRad) * Math.cos(decl);
  const noonElevation = Math.round(toDeg(Math.asin(Math.max(-1, Math.min(1, sinAlt)))));

  // Sunrise azimuth from North (clockwise)
  // cos(Az) = (sin(decl) - sin(lat)*sin(alt)) / (cos(lat)*cos(alt))
  const cosAlt = Math.cos(Math.asin(Math.max(-1, Math.min(1, sinAlt))));
  const cosAz = cosAlt > 0
    ? (Math.sin(decl) - Math.sin(latRad) * sinAlt) / (Math.cos(latRad) * cosAlt)
    : 0;
  const azBase = toDeg(Math.acos(Math.max(-1, Math.min(1, cosAz))));

  // In Southern Hemisphere sun rises in the SE, not NE — flip azimuth
  const sunriseAzimuth = lat >= 0 ? azBase : 180 - azBase;
  const sunsetAzimuth = 360 - sunriseAzimuth;

  return {
    season,
    sunriseAzimuth: Math.round(sunriseAzimuth),
    sunsetAzimuth: Math.round(sunsetAzimuth),
    noonElevation,
    daylightHours,
  };
}

// Returns sun sectors for the three key seasons at a given latitude
export function calculateSunSectors(lat: number): SunSector[] {
  return [
    calcSunSector(lat, 172, 'summer'),  // June 21
    calcSunSector(lat, 355, 'winter'),  // Dec 21
    calcSunSector(lat, 80, 'equinox'), // March 21
  ];
}
