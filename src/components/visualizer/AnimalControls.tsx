import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';

export type AnimalType = 'fox' | 'rabbit' | 'human';

const EYE_HEIGHT: Record<AnimalType, number> = {
  fox: 0.45,
  rabbit: 0.22,
  human: 1.65,
};

const MOVE_SPEED: Record<AnimalType, number> = {
  fox: 4.5,
  rabbit: 3.5,
  human: 5.0,
};

interface AnimalControlsProps {
  animal: AnimalType;
  spawnPosition: [number, number, number];
}

export default function AnimalControls({ animal, spawnPosition }: AnimalControlsProps) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const controlsRef = useRef<any>(null);

  // Set spawn position and eye height
  useEffect(() => {
    camera.position.set(spawnPosition[0], EYE_HEIGHT[animal], spawnPosition[2]);
  }, [animal, spawnPosition, camera]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { keys.current[e.code] = e.type === 'keydown'; };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
  }, []);

  const dir = useRef(new THREE.Vector3());
  const front = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (!controlsRef.current?.isLocked) return;
    const speed = MOVE_SPEED[animal] * delta;
    camera.getWorldDirection(front.current);
    front.current.y = 0;
    front.current.normalize();
    right.current.crossVectors(front.current, new THREE.Vector3(0, 1, 0));

    dir.current.set(0, 0, 0);
    if (keys.current['KeyW'] || keys.current['ArrowUp'])    dir.current.add(front.current);
    if (keys.current['KeyS'] || keys.current['ArrowDown'])  dir.current.sub(front.current);
    if (keys.current['KeyA'] || keys.current['ArrowLeft'])  dir.current.sub(right.current);
    if (keys.current['KeyD'] || keys.current['ArrowRight']) dir.current.add(right.current);

    if (dir.current.lengthSq() > 0) {
      dir.current.normalize().multiplyScalar(speed);
      camera.position.addScaledVector(dir.current, 1);
      // Keep at eye height
      camera.position.y = EYE_HEIGHT[animal];
    }
  });

  return <PointerLockControls ref={controlsRef} />;
}
