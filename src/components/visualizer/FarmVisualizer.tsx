import { useState } from 'react';
import { PlantingArea, TreeSpecies } from '@/types/farm';
import { AnimalType } from './AnimalControls';
import AnimalSelector from './AnimalSelector';
import TimeSlider from './TimeSlider';
import FarmScene from './FarmScene';
import SceneErrorBoundary from './SceneErrorBoundary';

interface FarmVisualizerProps {
  parcelCoordinates: [number, number][];
  plantingAreas: PlantingArea[];
  treeSpecies: TreeSpecies[];
}

export default function FarmVisualizer({
  parcelCoordinates,
  plantingAreas,
  treeSpecies,
}: FarmVisualizerProps) {
  const [year, setYear] = useState(5);
  const [animal, setAnimal] = useState<AnimalType>('fox');
  const [locked, setLocked] = useState(false);

  if (!parcelCoordinates || parcelCoordinates.length < 3) {
    return (
      <div className="flex items-center justify-center h-[600px] rounded-lg border bg-muted text-muted-foreground">
        Define a parcel on the Location tab to explore your farm in 3D.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[700px] rounded-xl overflow-hidden border shadow-lg">
      {/* 3D scene */}
      <SceneErrorBoundary>
        <div
          className="w-full h-full"
          onPointerDown={() => setLocked(true)}
        >
          <FarmScene
            parcelCoordinates={parcelCoordinates}
            plantingAreas={plantingAreas}
            treeSpecies={treeSpecies}
            year={year}
            animal={animal}
          />
        </div>
      </SceneErrorBoundary>

      {/* Animal picker */}
      <AnimalSelector animal={animal} onChange={setAnimal} />

      {/* Time slider */}
      <TimeSlider year={year} onChange={setYear} />

      {/* Click-to-explore prompt */}
      {!locked && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/60 text-white px-6 py-4 rounded-xl text-center backdrop-blur-sm">
            <p className="text-lg font-semibold">Click to explore</p>
            <p className="text-sm text-white/70 mt-1">WASD to move · Mouse to look · ESC to exit</p>
          </div>
        </div>
      )}

      {/* Controls hint when locked */}
      {locked && (
        <div className="absolute top-4 right-4 z-10 bg-black/50 text-white/70 text-xs px-3 py-2 rounded-lg pointer-events-none">
          WASD · mouse look · ESC to exit
        </div>
      )}
    </div>
  );
}
