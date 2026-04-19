import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TreeSpecies, PlantingArea, SolarArea } from '@/types/farm';
import { Pencil, MousePointer, X, Check, StopCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getGuildTemplates } from '@/services/guildData';
import { useSavedGuilds } from '@/hooks/useSavedGuilds';

interface TreePlacementDrawerProps {
  parcelPolygon: [number, number][] | null;
  selectedTree: TreeSpecies | null;
  onAreaCreated: (area: PlantingArea) => void;
  onMultipleAreasCreated?: (areas: PlantingArea[]) => void;
  onSolarAreaCreated?: (area: SolarArea) => void;
  treeSpecies?: TreeSpecies[];
}

type DrawMode = 'polygon' | 'freehand';

const LAYER_DENSITY: Record<string, number> = {
  canopy: 50,
  'sub-canopy': 150,
  shrub: 400,
  'ground-cover': 2000,
  root: 1000,
  climber: 50,
  'fungi-mulch': 0,
};

function matchSpecies(name: string, treeSpecies: TreeSpecies[]): TreeSpecies | undefined {
  const lower = name.toLowerCase();
  return (
    treeSpecies.find(t => t.common_name.toLowerCase() === lower) ??
    treeSpecies.find(t => {
      const tl = t.common_name.toLowerCase();
      return new RegExp(`\\b${lower}\\b`).test(tl) || new RegExp(`\\b${tl}\\b`).test(lower);
    })
  );
}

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
  return Math.abs(area * R * R / 2) / 10000;
}

function isPointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][1], yi = polygon[i][0];
    const xj = polygon[j][1], yj = polygon[j][0];
    if (((yi > point[0]) !== (yj > point[0])) &&
        (point[1] < (xj - xi) * (point[0] - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

function chaikin(points: [number, number][], iterations = 3): [number, number][] {
  let pts = points;
  for (let iter = 0; iter < iterations; iter++) {
    const smooth: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % pts.length];
      smooth.push([p0[0] * 0.75 + p1[0] * 0.25, p0[1] * 0.75 + p1[1] * 0.25]);
      smooth.push([p0[0] * 0.25 + p1[0] * 0.75, p0[1] * 0.25 + p1[1] * 0.75]);
    }
    pts = smooth;
  }
  return pts;
}

function subsample(points: [number, number][], minDistPx: number, map: L.Map): [number, number][] {
  if (points.length < 2) return points;
  const result: [number, number][] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const prev = map.latLngToContainerPoint(L.latLng(result[result.length - 1][0], result[result.length - 1][1]));
    const curr = map.latLngToContainerPoint(L.latLng(points[i][0], points[i][1]));
    const dx = curr.x - prev.x, dy = curr.y - prev.y;
    if (Math.sqrt(dx * dx + dy * dy) >= minDistPx) result.push(points[i]);
  }
  return result;
}

