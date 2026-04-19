// Converts lat/lon coordinates to local XZ meters relative to a centroid.
// X = east, Z = south (Three.js convention: Y is up).

export interface LocalPoint {
  x: number;
  z: number;
}

export function geoToLocal(
  coords: [number, number][],
  centroid?: { lat: number; lon: number },
): LocalPoint[] {
  const center = centroid ?? getCentroid(coords);
  const cosLat = Math.cos((center.lat * Math.PI) / 180);
  return coords.map(([lat, lon]) => ({
    x: (lon - center.lon) * cosLat * 111320,
    z: -(lat - center.lat) * 110540,
  }));
}

export function getCentroid(coords: [number, number][]): { lat: number; lon: number } {
  const lat = coords.reduce((s, c) => s + c[0], 0) / coords.length;
  const lon = coords.reduce((s, c) => s + c[1], 0) / coords.length;
  return { lat, lon };
}

export function getLocalBounds(pts: LocalPoint[]): {
  minX: number; maxX: number; minZ: number; maxZ: number;
  width: number; depth: number;
} {
  const xs = pts.map(p => p.x);
  const zs = pts.map(p => p.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);
  return { minX, maxX, minZ, maxZ, width: maxX - minX, depth: maxZ - minZ };
}
