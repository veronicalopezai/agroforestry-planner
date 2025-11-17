import { PlantingArea, TreeSpecies } from '@/types/farm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PlantingLegendProps {
  plantingAreas: PlantingArea[];
  treeSpecies: TreeSpecies[];
}

const COLORS = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#14b8a6', // teal
];

export default function PlantingLegend({ plantingAreas, treeSpecies }: PlantingLegendProps) {
  if (plantingAreas.length === 0) return null;

  const totalTrees = plantingAreas.reduce((sum, area) => sum + area.numberOfTrees, 0);
  const totalArea = plantingAreas.reduce((sum, area) => sum + area.areaHectares, 0);

  return (
    <Card className="absolute top-4 right-4 z-[1000] max-w-xs bg-card/95 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Planting Plan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {plantingAreas.map((area, index) => {
            const tree = treeSpecies.find(t => t.id === area.treeSpeciesId);
            const colorIndex = index % COLORS.length;
            const color = COLORS[colorIndex];

            if (!tree) return null;

            return (
              <div key={area.id} className="flex items-start gap-2">
                <div 
                  className="w-4 h-4 rounded mt-0.5 flex-shrink-0 border-2"
                  style={{ 
                    backgroundColor: `${color}33`,
                    borderColor: color
                  }}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{tree.common_name}</div>
                  <div className="text-xs text-muted-foreground">
                    {area.areaHectares.toFixed(2)} ha • {area.numberOfTrees} trees
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {area.treesPerHectare} trees/ha
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="pt-2 border-t">
          <div className="flex justify-between text-sm font-semibold">
            <span>Total:</span>
            <span>{totalArea.toFixed(2)} ha</span>
          </div>
          <div className="flex justify-between text-sm font-semibold">
            <span>Trees:</span>
            <span>{totalTrees}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
