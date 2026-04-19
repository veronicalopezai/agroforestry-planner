import { useState } from 'react';
import { FarmDesignSnapshot, useSavedDesigns } from '@/hooks/useSavedDesigns';
import { EnvironmentData, TreeRecommendation, PlantingArea, TreeSpecies } from '@/types/farm';
import { SectorAnalysis } from '@/types/sector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Save, FolderOpen, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface SavedDesignsProps {
  currentState: Omit<FarmDesignSnapshot, 'id' | 'name' | 'savedAt'>;
  onLoad: (design: FarmDesignSnapshot) => void;
}

export default function SavedDesigns({ currentState, onLoad }: SavedDesignsProps) {
  const { savedList, save, load, remove } = useSavedDesigns();
  const [designName, setDesignName] = useState('');

  const hasCurrentDesign =
    currentState.location !== null || currentState.plantingAreas.length > 0;

  function handleSave() {
    const name = designName.trim() || `Farm design ${new Date().toLocaleDateString()}`;
    save(name, currentState);
    setDesignName('');
    toast.success(`"${name}" saved`);
  }

  function handleLoad(id: string) {
    const design = load(id);
    if (!design) { toast.error('Design not found'); return; }
    onLoad(design);
    toast.success(`"${design.name}" loaded`);
  }

  function handleRemove(id: string, name: string) {
    remove(id);
    toast.success(`"${name}" deleted`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Save className="h-4 w-4" />
          Saved Designs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Save current */}
        {hasCurrentDesign && (
          <div className="flex gap-2">
            <Input
              placeholder="Design name (optional)"
              value={designName}
              onChange={e => setDesignName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              className="flex-1"
            />
            <Button onClick={handleSave} size="sm" className="gap-1.5 shrink-0">
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>
          </div>
        )}

        {/* Saved list */}
        {savedList.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No saved designs yet. Complete a farm plan and save it here.
          </p>
        ) : (
          <div className="space-y-2">
            {savedList.map(design => (
              <div
                key={design.id}
                className="flex items-center justify-between gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{design.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      {new Date(design.savedAt).toLocaleDateString()}
                    </span>
                    {design.plantingAreas.length > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {design.plantingAreas.length} area{design.plantingAreas.length !== 1 ? 's' : ''}
                      </Badge>
                    )}
                    {design.location && (
                      <Badge variant="outline" className="text-xs">
                        {design.location.lat.toFixed(2)}, {design.location.lon.toFixed(2)}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1 text-xs h-7"
                    onClick={() => handleLoad(design.id)}
                  >
                    <FolderOpen className="h-3 w-3" />
                    Load
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                    onClick={() => handleRemove(design.id, design.name)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Designs are stored in your browser. Clearing browser data will remove them.
        </p>
      </CardContent>
    </Card>
  );
}
