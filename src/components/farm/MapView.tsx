import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { MapPin, Square } from 'lucide-react';
import TreePlacementDrawer from './TreePlacementDrawer';
import PlantingAreaLayer from './PlantingAreaLayer';
import PlantingLegend from './PlantingLegend';
import { TreeSpecies, PlantingArea } from '@/types/farm';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper function to calculate polygon area in hectares
function calculatePolygonArea(latlngs: [number, number][]): number {
  if (latlngs.length < 3) return 0;
  
  let area = 0;
  const R = 6371000; // Earth's radius in meters
  
  for (let i = 0; i < latlngs.length; i++) {
    const j = (i + 1) % latlngs.length;
    const lat1 = latlngs[i][0] * Math.PI / 180;
    const lat2 = latlngs[j][0] * Math.PI / 180;
    const lng1 = latlngs[i][1] * Math.PI / 180;
    const lng2 = latlngs[j][1] * Math.PI / 180;
    
    area += (lng2 - lng1) * (2 + Math.sin(lat1) + Math.sin(lat2));
  }
  
  area = Math.abs(area * R * R / 2);
  return area / 10000; // Convert to hectares
}

interface MapViewProps {
  onLocationSelect: (lat: number, lon: number) => void;
  onParcelDefined: (coordinates: [number, number][], areaHectares: number) => void;
  selectedTree?: TreeSpecies | null;
  parcelCoordinates?: [number, number][] | null;
  onTreeAreaCreated?: (area: PlantingArea) => void;
  disableAutoCenter?: boolean;
  plantingAreas?: PlantingArea[];
  treeSpecies?: TreeSpecies[];
}

function DrawControl({ onParcelDefined }: { onParcelDefined: (coordinates: [number, number][], areaHectares: number) => void }) {
  const map = useMap();
  const [isDrawing, setIsDrawing] = useState(false);
  const [polygon, setPolygon] = useState<L.Polygon | null>(null);
  const pointsRef = useRef<[number, number][]>([]);

  useEffect(() => {
    if (!isDrawing) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      pointsRef.current.push([e.latlng.lat, e.latlng.lng]);
      
      if (polygon) {
        polygon.setLatLngs(pointsRef.current);
      } else {
        const newPolygon = L.polygon(pointsRef.current, {
          color: '#2D5016',
          fillColor: '#90EE90',
          fillOpacity: 0.3,
        }).addTo(map);
        setPolygon(newPolygon);
      }
    };

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        if (pointsRef.current.length >= 3) {
          const areaHectares = calculatePolygonArea(pointsRef.current);
          onParcelDefined(pointsRef.current, areaHectares);
          setIsDrawing(false);
        }
      } else if (e.key === 'Escape') {
        if (polygon) {
          map.removeLayer(polygon);
          setPolygon(null);
        }
        pointsRef.current = [];
        setIsDrawing(false);
      }
    };

    map.on('click', handleClick);
    document.addEventListener('keydown', handleKeyPress);

    return () => {
      map.off('click', handleClick);
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [isDrawing, map, polygon, onParcelDefined]);

  const startDrawing = () => {
    if (polygon) {
      map.removeLayer(polygon);
      setPolygon(null);
    }
    pointsRef.current = [];
    setIsDrawing(true);
  };

  return (
    <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
      {!isDrawing ? (
        <Button
          onClick={startDrawing}
          className="bg-primary hover:bg-primary/90 shadow-lg"
        >
          <Square className="mr-2 h-4 w-4" />
          Draw Parcel
        </Button>
      ) : (
        <div className="bg-card/95 backdrop-blur-sm p-3 rounded-lg shadow-lg space-y-2">
          <div className="text-sm font-medium">Drawing Mode</div>
          <div className="text-xs text-muted-foreground">
            Click to add points
          </div>
          <div className="text-xs font-semibold text-primary">
            Press 'S' to save ({pointsRef.current.length} points)
          </div>
          <div className="text-xs text-muted-foreground">
            Press 'ESC' to cancel
          </div>
        </div>
      )}
    </div>
  );
}

