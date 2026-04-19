import { LocalPoint } from './geoToLocal';

// Seeded pseudo-random — deterministic scatter per planting area.
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function pointInPolygon(px: number, pz: number, poly: LocalPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, zi = poly[i].z;
    const xj = poly[j].x, zj = poly[j].z;
    if ((zi > pz) !== (zj > pz) && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export function scatterPoints(
  polygon: LocalPoint[],
  count: number,
  seed: number,
): { x: number; z: number }[] {
  const rand = seededRandom(seed);
  const xs = polygon.map(p => p.x);
  const zs = polygon.map(p => p.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);

  const points: { x: number; z: number }[] = [];
  let attempts = 0;
  while (points.length < count && attempts < count * 20) {
    attempts++;
    const x = minX + rand() * (maxX - minX);
    const z = minZ + rand() * (maxZ - minZ);
    if (pointInPolygon(x, z, polygon)) points.push({ x, z });
  }
  return points;
}
