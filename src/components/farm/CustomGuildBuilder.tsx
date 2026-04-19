import { useState, useMemo } from 'react';
import { TreeRecommendation, TreeSpecies } from '@/types/farm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getGuildMember, getDefaultLayer, getSpeciesByLayer } from '@/services/guildData';
import { PermacultureLayer } from '@/types/guild';
import { useSavedGuilds } from '@/hooks/useSavedGuilds';
import { X, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface CustomGuildBuilderProps {
  recommendations: TreeRecommendation[];
  treeSpecies: TreeSpecies[];
}

const LAYERS: { key: PermacultureLayer; label: string; icon: string; densityHa: number; hint: string }[] = [
  { key: 'canopy',        label: 'Canopy',       icon: '🌳', densityHa: 50,   hint: 'Large trees 10m+' },
  { key: 'sub-canopy',    label: 'Sub-canopy',   icon: '🌲', densityHa: 150,  hint: 'Medium trees 4–10m' },
  { key: 'shrub',         label: 'Shrub',        icon: '🌿', densityHa: 400,  hint: 'Shrubs 1–4m' },
  { key: 'ground-cover',  label: 'Ground Cover', icon: '🍃', densityHa: 2000, hint: 'Low plants under 1m' },
  { key: 'root',          label: 'Root Layer',   icon: '🥕', densityHa: 1000, hint: 'Tubers & root crops' },
  { key: 'climber',       label: 'Climbers',     icon: '🍇', densityHa: 50,   hint: 'Vines & climbers' },
  { key: 'fungi-mulch',   label: 'Fungi/Mulch',  icon: '🍄', densityHa: 0,    hint: 'Decomposers & mulch plants' },
];

type LayerMap = Map<PermacultureLayer, string[]>; // species names

function emptyLayers(): LayerMap {
  return new Map(LAYERS.map(l => [l.key, []]));
}

function scoreGuild(names: string[]): { score: number; breakdown: string[] } {
  if (names.length === 0) return { score: 0, breakdown: [] };
  let score = 40;
  const breakdown: string[] = [];
  let companions = 0, incompatibles = 0;
  let hasNFixer = false, hasPollinator = false, hasAccumulator = false;

  for (const name of names) {
    const member = getGuildMember(name);
    if (!member) continue;
    if (member.functions.includes('nitrogen-fixer')) hasNFixer = true;
    if (member.functions.includes('pollinator-attractor')) hasPollinator = true;
    if (member.functions.includes('dynamic-accumulator')) hasAccumulator = true;
    for (const other of names) {
      if (other === name) continue;
      const matches = (a: string, b: string) =>
        a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase());
      if (member.treeCompanions.some(c => matches(c, other))) companions++;
      if (member.incompatible.some(c => matches(c, other))) incompatibles++;
    }
  }

  companions = Math.floor(companions / 2);
  incompatibles = Math.floor(incompatibles / 2);

  if (companions > 0)    { score += companions * 10;    breakdown.push(`+${companions * 10} companion pairings`); }
  if (incompatibles > 0) { score -= incompatibles * 20; breakdown.push(`−${incompatibles * 20} incompatible pairings`); }
  if (hasNFixer)     { score += 8; breakdown.push('+8 nitrogen fixer present'); }
  if (hasPollinator) { score += 6; breakdown.push('+6 pollinator attractor present'); }
  if (hasAccumulator){ score += 4; breakdown.push('+4 dynamic accumulator present'); }

  const layersUsed = LAYERS.filter(l => {
    const names2 = names;
    return getSpeciesByLayer(l.key).some(m => names2.includes(m.commonName)) ||
           names.some(n => getGuildMember(n)?.layer === l.key);
  }).length;
  if (layersUsed > 1) { score += layersUsed * 4; breakdown.push(`+${layersUsed * 4} layer diversity (${layersUsed} layers)`); }
  if (names.length >= 5) { score += 5; breakdown.push('+5 diverse guild (5+ species)'); }

  return { score: Math.max(0, Math.min(100, score)), breakdown };
}

function scoreColor(s: number) {
  return s >= 75 ? 'text-green-600' : s >= 50 ? 'text-yellow-600' : 'text-red-500';
}
function scoreBg(s: number) {
  return s >= 75 ? 'bg-green-50 border-green-200' : s >= 50 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200';
}

