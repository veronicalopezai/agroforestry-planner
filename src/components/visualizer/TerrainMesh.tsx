import { useMemo } from 'react';
import * as THREE from 'three';
import { LocalPoint, getLocalBounds } from '@/utils/geoToLocal';

interface TerrainMeshProps {
  localParcel: LocalPoint[];
}

export default function TerrainMesh({ localParcel }: TerrainMeshProps) {
  const bounds = useMemo(() => getLocalBounds(localParcel), [localParcel]);

  // Ground extends 40m beyond parcel on each side
  const pad = 40;
  const w = bounds.width + pad * 2;
  const d = bounds.depth + pad * 2;
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minZ + bounds.maxZ) / 2;

  // Parcel boundary as a line loop
  const parcelPoints = useMemo(() => {
    const pts = localParcel.map(p => new THREE.Vector3(p.x, 0.05, p.z));
    pts.push(pts[0].clone()); // close loop
    return pts;
  }, [localParcel]);

  const lineGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(parcelPoints);
    return geo;
  }, [parcelPoints]);

  return (
    <group>
      {/* Surrounding meadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.01, cz]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshLambertMaterial color="#7cad52" />
      </mesh>
      {/* Parcel floor — slightly different shade */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, cz]} receiveShadow>
        <planeGeometry args={[bounds.width, bounds.depth]} />
        <meshLambertMaterial color="#8ec25e" />
      </mesh>
      {/* Parcel boundary line */}
      <lineLoop geometry={lineGeo}>
        <lineBasicMaterial color="#ffffff" linewidth={2} />
      </lineLoop>
    </group>
  );
}
