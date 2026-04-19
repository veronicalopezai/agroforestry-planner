import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, Stars } from '@react-three/drei';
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

  // Spawn in the middle of the parcel
  const spawnPosition: [number, number, number] = useMemo(() => {
    const cx = localParcel.reduce((s, p) => s + p.x, 0) / localParcel.length;
    const cz = localParcel.reduce((s, p) => s + p.z, 0) / localParcel.length;
    return [cx, 0, cz];
  }, [localParcel]);

  return (
    <Canvas
      shadows
      camera={{ fov: 75, near: 0.1, far: 1000 }}
      style={{ background: '#87ceeb' }}
    >
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[50, 80, 30]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Sky */}
      <Sky sunPosition={[100, 80, 30]} turbidity={4} rayleigh={0.5} />
      <Stars radius={200} depth={50} count={1000} factor={2} fade />

      {/* Ground + parcel outline */}
      <TerrainMesh localParcel={localParcel} />

      {/* Trees for each planting area */}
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

      {/* First-person animal controls */}
      <AnimalControls animal={animal} spawnPosition={spawnPosition} />
    </Canvas>
  );
}
