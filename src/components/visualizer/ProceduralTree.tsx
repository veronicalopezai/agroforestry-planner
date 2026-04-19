import { TreeSpecies } from '@/types/farm';

interface ProceduralTreeProps {
  position: [number, number, number];
  species: TreeSpecies;
  year: number;
}

function getMatureHeight(species: TreeSpecies): number {
  const name = species.common_name.toLowerCase();
  if (['oak', 'walnut', 'chestnut', 'pine', 'poplar', 'elm'].some(k => name.includes(k))) return 14;
  if (['apple', 'pear', 'plum', 'cherry', 'apricot', 'peach', 'almond', 'fig', 'mulberry', 'olive'].some(k => name.includes(k))) return 6;
  if (['hazel', 'elder', 'gooseberry', 'currant', 'rosemary', 'lavender'].some(k => name.includes(k))) return 2;
  return 5;
}

function getCanopyColor(species: TreeSpecies): string {
  const n = species.common_name.toLowerCase();
  if (n.includes('olive'))  return '#8faa6b';
  if (n.includes('fig'))    return '#5a8a3c';
  if (['almond','cherry','apricot'].some(k => n.includes(k))) return '#6db56d';
  if (['walnut','chestnut','oak'].some(k => n.includes(k)))   return '#2d6a2d';
  return '#4a8c4a';
}

function isConifer(species: TreeSpecies): boolean {
  const n = species.common_name.toLowerCase();
  return ['pine', 'cypress', 'cedar', 'fir', 'spruce'].some(k => n.includes(k));
}

export default function ProceduralTree({ position, species, year }: ProceduralTreeProps) {
  const matureHeight = getMatureHeight(species);
  const matureYears = Math.max(1, species.time_to_first_harvest_years ?? 8);
  const growth = Math.min(1, Math.log(year + 1) / Math.log(matureYears + 1));
  const height = Math.max(0.3, matureHeight * growth);
  const trunkR = Math.max(0.04, (height / matureHeight) * 0.18);
  const canopyR = Math.max(0.2, (height / matureHeight) * matureHeight * 0.38);
  const conifer = isConifer(species);

  const [x, , z] = position;
  const trunkY = height * 0.275;
  const canopyY = conifer
    ? height * 0.55 + height * 0.35
    : height * 0.55 + canopyR * 0.8;

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, trunkY, 0]}>
        <cylinderGeometry args={[trunkR * 0.6, trunkR, height * 0.55, 6]} />
        <meshLambertMaterial color="#6b4226" />
      </mesh>
      <mesh position={[0, canopyY, 0]}>
        {conifer
          ? <coneGeometry args={[canopyR, height * 0.7, 7]} />
          : <sphereGeometry args={[canopyR, 7, 6]} />}
        <meshLambertMaterial color={getCanopyColor(species)} />
      </mesh>
    </group>
  );
}
