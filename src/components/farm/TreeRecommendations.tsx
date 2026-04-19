import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { TreeRecommendation } from '@/types/farm';
import { Search, ArrowUpDown, Droplets, Clock, DollarSign, Leaf, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { isNativeMediterranean } from '@/utils/nativeSpecies';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getHarvestSeason } from '@/utils/harvestSeasons';
import TreeDetailPanel from '@/components/farm/TreeDetailPanel';

interface TreeRecommendationsProps {
  recommendations: TreeRecommendation[];
  onSelectTree: (tree: TreeRecommendation) => void;
  loading?: boolean;
  latitude?: number;
  longitude?: number;
}

type SortField = 'suitability' | 'price' | 'harvest' | 'water' | 'maintenance';

export default function TreeRecommendations({
  recommendations,
  onSelectTree,
  loading,
  latitude = 40,
  longitude,
}: TreeRecommendationsProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('suitability');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [nativeOnly, setNativeOnly] = useState(false);

  const filteredAndSorted = useMemo(() => {
    const filtered = recommendations.filter(tree => {
      const matchesSearch = tree.common_name.toLowerCase().includes(search.toLowerCase()) ||
        tree.scientific_name.toLowerCase().includes(search.toLowerCase());
      const matchesNative = !nativeOnly || isNativeMediterranean(tree.common_name);
      return matchesSearch && matchesNative;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'suitability':  return b.suitabilityScore - a.suitabilityScore;
        case 'price':        return (b.price_per_kg_fruit || 0) - (a.price_per_kg_fruit || 0);
        case 'harvest':      return (a.time_to_first_harvest_years || 999) - (b.time_to_first_harvest_years || 999);
        case 'water':        return (a.water_consumption_liters_per_year || 999999) - (b.water_consumption_liters_per_year || 999999);
        case 'maintenance':  return (a.maintenance_hours_per_year || 999) - (b.maintenance_hours_per_year || 999);
        default:             return 0;
      }
    });
  }, [recommendations, search, sortBy]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tree Recommendations</CardTitle>
          <CardDescription>Analysing suitable species…</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-pulse text-muted-foreground">Computing recommendations…</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-primary" />
          Recommended Trees
        </CardTitle>
        <CardDescription>
          {recommendations.length} species matched to your environmental conditions.
          Expand any row for pollination, care, pest, nutrition, and local presence data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Switch id="native-only" checked={nativeOnly} onCheckedChange={setNativeOnly} />
              <Label htmlFor="native-only" className="text-sm cursor-pointer">Native / Mediterranean species only</Label>
            </div>
          </div>

          {/* Search and sort */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search trees…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={sortBy} onValueChange={v => setSortBy(v as SortField)}>
              <SelectTrigger className="w-[200px]">
                <ArrowUpDown className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="suitability">Suitability Score</SelectItem>
                <SelectItem value="price">Price per kg</SelectItem>
                <SelectItem value="harvest">Time to Harvest</SelectItem>
                <SelectItem value="water">Water Usage</SelectItem>
                <SelectItem value="maintenance">Maintenance Hours</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tree list */}
          <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
            {filteredAndSorted.map(tree => {
              const isExpanded = expandedId === tree.id;
              return (
                <Card key={tree.id} className="transition-shadow hover:shadow-medium">
                  <CardContent className="p-4">
                    {/* Summary row */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-lg">{tree.common_name}</h4>
                            <p className="text-sm text-muted-foreground italic">{tree.scientific_name}</p>
                          </div>
                          <Badge
                            variant={
                              tree.suitabilityScore >= 80 ? 'default' :
                              tree.suitabilityScore >= 60 ? 'secondary' : 'outline'
                            }
                            className="ml-2 shrink-0"
                          >
                            {tree.suitabilityScore}% Match
                          </Badge>
                        </div>

                        <p className="text-sm text-muted-foreground">{tree.explanation}</p>

                        <div className="flex flex-wrap gap-3 text-xs">
                          {tree.price_per_kg_fruit && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3 text-crop-gold" />
                              <span>${tree.price_per_kg_fruit}/kg</span>
                            </div>
                          )}
                          {tree.time_to_first_harvest_years && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span>{tree.time_to_first_harvest_years}y to harvest</span>
                            </div>
                          )}
                          {tree.water_consumption_liters_per_year && (
                            <div className="flex items-center gap-1">
                              <Droplets className="h-3 w-3 text-sky-blue" />
                              <span>{tree.water_consumption_liters_per_year.toLocaleString()}L/yr</span>
                            </div>
                          )}
                          <Badge variant="outline" className="capitalize">{tree.category}</Badge>
                        </div>

                        <div className="flex items-center gap-1 text-xs">
                          <Calendar className="h-3 w-3 text-primary" />
                          <span className="font-medium text-primary">
                            Harvest: {getHarvestSeason(tree.common_name, latitude, tree.time_to_first_harvest_years ?? undefined)}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 shrink-0">
                        <Button onClick={() => onSelectTree(tree)} size="sm">
                          Select
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1 text-xs"
                          onClick={() => setExpandedId(isExpanded ? null : tree.id)}
                          aria-expanded={isExpanded}
                        >
                          {isExpanded ? (
                            <><ChevronUp className="h-3 w-3" /> Less</>
                          ) : (
                            <><ChevronDown className="h-3 w-3" /> Details</>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Expandable detail panel */}
                    {isExpanded && (
                      <TreeDetailPanel tree={tree} lat={latitude} lon={longitude} />
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
