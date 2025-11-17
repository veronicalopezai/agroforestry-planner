import { useEffect } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import { PlantingArea, TreeSpecies } from '@/types/farm';

interface PlantingAreaLayerProps {
  plantingAreas: PlantingArea[];
  treeSpecies: TreeSpecies[];
}

// Color palette for different tree areas
const COLORS = [
  { stroke: '#10b981', fill: '#10b981' }, // emerald
  { stroke: '#3b82f6', fill: '#3b82f6' }, // blue
  { stroke: '#f59e0b', fill: '#f59e0b' }, // amber
  { stroke: '#8b5cf6', fill: '#8b5cf6' }, // violet
  { stroke: '#ec4899', fill: '#ec4899' }, // pink
  { stroke: '#06b6d4', fill: '#06b6d4' }, // cyan
  { stroke: '#f97316', fill: '#f97316' }, // orange
  { stroke: '#14b8a6', fill: '#14b8a6' }, // teal
];

export default function PlantingAreaLayer({ plantingAreas, treeSpecies }: PlantingAreaLayerProps) {
  const map = useMap();

  useEffect(() => {
    const polygons: L.Polygon[] = [];

    plantingAreas.forEach((area, index) => {
      const tree = treeSpecies.find(t => t.id === area.treeSpeciesId);
      const colorIndex = index % COLORS.length;
      const color = COLORS[colorIndex];

      const polygon = L.polygon(area.coordinates, {
        color: color.stroke,
        fillColor: color.fill,
        fillOpacity: 0.3,
        weight: 2,
      }).addTo(map);

      // Add tooltip with tree info
      if (tree) {
        polygon.bindTooltip(
          `<strong>${tree.common_name}</strong><br/>
          ${area.areaHectares.toFixed(2)} ha<br/>
          ${area.numberOfTrees} trees`,
          { permanent: false, direction: 'center' }
        );
      }

      polygons.push(polygon);
    });

    // Cleanup function
    return () => {
      polygons.forEach(polygon => map.removeLayer(polygon));
    };
  }, [plantingAreas, treeSpecies, map]);

  return null;
}
