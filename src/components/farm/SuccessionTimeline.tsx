import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { TreeRecommendation, TreeSpecies, PlantingArea } from '@/types/farm';
import { SuccessionPhase } from '@/types/succession';
import { classifySuccession } from '@/utils/successionClassifier';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface SuccessionTimelineProps {
  recommendations: TreeRecommendation[];
  plantingAreas: PlantingArea[];
  treeSpecies: TreeSpecies[];
}

const PHASE_COLORS: Record<SuccessionPhase, string> = {
  pioneer:       '#fbbf24',   // amber
  establishment: '#34d399',   // emerald
  mature:        '#60a5fa',   // blue
  climax:        '#a78bfa',   // purple
};

const PHASE_LABELS: Record<SuccessionPhase, string> = {
  pioneer:       'Pioneer (0–2 yr)',
  establishment: 'Establishment (3–5 yr)',
  mature:        'Mature (6–10 yr)',
  climax:        'Climax (11+ yr)',
};

const PHASE_ORDER: SuccessionPhase[] = ['pioneer', 'establishment', 'mature', 'climax'];
const TIMELINE_YEARS = 22;

interface ChartRow {
  name: string;
  blank: number;
  active: number;
  phase: SuccessionPhase;
  peakYear: number;
  role: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const row: ChartRow = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-card border rounded-lg shadow-lg p-3 text-sm max-w-[220px]">
      <p className="font-semibold mb-1">{row.name}</p>
      <p className="text-muted-foreground text-xs mb-1">{row.role}</p>
      <div className="flex items-center gap-1.5">
        <span
          className="inline-block w-3 h-3 rounded-full"
          style={{ background: PHASE_COLORS[row.phase] }}
        />
        <span className="capitalize">{row.phase}</span>
      </div>
      <p className="text-xs text-muted-foreground mt-1">
        Plant: Year {row.blank + 1} · First harvest: Year {row.peakYear}
      </p>
    </div>
  );
}

export default function SuccessionTimeline({
  recommendations,
  plantingAreas,
  treeSpecies,
}: SuccessionTimelineProps) {
  const entries = useMemo(() => {
    // Prefer placed species; fall back to top recommendations
    let source: TreeSpecies[] = [];
    if (plantingAreas.length > 0) {
      const placed = plantingAreas
        .map(a => treeSpecies.find(t => t.id === a.treeSpeciesId))
        .filter((t): t is TreeSpecies => !!t);
      // Deduplicate
      const seen = new Set<string>();
      source = placed.filter(t => { if (seen.has(t.id)) return false; seen.add(t.id); return true; });
    }
    if (source.length === 0) {
      source = recommendations.slice(0, 18) as TreeSpecies[];
    }
    return classifySuccession(source).sort(
      (a, b) => PHASE_ORDER.indexOf(a.phase) - PHASE_ORDER.indexOf(b.phase)
    );
  }, [recommendations, plantingAreas, treeSpecies]);

  const chartData: ChartRow[] = entries.map(e => ({
    name: e.species.common_name,
    blank:  e.plantYear - 1,         // transparent offset bar
    active: e.durationYears,          // visible colored bar
    phase:  e.phase,
    peakYear: e.peakYear,
    role:   e.role,
  }));

  // Count species per phase for the summary cards
  const phaseCounts = PHASE_ORDER.reduce<Record<SuccessionPhase, number>>(
    (acc, p) => ({ ...acc, [p]: entries.filter(e => e.phase === p).length }),
    { pioneer: 0, establishment: 0, mature: 0, climax: 0 }
  );

  // Build planting schedule (years 1, 2, 3)
  const scheduleRows = [1, 2, 3].map(year => ({
    year,
    species: entries
      .filter(e => e.plantYear === year)
      .map(e => e.species.common_name),
  }));

  return (
    <div className="space-y-6">
      {/* Phase legend + summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {PHASE_ORDER.map(phase => (
          <Card key={phase} className="text-center">
            <CardContent className="pt-4 pb-3">
              <div
                className="h-2 rounded-full mb-2 mx-auto w-16"
                style={{ background: PHASE_COLORS[phase] }}
              />
              <p className="text-2xl font-bold">{phaseCounts[phase]}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{PHASE_LABELS[phase]}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Gantt chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">20-Year Succession Timeline</CardTitle>
          <p className="text-sm text-muted-foreground">
            Bars show active production window. The dashed line marks year 10.
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={Math.max(300, entries.length * 28)}>
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
              barSize={14}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, TIMELINE_YEARS]}
                ticks={[0, 2, 5, 10, 15, 20]}
                tickFormatter={v => `Yr ${v}`}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 11 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine x={10} stroke="#94a3b8" strokeDasharray="4 2" />

              {/* Transparent offset bar */}
              <Bar dataKey="blank" stackId="g" fill="transparent" isAnimationActive={false} />

              {/* Colored active-period bar */}
              <Bar dataKey="active" stackId="g" radius={[0, 3, 3, 0]} isAnimationActive={false}>
                {chartData.map((row, i) => (
                  <Cell key={i} fill={PHASE_COLORS[row.phase]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Planting schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recommended Planting Schedule</CardTitle>
          <p className="text-sm text-muted-foreground">
            Plant pioneers first to build soil structure and shelter for later species.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {scheduleRows.map(({ year, species }) => (
              <div key={year} className="flex gap-3 items-start">
                <div className="min-w-[64px]">
                  <Badge variant="outline" className="text-xs">Year {year}</Badge>
                </div>
                {species.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {species.map(name => {
                      const entry = entries.find(e => e.species.common_name === name);
                      return (
                        <Badge
                          key={name}
                          style={{ background: PHASE_COLORS[entry?.phase ?? 'establishment'] + '33',
                                   color: '#1f2937', border: `1px solid ${PHASE_COLORS[entry?.phase ?? 'establishment']}` }}
                          className="text-xs"
                        >
                          {name}
                        </Badge>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No species scheduled for this year.</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Per-species detail table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Species Detail</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-xs">
                  <th className="text-left pb-2 font-medium">Species</th>
                  <th className="text-left pb-2 font-medium">Phase</th>
                  <th className="text-center pb-2 font-medium">Plant yr</th>
                  <th className="text-center pb-2 font-medium">1st harvest</th>
                  <th className="text-left pb-2 font-medium">Role</th>
                </tr>
              </thead>
              <tbody>
                {entries.map(e => (
                  <tr key={e.species.id} className="border-b last:border-0">
                    <td className="py-2 font-medium">{e.species.common_name}</td>
                    <td className="py-2">
                      <span
                        className="inline-block px-2 py-0.5 rounded-full text-xs font-medium text-white"
                        style={{ background: PHASE_COLORS[e.phase] }}
                      >
                        {e.phase}
                      </span>
                    </td>
                    <td className="py-2 text-center">{e.plantYear}</td>
                    <td className="py-2 text-center">{e.peakYear}</td>
                    <td className="py-2 text-xs text-muted-foreground max-w-[200px]">{e.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
