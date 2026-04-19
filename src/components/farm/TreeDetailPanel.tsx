import { TreeSpecies } from '@/types/farm';
import { useGbifOccurrence } from '@/hooks/useGbifOccurrence';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TreeDetailPanelProps {
  tree: TreeSpecies;
  lat?: number;
  lon?: number;
}

// ── GBIF local presence badge ────────────────────────────────────────────────

function GbifBadge({ count, isLoading }: { count: number | null; isLoading: boolean }) {
  if (isLoading) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground animate-pulse">
        <span className="h-2 w-2 rounded-full bg-slate-300" />
        Checking local records…
      </span>
    );
  }
  if (count === null) return null;

  if (count === 0) {
    return (
      <Badge variant="outline" className="text-xs text-muted-foreground gap-1">
        🗺 No GBIF records within ~100 km
      </Badge>
    );
  }
  const color =
    count >= 50 ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
    count >= 10 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                  'bg-slate-100 text-slate-700 border-slate-300';
  return (
    <Badge variant="outline" className={`text-xs gap-1 ${color}`}>
      🗺 {count.toLocaleString()} observation{count !== 1 ? 's' : ''} within ~100 km
    </Badge>
  );
}

// ── Section helpers ──────────────────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}

function EmptyNote({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground italic">{message}</p>;
}

// ── Tab sections ─────────────────────────────────────────────────────────────

function PollinationTab({ tree }: { tree: TreeSpecies }) {
  const hasContent = tree.pollination_notes || tree.hardiness_zone;
  if (!hasContent) return <EmptyNote message="No pollination data recorded for this species." />;
  return (
    <div className="space-y-3">
      <InfoRow label="Pollination" value={tree.pollination_notes} />
      <InfoRow label="Hardiness Zone" value={tree.hardiness_zone} />
      <InfoRow label="Ideal Soil Type" value={tree.ideal_soil_type} />
      {tree.ideal_soil_ph_min != null && tree.ideal_soil_ph_max != null && (
        <InfoRow
          label="Soil pH Range"
          value={`${tree.ideal_soil_ph_min} – ${tree.ideal_soil_ph_max}`}
        />
      )}
    </div>
  );
}

function CareTab({ tree }: { tree: TreeSpecies }) {
  const hasContent = tree.fertilizer_needs || tree.maintenance_hours_per_year;
  if (!hasContent) return <EmptyNote message="No care data recorded for this species." />;
  return (
    <div className="space-y-3">
      <InfoRow label="Fertilizer Needs" value={tree.fertilizer_needs} />
      {tree.maintenance_hours_per_year != null && (
        <InfoRow
          label="Annual Maintenance"
          value={`${tree.maintenance_hours_per_year} hours / tree / year`}
        />
      )}
      {tree.harvest_hours_per_year != null && (
        <InfoRow
          label="Harvest Labour"
          value={`${tree.harvest_hours_per_year} hours / tree / year`}
        />
      )}
      {tree.water_consumption_liters_per_year != null && (
        <InfoRow
          label="Water Requirement"
          value={`${tree.water_consumption_liters_per_year.toLocaleString()} L / tree / year`}
        />
      )}
    </div>
  );
}

function PestsTab({ tree }: { tree: TreeSpecies }) {
  if (!tree.pest_disease_notes) {
    return <EmptyNote message="No pest or disease data recorded for this species." />;
  }
  return (
    <div className="space-y-3">
      <InfoRow label="Pest & Disease Notes" value={tree.pest_disease_notes} />
    </div>
  );
}

function NutritionTab({ tree }: { tree: TreeSpecies }) {
  const hasContent =
    tree.calories_per_100g != null || tree.key_nutrients || tree.health_benefits;
  if (!hasContent) return <EmptyNote message="No nutritional data recorded for this species." />;
  return (
    <div className="space-y-3">
      {tree.calories_per_100g != null && (
        <InfoRow label="Calories" value={`${tree.calories_per_100g} kcal / 100 g`} />
      )}
      <InfoRow label="Key Nutrients" value={tree.key_nutrients} />
      <InfoRow label="Health Benefits" value={tree.health_benefits} />
    </div>
  );
}

function LocalPresenceTab({
  tree,
  lat,
  lon,
}: {
  tree: TreeSpecies;
  lat?: number;
  lon?: number;
}) {
  const { count, isLoading } = useGbifOccurrence(tree.scientific_name, lat, lon);

  if (!lat || !lon) {
    return (
      <EmptyNote message="Select a location on the map to see local observation data." />
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Observations from the{' '}
        <a
          href="https://www.gbif.org"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Global Biodiversity Information Facility
        </a>{' '}
        within ~100 km of your selected location.
      </p>
      <GbifBadge count={count} isLoading={isLoading} />
      {count !== null && count > 0 && (
        <p className="text-xs text-muted-foreground">
          A higher count means this species is more commonly documented growing in your region,
          which increases confidence in the suitability score.
        </p>
      )}
      {count === 0 && (
        <p className="text-xs text-muted-foreground">
          No nearby GBIF records doesn't mean the species can't grow here — it may just be
          under-documented. Use the suitability score as your primary guide.
        </p>
      )}
    </div>
  );
}

// ── Main export ──────────────────────────────────────────────────────────────

export default function TreeDetailPanel({ tree, lat, lon }: TreeDetailPanelProps) {
  return (
    <div className="mt-3 pt-3 border-t">
      <Tabs defaultValue="pollination" className="w-full">
        <TabsList className="grid grid-cols-5 h-8 text-xs mb-3">
          <TabsTrigger value="pollination" className="text-xs">Pollination</TabsTrigger>
          <TabsTrigger value="care"        className="text-xs">Care</TabsTrigger>
          <TabsTrigger value="pests"       className="text-xs">Pests</TabsTrigger>
          <TabsTrigger value="nutrition"   className="text-xs">Nutrition</TabsTrigger>
          <TabsTrigger value="local"       className="text-xs">Local 🗺</TabsTrigger>
        </TabsList>

        <TabsContent value="pollination"><PollinationTab tree={tree} /></TabsContent>
        <TabsContent value="care">       <CareTab        tree={tree} /></TabsContent>
        <TabsContent value="pests">      <PestsTab       tree={tree} /></TabsContent>
        <TabsContent value="nutrition">  <NutritionTab   tree={tree} /></TabsContent>
        <TabsContent value="local">
          <LocalPresenceTab tree={tree} lat={lat} lon={lon} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
