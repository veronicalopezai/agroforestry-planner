import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { PlantingArea, TreeSpecies } from '@/types/farm';
import { geoToLocal, getCentroid } from '@/utils/geoToLocal';
import TerrainMesh from './TerrainMesh';
import PlantingAreaTrees from './PlantingAreaTrees';
import AnimalControls, { AnimalType } from './AnimalControls';

interface FarmSceneProps {
  parcelCoordinates: [number, number][];
  plantingAreas: PlantingArea[];
  treeSpecies: TreeSpecies[];
  year: number;
  animal: AnimalType;
}

export default function FarmScene({
  parcelCoordinates,
  plantingAreas,
  treeSpecies,
  year,
  animal,
}: FarmSceneProps) {
  const centroid = useMemo(() => getCentroid(parcelCoordinates), [parcelCoordinates]);
  const localParcel = useMemo(() => geoToLocal(parcelCoordinates, centroid), [parcelCoordinates, centroid]);

  const spawnPosition = useMemo((): [number, number, number] => {
    const cx = localParcel.reduce((s, p) => s + p.x, 0) / localParcel.length;
    const cz = localParcel.reduce((s, p) => s + p.z, 0) / localParcel.length;
    return [cx, 0, cz];
  }, [localParcel]);

  return (
    <Canvas
      shadows
      camera={{ fov: 70, near: 0.05, far: 2000, position: [spawnPosition[0], 1.65, spawnPosition[2]] }}
      style={{ width: '100%', height: '100%' }}
    >
      {/* Scene background */}
      <color attach="background" args={['#87ceeb']} />

      {/* Fog for depth */}
      <fog attach="fog" args={['#b0d8f0', 30, 300]} />

      {/* Lighting */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[50, 80, 30]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />

      {/* Sky */}
      <Sky sunPosition={[100, 80, 30]} turbidity={4} rayleigh={0.5} />

      {/* Ground + parcel outline */}
      <TerrainMesh localParcel={localParcel} />

      {/* Trees */}
      {plantingAreas.map(area => {
        const species = treeSpecies.find(t => t.id === area.treeSpeciesId);
        if (!species) return null;
        return (
          <PlantingAreaTrees
            key={area.id}
            area={area}
            species={species}
            year={year}
            parcelCentroid={centroid}
          />
        );
      })}

      {/* First-person controls */}
      <AnimalControls animal={animal} spawnPosition={spawnPosition} />
    </Canvas>
  );
}
