import { useMemo } from 'react';
import { PlantingArea, TreeSpecies } from '@/types/farm';
import { geoToLocal, getCentroid } from '@/utils/geoToLocal';
import { scatterPoints } from '@/utils/scatterPoints';
import ProceduralTree from './ProceduralTree';

const MAX_TREES_PER_AREA = 180;

interface PlantingAreaTreesProps {
  area: PlantingArea;
  species: TreeSpecies;
  year: number;
  parcelCentroid: { lat: number; lon: number };
}

export default function PlantingAreaTrees({ area, species, year, parcelCentroid }: PlantingAreaTreesProps) {
  const positions = useMemo(() => {
    if (!area.coordinates || area.coordinates.length < 3) return [];
    const local = geoToLocal(area.coordinates, parcelCentroid);
    const count = Math.min(area.numberOfTrees, MAX_TREES_PER_AREA);
    // Use area id as numeric seed for deterministic scatter
    const seed = area.id.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    return scatterPoints(local, count, seed);
  }, [area, parcelCentroid]);

  if (year === 0 || positions.length === 0) return null;

  return (
    <>
      {positions.map((pos, i) => (
        <ProceduralTree
          key={i}
          position={[pos.x, 0, pos.z]}
          species={species}
          year={year}
        />
      ))}
    </>
  );
}
