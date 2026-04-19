import { useMemo } from 'react';
import * as THREE from 'three';
import { TreeSpecies } from '@/types/farm';

interface ProceduralTreeProps {
  position: [number, number, number];
  species: TreeSpecies;
  year: number;
}

// Full mature heights by permaculture layer keyword
function getMatureHeight(species: TreeSpecies): number {
  const name = species.common_name.toLowerCase();
  if (['oak', 'walnut', 'chestnut', 'pine', 'poplar', 'elm', 'ash'].some(k => name.includes(k))) return 14;
  if (['apple', 'pear', 'plum', 'cherry', 'apricot', 'peach', 'almond', 'fig', 'mulberry', 'olive'].some(k => name.includes(k))) return 6;
  if (['hazel', 'elder', 'gooseberry', 'currant', 'rosemary', 'lavender'].some(k => name.includes(k))) return 2;
  return 5; // default sub-canopy
}

function getCanopyColor(species: TreeSpecies): string {
  const name = species.common_name.toLowerCase();
  if (['olive'].some(k => name.includes(k))) return '#8faa6b';
  if (['fig'].some(k => name.includes(k))) return '#5a8a3c';
  if (['almond', 'cherry', 'apricot'].some(k => name.includes(k))) return '#6db56d';
  if (['walnut', 'chestnut', 'oak'].some(k => name.includes(k))) return '#2d6a2d';
  return '#4a8c4a';
}

function isConiferShape(species: TreeSpecies): boolean {
  const name = species.common_name.toLowerCase();
  return ['pine', 'cypress', 'cedar', 'fir', 'spruce'].some(k => name.includes(k));
}

export default function ProceduralTree({ position, species, year }: ProceduralTreeProps) {
  const matureHeight = getMatureHeight(species);
  const matureYears = species.time_to_first_harvest_years ?? 8;
  // Growth curve: logarithmic, reaches ~95% at matureYears
  const growthFraction = Math.min(1, Math.log(year + 1) / Math.log(matureYears + 1));
  const height = Math.max(0.3, matureHeight * growthFraction);
  const trunkRadius = Math.max(0.04, (height / matureHeight) * 0.18);
  const canopyRadius = Math.max(0.2, (height / matureHeight) * (matureHeight * 0.38));
  const canopyColor = getCanopyColor(species);
  const isConifer = isConiferShape(species);

  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(trunkRadius * 0.6, trunkRadius, height * 0.55, 6), [trunkRadius, height]);
  const canopyGeo = useMemo(
    () => isConifer
      ? new THREE.ConeGeometry(canopyRadius, height * 0.7, 7)
      : new THREE.SphereGeometry(canopyRadius, 7, 6),
    [canopyRadius, height, isConifer],
  );

  const trunkY = position[1] + height * 0.275;
  const canopyY = isConifer
    ? position[1] + height * 0.55 + height * 0.35
    : position[1] + height * 0.55 + canopyRadius * 0.8;

  return (
    <group>
      <mesh geometry={trunkGeo} position={[position[0], trunkY, position[2]]}>
        <meshLambertMaterial color="#6b4226" />
      </mesh>
      <mesh geometry={canopyGeo} position={[position[0], canopyY, position[2]]}>
        <meshLambertMaterial color={canopyColor} />
      </mesh>
    </group>
  );
}