export default function TreePlacementDrawer({
  parcelPolygon,
  selectedTree,
  onAreaCreated,
  onMultipleAreasCreated,
  onSolarAreaCreated,
  treeSpecies = [],
}: TreePlacementDrawerProps) {
  const map = useMap();
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawMode, setDrawMode] = useState<DrawMode>('freehand');
  const [density, setDensity] = useState('100');
  const [currentArea, setCurrentArea] = useState(0);
  const [guildMode, setGuildMode] = useState(false);
  const [solarMode, setSolarMode] = useState(false);
  const [selectedGuild, setSelectedGuild] = useState('');
  const [freehandActive, setFreehandActive] = useState(false);

  // Use refs for Leaflet layer and drawing state — avoids effect re-runs during drawing
  const polygonLayerRef = useRef<L.Polygon | null>(null);
  const pointsRef = useRef<[number, number][]>([]);
  const isDraggingRef = useRef(false);
  const finaliseRef = useRef<() => void>(() => {});

  // Stable refs so event handlers always see current values without being re-created
  const parcelRef = useRef(parcelPolygon);
  const selectedTreeRef = useRef(selectedTree);
  const densityRef = useRef(density);
  const guildModeRef = useRef(guildMode);
  const solarModeRef = useRef(solarMode);
  const selectedGuildRef = useRef(selectedGuild);
  const templates = getGuildTemplates();
  const { savedGuilds } = useSavedGuilds();
  const savedGuildsRef = useRef(savedGuilds);
  parcelRef.current = parcelPolygon;
  selectedTreeRef.current = selectedTree;
  densityRef.current = density;
  guildModeRef.current = guildMode;
  solarModeRef.current = solarMode;
  selectedGuildRef.current = selectedGuild;
  savedGuildsRef.current = savedGuilds;

  const clearLayer = () => {
    if (polygonLayerRef.current) {
      map.removeLayer(polygonLayerRef.current);
      polygonLayerRef.current = null;
    }
  };

  const updateLayer = (pts: [number, number][]) => {
    if (pts.length < 2) return;
    if (polygonLayerRef.current) {
      polygonLayerRef.current.setLatLngs(pts);
    } else {
      polygonLayerRef.current = L.polygon(pts, {
        color: '#8B4513', fillColor: '#DEB887', fillOpacity: 0.4,
      }).addTo(map);
    }
    if (pts.length >= 3) setCurrentArea(calculatePolygonArea(pts));
  };

  const commitArea = () => {
    const pts = pointsRef.current;
    if (pts.length < 3) return;
    const areaHectares = calculatePolygonArea(pts);

    if (solarModeRef.current && onSolarAreaCreated) {
      onSolarAreaCreated({
        id: `solar-${Date.now()}`,
        coordinates: pts,
        areaHectares,
        areaM2: areaHectares * 10000,
      });
      clearLayer();
      pointsRef.current = [];
      setCurrentArea(0);
      setIsDrawing(false);
      return;
    }

    if (guildModeRef.current && selectedGuildRef.current && onMultipleAreasCreated) {
      const template = templates.find(t => t.name === selectedGuildRef.current);
      const savedGuild = savedGuildsRef.current.find(g => g.name === selectedGuildRef.current);

      if (template) {
        const areas: PlantingArea[] = template.members
          .filter(m => LAYER_DENSITY[m.layer] > 0)
          .flatMap(m => {
            const species = matchSpecies(m.commonName, treeSpecies);
            if (!species) return [];
            const tph = LAYER_DENSITY[m.layer] ?? 100;
            return [{
              id: `area-${Date.now()}-${m.commonName}`,
              coordinates: pts,
              treeSpeciesId: species.id,
              treesPerHectare: tph,
              areaHectares,
              numberOfTrees: Math.floor(areaHectares * tph),
            } as PlantingArea];
          });
        if (areas.length > 0) onMultipleAreasCreated(areas);
      } else if (savedGuild) {
        const areas: PlantingArea[] = Object.entries(savedGuild.layers).flatMap(([layer, names]) => {
          const tph = LAYER_DENSITY[layer] ?? 100;
          if (tph === 0) return [];
          return (names as string[]).flatMap(name => {
            const species = matchSpecies(name, treeSpecies);
            if (!species) return [];
            return [{
              id: `area-${Date.now()}-${name}`,
              coordinates: pts,
              treeSpeciesId: species.id,
              treesPerHectare: tph,
              areaHectares,
              numberOfTrees: Math.floor(areaHectares * tph),
            } as PlantingArea];
          });
        });
        if (areas.length > 0) onMultipleAreasCreated(areas);
      }
    } else if (selectedTreeRef.current) {
      const tph = parseFloat(densityRef.current);
      onAreaCreated({
        id: `area-${Date.now()}`,
        coordinates: pts,
        treeSpeciesId: selectedTreeRef.current.id,
        treesPerHectare: tph,
        areaHectares,
        numberOfTrees: Math.floor(areaHectares * tph),
      });
    }

    clearLayer();
    pointsRef.current = [];
    setCurrentArea(0);
    setIsDrawing(false);
  };

  const cancelDrawing = () => {
    clearLayer();
    pointsRef.current = [];
    setCurrentArea(0);
    setIsDrawing(false);
    map.dragging.enable();
  };

  // Polygon (click) mode
  useEffect(() => {
    if (!isDrawing || drawMode !== 'polygon') return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      if (!parcelRef.current) return;
      const point: [number, number] = [e.latlng.lat, e.latlng.lng];
      if (!isPointInPolygon(point, parcelRef.current)) return;
      pointsRef.current.push(point);
      updateLayer(pointsRef.current);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 's' || e.key === 'S') { e.preventDefault(); commitArea(); }
      else if (e.key === 'Escape') cancelDrawing();
    };

    map.on('click', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      map.off('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isDrawing, drawMode]);

  // Freehand mode — all Leaflet layer ops inline via refs, no external fn deps
  useEffect(() => {
    if (!isDrawing || drawMode !== 'freehand') return;
    const container = map.getContainer();

    const onContainerMouseDown = (e: MouseEvent) => {
      // Ignore clicks on UI controls — prevents Save/Cancel buttons from resetting the drawing
      const target = e.target as HTMLElement;
      if (target.closest('button') || target.closest('input') || target.closest('select') || target.closest('label')) return;
      isDraggingRef.current = true;
      if (polygonLayerRef.current) { map.removeLayer(polygonLayerRef.current); polygonLayerRef.current = null; }
      pointsRef.current = [];
      setCurrentArea(0);
      setFreehandActive(true);
      map.dragging.disable();
    };

    const onMapMouseMove = (e: L.LeafletMouseEvent) => {
      if (!isDraggingRef.current) return;
      pointsRef.current.push([e.latlng.lat, e.latlng.lng]);
      if (pointsRef.current.length >= 3) {
        if (polygonLayerRef.current) {
          polygonLayerRef.current.setLatLngs(pointsRef.current);
        } else {
          polygonLayerRef.current = L.polygon(pointsRef.current, { color: '#8B4513', fillColor: '#DEB887', fillOpacity: 0.4 }).addTo(map);
        }
      }
    };

    const finalise = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      map.dragging.enable();
      const sampled = subsample(pointsRef.current, 6, map);
      if (sampled.length >= 3) {
        const smoothed = chaikin(sampled, 3);
        pointsRef.current = smoothed;
        if (polygonLayerRef.current) {
          polygonLayerRef.current.setLatLngs(smoothed);
        } else {
          polygonLayerRef.current = L.polygon(smoothed, { color: '#8B4513', fillColor: '#DEB887', fillOpacity: 0.4 }).addTo(map);
        }
        setCurrentArea(calculatePolygonArea(smoothed));
      }
      setFreehandActive(false);
    };

    finaliseRef.current = finalise;
    container.addEventListener('mousedown', onContainerMouseDown);
    container.addEventListener('mouseup', finalise);
    map.on('mousemove', onMapMouseMove);
    return () => {
      finaliseRef.current = () => {};
      container.removeEventListener('mousedown', onContainerMouseDown);
      container.removeEventListener('mouseup', finalise);
      map.off('mousemove', onMapMouseMove);
      map.dragging.enable();
    };
  }, [isDrawing, drawMode]);

  // Clean up layer on unmount
  useEffect(() => () => clearLayer(), []);

  const finishFreehand = () => finaliseRef.current();

  if (!parcelPolygon || (!selectedTree && !guildMode && !solarMode)) return null;

  return (
    <div className="absolute top-20 left-4 z-[1000]">
      {!isDrawing ? (
        <div className="bg-card/95 backdrop-blur-sm p-3 rounded-lg shadow-lg space-y-2 w-56">
          <div className="flex gap-1">
            <Button size="sm" variant={!guildMode && !solarMode ? 'default' : 'outline'} className="flex-1 text-xs" onClick={() => { setGuildMode(false); setSolarMode(false); }}>
              Species
            </Button>
            <Button size="sm" variant={guildMode ? 'default' : 'outline'} className="flex-1 text-xs" onClick={() => { setGuildMode(true); setSolarMode(false); }}>
              Guild
            </Button>
            <Button size="sm" variant={solarMode ? 'default' : 'outline'} className="flex-1 text-xs" onClick={() => { setSolarMode(true); setGuildMode(false); }}>
              Solar
            </Button>
          </div>

          {solarMode ? (
            <Badge variant="secondary" className="w-full justify-center text-xs">Solar Panel Area</Badge>
          ) : guildMode ? (
            <select
              className="w-full text-xs border rounded px-2 py-1.5 bg-background"
              value={selectedGuild}
              onChange={e => setSelectedGuild(e.target.value)}
            >
              <option value="">Select a guild…</option>
              {templates.length > 0 && <optgroup label="Templates">
                {templates.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
              </optgroup>}
              {savedGuilds.length > 0 && <optgroup label="My Guilds">
                {savedGuilds.map(g => <option key={g.id} value={g.name}>{g.name}</option>)}
              </optgroup>}
            </select>
          ) : (
            selectedTree && <Badge variant="secondary" className="w-full justify-center text-xs">{selectedTree.common_name}</Badge>
          )}

          <div className="flex gap-1">
            <Button size="sm" variant={drawMode === 'freehand' ? 'default' : 'outline'} className="flex-1 text-xs gap-1" onClick={() => setDrawMode('freehand')}>
              <Pencil className="h-3 w-3" /> Freehand
            </Button>
            <Button size="sm" variant={drawMode === 'polygon' ? 'default' : 'outline'} className="flex-1 text-xs gap-1" onClick={() => setDrawMode('polygon')}>
              <MousePointer className="h-3 w-3" /> Polygon
            </Button>
          </div>

          <Button onClick={() => { pointsRef.current = []; setCurrentArea(0); setIsDrawing(true); }} className="w-full" size="sm" disabled={(guildMode && !selectedGuild) || (!solarMode && !guildMode && !selectedTree)}>
            <Pencil className="mr-2 h-3 w-3" /> Draw Area
          </Button>
        </div>
      ) : (
        <div className="bg-card/95 backdrop-blur-sm p-4 rounded-lg shadow-lg space-y-3 w-56">
          <div className="flex items-center justify-between">
            <div className="font-medium text-sm">
              {drawMode === 'freehand' ? 'Click & drag to draw' : 'Click to place points'}
            </div>
            <Button variant="ghost" size="icon" onClick={cancelDrawing} className="h-6 w-6">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {solarMode
            ? <Badge variant="secondary" className="w-full justify-center">Solar Panel Area</Badge>
            : guildMode && selectedGuild
              ? <Badge variant="secondary" className="w-full justify-center">{selectedGuild}</Badge>
              : selectedTree && <Badge variant="secondary" className="w-full justify-center">{selectedTree.common_name}</Badge>
          }

          {!guildMode && !solarMode && (
            <div className="space-y-1">
              <Label htmlFor="density" className="text-xs">Density (trees/hectare)</Label>
              <Input id="density" type="number" min="10" max="2000" value={density} onChange={e => setDensity(e.target.value)} className="h-8 text-sm" />
            </div>
          )}

          {currentArea > 0 && (
            <div className="p-2 bg-primary/10 rounded text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Area:</span>
                <span className="font-semibold">{currentArea.toFixed(3)} ha</span>
              </div>
              {!guildMode && !solarMode && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Trees:</span>
                  <span className="font-semibold">{Math.floor(currentArea * parseFloat(density))}</span>
                </div>
              )}
              {solarMode && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Area m²:</span>
                  <span className="font-semibold">{Math.round(currentArea * 10000)}</span>
                </div>
              )}
            </div>
          )}

          {drawMode === 'freehand' && freehandActive && (
            <Button onClick={finishFreehand} variant="outline" className="w-full" size="sm">
              <StopCircle className="mr-2 h-4 w-4" /> Finish Drawing
            </Button>
          )}

          {drawMode === 'polygon' && (
            <p className="text-xs text-muted-foreground">Press S to save · ESC to cancel</p>
          )}

          <Button onClick={commitArea} disabled={currentArea === 0} className="w-full" size="sm">
            <Check className="mr-2 h-4 w-4" /> Save Area
          </Button>
        </div>
      )}
    </div>
  );
}