function MapUpdater({ center, disabled }: { center: [number, number], disabled?: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!disabled) {
      map.setView(center, map.getZoom());
    }
  }, [center, map, disabled]);
  return null;
}

// Component to render the parcel polygon
function ParcelPolygon({ coordinates }: { coordinates: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (coordinates.length >= 3) {
      const polygon = L.polygon(coordinates, {
        color: '#2D5016',
        fillColor: '#90EE90',
        fillOpacity: 0.2,
        weight: 2,
      }).addTo(map);

      // Fit map to show the entire parcel
      map.fitBounds(polygon.getBounds(), { padding: [50, 50] });

      return () => {
        map.removeLayer(polygon);
      };
    }
  }, [coordinates, map]);

  return null;
}

function LocationMarker({ onLocationSelect }: { onLocationSelect: (lat: number, lon: number) => void }) {
  const [position, setPosition] = useState<L.LatLng | null>(null);
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onLocationSelect(e.latlng.lat, e.latlng.lng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return position ? <Marker position={position} /> : null;
}

export default function MapView({ 
  onLocationSelect, 
  onParcelDefined, 
  selectedTree,
  parcelCoordinates,
  onTreeAreaCreated,
  disableAutoCenter = false,
  plantingAreas = [],
  treeSpecies = [],
}: MapViewProps) {
  const [lat, setLat] = useState('40.7128');
  const [lon, setLon] = useState('-74.0060');
  const [center, setCenter] = useState<[number, number]>([40.7128, -74.0060]);

  // Set initial center based on parcel coordinates
  useEffect(() => {
    if (parcelCoordinates && parcelCoordinates.length > 0 && disableAutoCenter) {
      // Calculate center of parcel
      const avgLat = parcelCoordinates.reduce((sum, coord) => sum + coord[0], 0) / parcelCoordinates.length;
      const avgLon = parcelCoordinates.reduce((sum, coord) => sum + coord[1], 0) / parcelCoordinates.length;
      setCenter([avgLat, avgLon]);
      setLat(avgLat.toString());
      setLon(avgLon.toString());
    }
  }, [parcelCoordinates, disableAutoCenter]);

  const handleManualLocation = () => {
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (!isNaN(latNum) && !isNaN(lonNum)) {
      setCenter([latNum, lonNum]);
      onLocationSelect(latNum, lonNum);
    }
  };

  return (
    <div className="relative h-full">
      <Card className="absolute top-4 right-4 z-[1000] p-4 bg-card/95 backdrop-blur-sm shadow-medium">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Location</span>
          </div>
          <div className="flex gap-2">
            <Input
              type="number"
              step="any"
              placeholder="Latitude"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="w-32"
            />
            <Input
              type="number"
              step="any"
              placeholder="Longitude"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              className="w-32"
            />
          </div>
          <Button onClick={handleManualLocation} size="sm" className="w-full">
            Set Location
          </Button>
          <p className="text-xs text-muted-foreground">
            Or click on the map to select a location
          </p>
        </div>
      </Card>

      <MapContainer
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={center} disabled={disableAutoCenter} />
        {!disableAutoCenter && <LocationMarker onLocationSelect={onLocationSelect} />}
        {!onTreeAreaCreated && <DrawControl onParcelDefined={onParcelDefined} />}
        {parcelCoordinates && disableAutoCenter && (
          <ParcelPolygon coordinates={parcelCoordinates} />
        )}
        {onTreeAreaCreated && (
          <TreePlacementDrawer 
            parcelPolygon={parcelCoordinates || null}
            selectedTree={selectedTree || null}
            onAreaCreated={onTreeAreaCreated}
          />
        )}
        <PlantingAreaLayer 
          plantingAreas={plantingAreas}
          treeSpecies={treeSpecies}
        />
      </MapContainer>
      <PlantingLegend 
        plantingAreas={plantingAreas}
        treeSpecies={treeSpecies}
      />
    </div>
  );
}
