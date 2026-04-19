export interface CadastralParcel {
  coordinates: [number, number][];
  areaHectares: number;
}

export async function fetchCadastralParcel(lat: number, lon: number): Promise<CadastralParcel> {
  const geom = JSON.stringify({ type: 'Point', coordinates: [lon, lat] });
  const url = `https://apicarto.ign.fr/api/cadastre/parcelle?geom=${encodeURIComponent(geom)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API Carto error: ${res.status}`);
  const data = await res.json();
  if (!data.features || data.features.length === 0) throw new Error('No cadastral parcel found at this location');

  const feature = data.features[0];
  const areaHectares = (feature.properties.contenance ?? 0) / 10000;

  // Extract first ring of first polygon from MultiPolygon or Polygon
  // GeoJSON coordinates are [lon, lat] — swap to [lat, lon] for Leaflet
  let ring: number[][];
  if (feature.geometry.type === 'MultiPolygon') {
    ring = feature.geometry.coordinates[0][0];
  } else {
    ring = feature.geometry.coordinates[0];
  }

  const coordinates: [number, number][] = ring.map(([lon, lat]: number[]) => [lat, lon]);
  return { coordinates, areaHectares };
}

/** Returns true if the coordinates are within metropolitan France or Corsica */
export function isInFrance(lat: number, lon: number): boolean {
  return lat >= 41.3 && lat <= 51.2 && lon >= -5.2 && lon <= 9.6;
}

/** Generates a square parcel of the given size centered on lat/lon */
export function generateSquareParcel(lat: number, lon: number, areaHectares: number): [number, number][] {
  const sideM = Math.sqrt(areaHectares * 10000);
  const halfLat = sideM / 2 / 111000;
  const halfLon = sideM / 2 / (111000 * Math.cos(lat * Math.PI / 180));
  return [
    [lat + halfLat, lon - halfLon],
    [lat + halfLat, lon + halfLon],
    [lat - halfLat, lon + halfLon],
    [lat - halfLat, lon - halfLon],
  ];
}