export default function CustomGuildBuilder({ recommendations }: CustomGuildBuilderProps) {
  const [layerMap, setLayerMap] = useState<LayerMap>(emptyLayers);
  const [guildName, setGuildName] = useState('');
  const { savedGuilds, saveGuild, removeGuild } = useSavedGuilds();

  const allNames = useMemo(() =>
    LAYERS.flatMap(l => layerMap.get(l.key) ?? []),
    [layerMap]
  );

  const { score, breakdown } = useMemo(() => scoreGuild(allNames), [allNames]);

  const add = (layer: PermacultureLayer, name: string) => {
    setLayerMap(prev => {
      const next = new Map(prev);
      const cur = next.get(layer) ?? [];
      if (!cur.includes(name)) next.set(layer, [...cur, name]);
      return next;
    });
  };

  const remove = (layer: PermacultureLayer, name: string) => {
    setLayerMap(prev => {
      const next = new Map(prev);
      next.set(layer, (next.get(layer) ?? []).filter(n => n !== name));
      return next;
    });
  };

  const handleSave = () => {
    if (allNames.length === 0) { toast.error('Add at least one species first'); return; }
    const name = guildName.trim() || `Custom Guild ${new Date().toLocaleDateString()}`;
    const layersObj = Object.fromEntries(layerMap) as Record<PermacultureLayer, string[]>;
    saveGuild(name, layersObj);
    toast.success(`"${name}" saved`);
    setGuildName('');
  };

  return (
    <div className="space-y-4">
      {/* Guild score */}
      {allNames.length > 0 && (
        <Card className={`border ${scoreBg(score)}`}>
          <CardContent className="pt-4">
            <div className="flex items-center gap-4">
              <div className="text-center min-w-[60px]">
                <div className={`text-4xl font-bold ${scoreColor(score)}`}>{score}</div>
                <div className="text-xs text-muted-foreground">Guild Score</div>
              </div>
              <div className="flex-1 space-y-0.5">
                {breakdown.map((b, i) => <div key={i} className="text-xs text-muted-foreground">{b}</div>)}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Layer sections */}
      {LAYERS.map(layer => {
        const selected = layerMap.get(layer.key) ?? [];
        // DB tree recommendations that belong to this layer
        const treeRecs = recommendations.filter(r =>
          (getGuildMember(r.common_name)?.layer ?? getDefaultLayer(r.category)) === layer.key &&
          !selected.includes(r.common_name)
        ).slice(0, 4);
        // Companion species from guildData for this layer
        const companions = getSpeciesByLayer(layer.key)
          .filter(m => !selected.includes(m.commonName))
          .slice(0, 5);

        return (
          <Card key={layer.key}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <span className="text-lg">{layer.icon}</span>
                {layer.label}
                <span className="text-xs font-normal text-muted-foreground">— {layer.hint}</span>
                {layer.densityHa > 0 && (
                  <Badge variant="outline" className="ml-auto text-xs">{layer.densityHa}/ha</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {/* Selected */}
              {selected.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selected.map(name => (
                    <Badge key={name} variant="secondary" className="gap-1 pr-1">
                      {name}
                      <button onClick={() => remove(layer.key, name)} className="ml-0.5 hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              {/* Tree rec suggestions */}
              {treeRecs.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Recommended trees:</p>
                  <div className="flex flex-wrap gap-1">
                    {treeRecs.map(r => (
                      <button key={r.id} onClick={() => add(layer.key, r.common_name)}
                        className="text-xs px-2 py-0.5 rounded border border-dashed border-primary/40 text-primary hover:bg-primary/10 transition-colors flex items-center gap-1">
                        <Plus className="h-2.5 w-2.5" />{r.common_name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Companion species suggestions */}
              {companions.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Companion plants:</p>
                  <div className="flex flex-wrap gap-1">
                    {companions.map(m => (
                      <button key={m.commonName} onClick={() => add(layer.key, m.commonName)}
                        className="text-xs px-2 py-0.5 rounded border border-dashed border-muted-foreground/40 text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center gap-1">
                        <Plus className="h-2.5 w-2.5" />{m.commonName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selected.length === 0 && treeRecs.length === 0 && companions.length === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  No suggestions available for this layer.
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}

      {/* Save */}
      {allNames.length > 0 && (
        <Card className="p-4">
          <div className="flex gap-2">
            <Input placeholder="Guild name…" value={guildName} onChange={e => setGuildName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()} className="flex-1" />
            <Button onClick={handleSave} size="sm" className="gap-1.5 shrink-0">
              <Save className="h-3.5 w-3.5" /> Save Guild
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="w-full mt-2 text-muted-foreground"
            onClick={() => { setLayerMap(emptyLayers()); setGuildName(''); }}>
            Clear All
          </Button>
        </Card>
      )}

      {/* Saved guilds list */}
      {savedGuilds.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Saved Guilds</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {savedGuilds.map(g => (
              <div key={g.id} className="flex items-center justify-between rounded border p-2">
                <div>
                  <p className="text-sm font-medium">{g.name}</p>
                  <p className="text-xs text-muted-foreground">{new Date(g.savedAt).toLocaleDateString()}</p>
                </div>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeGuild(g.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
