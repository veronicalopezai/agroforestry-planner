import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TreeSpecies, PlantingArea } from '@/types/farm';
import { Plus, Trash2, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface FarmDesignerProps {
  selectedTree: TreeSpecies | null;
  parcelAreaHectares: number;
  parcelCoordinates: [number, number][] | null;
  plantingAreas: PlantingArea[];
  onAddPlantingArea: (area: PlantingArea) => void;
  onRemovePlantingArea: (index: number) => void;
  treeSpecies: TreeSpecies[];
  recommendations?: TreeSpecies[];
  onSelectTree: (tree: TreeSpecies) => void;
}

export default function FarmDesigner({
  selectedTree,
  parcelAreaHectares,
  parcelCoordinates,
  plantingAreas,
  onAddPlantingArea,
  onRemovePlantingArea,
  treeSpecies,
  recommendations,
  onSelectTree,
}: FarmDesignerProps) {
  const [areaSize, setAreaSize] = useState('');
  const [density, setDensity] = useState('');
  const [selectedTreeId, setSelectedTreeId] = useState<string>(selectedTree?.id || '');

  const usedArea = plantingAreas.reduce((sum, area) => sum + area.areaHectares, 0);
  const availableArea = parcelAreaHectares - usedArea;

  const handleAddArea = () => {
    const tree = treeSpecies.find(t => t.id === selectedTreeId);
    if (!tree) {
      toast.error('Please select a tree species first');
      return;
    }

    const areaSizeNum = parseFloat(areaSize);
    const densityNum = parseFloat(density);

    if (isNaN(areaSizeNum) || areaSizeNum <= 0) {
      toast.error('Please enter a valid area size');
      return;
    }

    if (isNaN(densityNum) || densityNum <= 0) {
      toast.error('Please enter a valid planting density');
      return;
    }

    if (areaSizeNum > availableArea) {
      toast.error(`Only ${availableArea.toFixed(2)} hectares available`);
      return;
    }

    const treesPerHectare = Math.floor(densityNum * 10000);
    const numberOfTrees = Math.floor(areaSizeNum * treesPerHectare);

    const newArea: PlantingArea = {
      id: `area-${Date.now()}`,
      coordinates: [],
      treeSpeciesId: tree.id,
      treesPerHectare,
      areaHectares: areaSizeNum,
      numberOfTrees,
    };

    onAddPlantingArea(newArea);
    toast.success(`Added ${numberOfTrees} ${tree.common_name} trees`);
    setAreaSize('');
    setDensity('');
  };

  return (
    <div className="space-y-6">
      {parcelCoordinates && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Custom Drawing Mode:</strong> Select a tree species below, then use the map below to draw where you want to place them within your parcel.
            Click "Draw Tree Area" on the map to start drawing. Press 'S' to save your drawing.
          </AlertDescription>
        </Alert>
      )}
      
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Farm Design</h3>
        
        <div className="space-y-4">
          <div className="grid gap-4 p-4 bg-muted rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Parcel:</span>
              <span className="font-medium">{parcelAreaHectares.toFixed(2)} ha</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Used Area:</span>
              <span className="font-medium">{usedArea.toFixed(2)} ha</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Available:</span>
              <span className="font-medium text-primary">{availableArea.toFixed(2)} ha</span>
            </div>
          </div>

          <div className="space-y-4 p-4 border rounded-lg">
            <div>
              <Label htmlFor="treeSelect">Select Tree Species</Label>
              <Select value={selectedTreeId} onValueChange={(id) => {
                setSelectedTreeId(id);
                const tree = treeSpecies.find(t => t.id === id);
                if (tree) onSelectTree(tree);
              }}>
                <SelectTrigger id="treeSelect">
                  <SelectValue placeholder="Choose a tree species" />
                </SelectTrigger>
                <SelectContent>
                  {(recommendations && recommendations.length > 0 ? recommendations : treeSpecies).map(tree => (
                    <SelectItem key={tree.id} value={tree.id}>
                      {tree.common_name} ({tree.scientific_name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                {recommendations && recommendations.length > 0 
                  ? 'Showing recommended species for your location'
                  : 'Showing all available species'}
              </p>
            </div>

            {selectedTreeId && (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="areaSize">Area Size (hectares)</Label>
                  <Input
                    id="areaSize"
                    type="number"
                    step="0.1"
                    min="0"
                    max={availableArea}
                    value={areaSize}
                    onChange={(e) => setAreaSize(e.target.value)}
                    placeholder="e.g., 0.5"
                  />
                </div>

                <div>
                  <Label htmlFor="density">Planting Density (trees per m²)</Label>
                  <Input
                    id="density"
                    type="number"
                    step="0.01"
                    min="0"
                    value={density}
                    onChange={(e) => setDensity(e.target.value)}
                    placeholder="e.g., 0.1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Typical: 0.05-0.15 for fruit trees
                  </p>
                </div>

                {areaSize && density && (
                  <div className="p-3 bg-primary/10 rounded text-sm">
                    <span className="text-muted-foreground">This will plant approximately </span>
                    <span className="font-semibold">
                      {Math.floor(parseFloat(areaSize) * parseFloat(density) * 10000)} trees
                    </span>
                  </div>
                )}

                <Button onClick={handleAddArea} className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Planting Area
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {plantingAreas.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Planting Plan</h3>
          <div className="space-y-3">
            {plantingAreas.map((area, index) => {
              const tree = treeSpecies.find(t => t.id === area.treeSpeciesId);
              if (!tree) return null;

              return (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{tree.common_name}</h4>
                    <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                      <span>{area.areaHectares.toFixed(2)} ha</span>
                      <span>•</span>
                      <span>{area.numberOfTrees} trees</span>
                      <span>•</span>
                      <span>{area.treesPerHectare} trees/ha</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemovePlantingArea(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
