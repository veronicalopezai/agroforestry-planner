import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TreeSpecies, PlantingArea } from '@/types/farm';
import { Pencil, X, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TreePlacementDrawerProps {
  parcelPolygon: [number, number][] | null;
  selectedTree: TreeSpecies | null;
  onAreaCreated: (area: PlantingArea) => void;
}

// Calculate polygon area helper
function calculatePolygonArea(latlngs: [number, number][]): number {
  if (latlngs.length < 3) return 0;
  
  let area = 0;
  const R = 6371000;
  
  for (let i = 0; i < latlngs.length; i++) {
    const j = (i + 1) % latlngs.length;
    const lat1 = latlngs[i][0] * Math.PI / 180;
    const lat2 = latlngs[j][0] * Math.PI / 180;
    const lng1 = latlngs[i][1] * Math.PI / 180;
    const lng2 = latlngs[j][1] * Math.PI / 180;
    
    area += (lng2 - lng1) * (2 + Math.sin(lat1) + Math.sin(lat2));
  }
  
  area = Math.abs(area * R * R / 2);
  return area / 10000;
}

// Check if point is inside polygon
function isPointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][1], yi = polygon[i][0];
    const xj = polygon[j][1], yj = polygon[j][0];
    const intersect = ((yi > point[0]) !== (yj > point[0]))
        && (point[1] < (xj - xi) * (point[0] - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

export default function TreePlacementDrawer({ 
  parcelPolygon, 
  selectedTree, 
  onAreaCreated 
}: TreePlacementDrawerProps) {
  const map = useMap();
  const [isDrawing, setIsDrawing] = useState(false);
  const [polygon, setPolygon] = useState<L.Polygon | null>(null);
  const [density, setDensity] = useState('100'); // trees per hectare
  const [currentArea, setCurrentArea] = useState(0);
  const pointsRef = useRef<[number, number][]>([]);

  useEffect(() => {
    if (!isDrawing || !parcelPolygon) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      const point: [number, number] = [e.latlng.lat, e.latlng.lng];
      
      // Check if point is within parcel
      if (!isPointInPolygon(point, parcelPolygon)) {
        return;
      }

      pointsRef.current.push(point);
      
      if (polygon) {
        polygon.setLatLngs(pointsRef.current);
      } else {
        const newPolygon = L.polygon(pointsRef.current, {
          color: '#8B4513',
          fillColor: '#DEB887',
          fillOpacity: 0.4,
        }).addTo(map);
        setPolygon(newPolygon);
      }

      // Update area calculation
      if (pointsRef.current.length >= 3) {
        const area = calculatePolygonArea(pointsRef.current);
        setCurrentArea(area);
      }
    };

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        saveArea();
      } else if (e.key === 'Escape') {
        cancelDrawing();
      }
    };

    map.on('click', handleClick);
    document.addEventListener('keydown', handleKeyPress);

    return () => {
      map.off('click', handleClick);
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [isDrawing, map, polygon, parcelPolygon, selectedTree, onAreaCreated]);

  const startDrawing = () => {
    if (polygon) {
      map.removeLayer(polygon);
      setPolygon(null);
    }
    pointsRef.current = [];
    setCurrentArea(0);
    setIsDrawing(true);
  };

  const saveArea = () => {
    if (pointsRef.current.length >= 3 && selectedTree) {
      const areaHectares = calculatePolygonArea(pointsRef.current);
      const treesPerHectare = parseFloat(density);
      const numberOfTrees = Math.floor(areaHectares * treesPerHectare);

      const newArea: PlantingArea = {
        id: `area-${Date.now()}`,
        coordinates: pointsRef.current,
        treeSpeciesId: selectedTree.id,
        treesPerHectare,
        areaHectares,
        numberOfTrees,
      };

      onAreaCreated(newArea);
      
      // Reset
      if (polygon) {
        map.removeLayer(polygon);
        setPolygon(null);
      }
      pointsRef.current = [];
      setCurrentArea(0);
      setIsDrawing(false);
    }
  };

  const cancelDrawing = () => {
    if (polygon) {
      map.removeLayer(polygon);
      setPolygon(null);
    }
    pointsRef.current = [];
    setCurrentArea(0);
    setIsDrawing(false);
  };

  if (!parcelPolygon || !selectedTree) {
    return null;
  }

  return (
    <div className="absolute top-20 left-4 z-[1000]">
      {!isDrawing ? (
        <Button
          onClick={startDrawing}
          className="bg-secondary hover:bg-secondary/90 shadow-lg"
        >
          <Pencil className="mr-2 h-4 w-4" />
          Draw {selectedTree.common_name} Area
        </Button>
      ) : (
        <div className="bg-card/95 backdrop-blur-sm p-4 rounded-lg shadow-lg space-y-3 max-w-xs">
          <div className="flex items-center justify-between">
            <div className="font-medium">Drawing Tree Area</div>
            <Button
              variant="ghost"
              size="icon"
              onClick={cancelDrawing}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <Badge variant="secondary" className="w-full justify-center">
            {selectedTree.common_name}
          </Badge>
          
          <div className="space-y-2">
            <Label htmlFor="density" className="text-xs">Planting Density (trees/hectare)</Label>
            <Input
              id="density"
              type="number"
              min="10"
              max="500"
              value={density}
              onChange={(e) => setDensity(e.target.value)}
              className="h-8 text-sm"
            />
          </div>

          {currentArea > 0 && (
            <div className="p-2 bg-primary/10 rounded text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Area:</span>
                <span className="font-semibold">{currentArea.toFixed(3)} ha</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Trees:</span>
                <span className="font-semibold">{Math.floor(currentArea * parseFloat(density))} trees</span>
              </div>
            </div>
          )}

          <div className="text-xs space-y-1">
            <div className="text-muted-foreground">
              Click to add points within your parcel
            </div>
            <div className="font-semibold text-primary">
              Press 'S' to save ({pointsRef.current.length} points)
            </div>
            <div className="text-muted-foreground">
              Press 'ESC' to cancel
            </div>
          </div>

          <Button 
            onClick={saveArea} 
            disabled={pointsRef.current.length < 3}
            className="w-full"
            size="sm"
          >
            <Check className="mr-2 h-4 w-4" />
            Save Area
          </Button>
        </div>
      )}
    </div>
  );
}