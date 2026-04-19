import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { MapPin, Square, Search, Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { isInFrance, fetchCadastralParcel, generateSquareParcel } from '@/services/cadastreApi';
import TreePlacementDrawer from './TreePlacementDrawer';
import PlantingAreaLayer from './PlantingAreaLayer';
import PlantingLegend from './PlantingLegend';
import { TreeSpecies, PlantingArea, SolarArea } from '@/types/farm';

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
  onMultipleTreeAreasCreated?: (areas: PlantingArea[]) => void;
  onSolarAreaCreated?: (area: SolarArea) => void;
  disableAutoCenter?: boolean;
  plantingAreas?: PlantingArea[];
  treeSpecies?: TreeSpecies[];
  initialLat?: string;
  initialLon?: string;
  onCoordinateInputChange?: (lat: string, lon: string) => void;
  onRunAnalysis?: (lat: number, lon: number) => void;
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

function MapUpdater({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, Math.max(map.getZoom(), 10));
    }
  }, [center, map]);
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

function LocationMarker({
  onLocationSelect,
  onCoordinatesChange,
}: {
  onLocationSelect: (lat: number, lon: number) => void;
  onCoordinatesChange: (lat: string, lon: string) => void;
}) {
  const [position, setPosition] = useState<L.LatLng | null>(null);
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onLocationSelect(e.latlng.lat, e.latlng.lng);
      onCoordinatesChange(
        e.latlng.lat.toFixed(6),
        e.latlng.lng.toFixed(6),
      );
      map.flyTo(e.latlng, Math.max(map.getZoom(), 10));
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
  initialLat = '',
  initialLon = '',
  onCoordinateInputChange,
  onRunAnalysis,
  onMultipleTreeAreasCreated,
  onSolarAreaCreated,
}: MapViewProps) {
  const [lat, setLat] = useState(initialLat);
  const [lon, setLon] = useState(initialLon);
  const [manualCenter, setManualCenter] = useState<[number, number] | null>(null);
  const [address, setAddress] = useState('');
  const [suggestions, setSuggestions] = useState<{ display_name: string; lat: string; lon: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const [farmSize, setFarmSize] = useState('1');
  const [useCadastre, setUseCadastre] = useState(false);
  const [cadastreLoading, setCadastreLoading] = useState(false);
  const [inFrance, setInFrance] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync if parent provides updated values (e.g. after loading a saved design)
  useEffect(() => { setLat(initialLat); }, [initialLat]);
  useEffect(() => { setLon(initialLon); }, [initialLon]);

  // Auto-center on user's actual location on first load (only if no location already set)
  useEffect(() => {
    if (initialLat || initialLon) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setLat(latitude.toFixed(6));
          setLon(longitude.toFixed(6));
          setManualCenter([latitude, longitude]);
          onCoordinateInputChange?.(latitude.toFixed(6), longitude.toFixed(6));
        },
        () => { /* permission denied — stay at world view */ },
        { timeout: 5000 },
      );
    }
  }, []);

  // Sync input fields when parcel coordinates are provided
  useEffect(() => {
    if (parcelCoordinates && parcelCoordinates.length > 0 && disableAutoCenter) {
      const avgLat = parcelCoordinates.reduce((sum, coord) => sum + coord[0], 0) / parcelCoordinates.length;
      const avgLon = parcelCoordinates.reduce((sum, coord) => sum + coord[1], 0) / parcelCoordinates.length;
      setLat(avgLat.toFixed(6));
      setLon(avgLon.toFixed(6));
    }
  }, [parcelCoordinates, disableAutoCenter]);

  const handleAddressChange = (value: string) => {
    setAddress(value);
    setSuggestions([]);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 3) return;
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(value)}&format=json&limit=5`,
          { headers: { 'Accept-Language': 'en' } },
        );
        const results = await res.json();
        setSuggestions(results);
      } catch { /* ignore */ } finally {
        setSearching(false);
      }
    }, 400);
  };

  const applyParcel = (latNum: number, lonNum: number, size: number, useC: boolean) => {
    if (useC && isInFrance(latNum, lonNum)) {
      setCadastreLoading(true);
      fetchCadastralParcel(latNum, lonNum)
        .then(p => onParcelDefined(p.coordinates, p.areaHectares))
        .catch(() => {
          // fall back to square parcel on failure
          const coords = generateSquareParcel(latNum, lonNum, size);
          onParcelDefined(coords, size);
        })
        .finally(() => setCadastreLoading(false));
    } else {
      const coords = generateSquareParcel(latNum, lonNum, size);
      onParcelDefined(coords, size);
    }
  };

  const handleSelectSuggestion = (s: { display_name: string; lat: string; lon: string }) => {
    const latNum = parseFloat(s.lat);
    const lonNum = parseFloat(s.lon);
    const france = isInFrance(latNum, lonNum);
    setAddress(s.display_name);
    setSuggestions([]);
    setLat(latNum.toFixed(6));
    setLon(lonNum.toFixed(6));
    setInFrance(france);
    setManualCenter([latNum, lonNum]);
    onCoordinateInputChange?.(latNum.toFixed(6), lonNum.toFixed(6));
    applyParcel(latNum, lonNum, parseFloat(farmSize) || 1, useCadastre && france);
    // Do NOT call onLocationSelect here — user must click Run Analysis
  };

  const handleCadastreToggle = (checked: boolean) => {
    setUseCadastre(checked);
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (!isNaN(latNum) && !isNaN(lonNum)) {
      applyParcel(latNum, lonNum, parseFloat(farmSize) || 1, checked);
    }
  };

  const handleFarmSizeChange = (value: string) => {
    setFarmSize(value);
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    const size = parseFloat(value);
    if (!isNaN(latNum) && !isNaN(lonNum) && !isNaN(size) && size > 0) {
      applyParcel(latNum, lonNum, size, useCadastre);
    }
  };

  return (
    <div className="relative h-full">
      <Card className="absolute top-4 right-4 z-[1000] p-4 bg-card/95 backdrop-blur-sm shadow-medium w-72">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Find your location</span>
          </div>

          {/* Address search */}
          <div className="relative">
            <div className="flex gap-1.5">
              <Input
                placeholder="Search address or place…"
                value={address}
                onChange={e => handleAddressChange(e.target.value)}
                className="flex-1 text-sm"
              />
              <Button size="icon" variant="outline" className="shrink-0" disabled={searching}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
            {suggestions.length > 0 && (
              <div className="absolute top-full mt-1 left-0 right-0 bg-card border rounded-md shadow-lg z-10 max-h-48 overflow-y-auto">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-muted border-b last:border-0 leading-snug"
                    onClick={() => handleSelectSuggestion(s)}
                  >
                    {s.display_name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Farm size */}
          <div className="flex items-center gap-2">
            <Label htmlFor="farm-size" className="text-xs whitespace-nowrap">Farm size (ha)</Label>
            <Input
              id="farm-size"
              type="number"
              min="0.1"
              step="0.1"
              value={farmSize}
              onChange={e => handleFarmSizeChange(e.target.value)}
              className="w-24 text-sm"
            />
          </div>

          {/* Cadastral toggle — France/Corsica only */}
          {inFrance && (
            <div className="flex items-center gap-2 pt-1 border-t">
              <Switch
                id="cadastre"
                checked={useCadastre}
                onCheckedChange={handleCadastreToggle}
                disabled={cadastreLoading}
              />
              <Label htmlFor="cadastre" className="text-xs cursor-pointer">
                {cadastreLoading
                  ? <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Fetching boundary…</span>
                  : 'Use exact cadastral boundary'}
              </Label>
            </div>
          )}

          {/* Resolved coordinates */}
          {lat && lon && (
            <p className="text-xs text-muted-foreground">
              {parseFloat(lat).toFixed(4)}°, {parseFloat(lon).toFixed(4)}°
            </p>
          )}

          <p className="text-xs text-muted-foreground">Or click directly on the map</p>

          {/* Run Analysis */}
          {onRunAnalysis && (
            <Button
              className="w-full mt-1"
              disabled={!lat || !lon}
              onClick={() => {
                const latNum = parseFloat(lat);
                const lonNum = parseFloat(lon);
                if (!isNaN(latNum) && !isNaN(lonNum)) onRunAnalysis(latNum, lonNum);
              }}
            >
              Run Analysis
            </Button>
          )}
        </div>
      </Card>

      <MapContainer
        center={[46, 10]}
        zoom={4}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={manualCenter} />
        {!disableAutoCenter && (
          <LocationMarker
            onLocationSelect={onLocationSelect}
            onCoordinatesChange={(newLat, newLon) => {
              const latNum = parseFloat(newLat);
              const lonNum = parseFloat(newLon);
              setLat(newLat);
              setLon(newLon);
              setInFrance(isInFrance(latNum, lonNum));
              onCoordinateInputChange?.(newLat, newLon);
              applyParcel(latNum, lonNum, parseFloat(farmSize) || 1, useCadastre);
              // Do NOT call onLocationSelect — user must click Run Analysis
            }}
          />
        )}
        {!onTreeAreaCreated && !disableAutoCenter && <DrawControl onParcelDefined={onParcelDefined} />}
        {parcelCoordinates && parcelCoordinates.length >= 3 && (
          <ParcelPolygon coordinates={parcelCoordinates} />
        )}
        {(onTreeAreaCreated || onSolarAreaCreated) && (
          <TreePlacementDrawer
            parcelPolygon={parcelCoordinates || null}
            selectedTree={selectedTree || null}
            onAreaCreated={onTreeAreaCreated ?? (() => {})}
            onMultipleAreasCreated={onMultipleTreeAreasCreated}
            onSolarAreaCreated={onSolarAreaCreated}
            treeSpecies={treeSpecies}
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
