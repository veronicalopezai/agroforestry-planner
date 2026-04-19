import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, ResponsiveContainer, Cell,
} from 'recharts';
import { PlantingArea, TreeSpecies } from '@/types/farm';
import { calculateCarbon } from '@/services/carbonData';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface CarbonCalculatorProps {
  plantingAreas: PlantingArea[];
  treeSpecies: TreeSpecies[];
}

const SPECIES_COLORS = [
  '#34d399', '#60a5fa', '#f97316', '#a78bfa',
  '#fb7185', '#22d3ee', '#facc15', '#4ade80',
];

export default function CarbonCalculator({ plantingAreas, treeSpecies }: CarbonCalculatorProps) {
  const result = useMemo(
    () => calculateCarbon(plantingAreas, treeSpecies),
    [plantingAreas, treeSpecies],
  );

  if (plantingAreas.length === 0) return null;

  const total20yr = result.cumulativeByYear[19]?.kgCO2 ?? 0;

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs font-medium text-emerald-700 mb-1">🌿 Annual at maturity</p>
            <p className="text-2xl font-bold text-emerald-900">
              {result.totalKgCO2PerYear.toLocaleString()}
            </p>
            <p className="text-xs text-emerald-700">kg CO₂ / year</p>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs font-medium text-blue-700 mb-1">📅 20-year total</p>
            <p className="text-2xl font-bold text-blue-900">
              {(total20yr / 1000).toFixed(1)}
            </p>
            <p className="text-xs text-blue-700">tonnes CO₂</p>
          </CardContent>
        </Card>

        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs font-medium text-amber-700 mb-1">🚗 Equivalent to</p>
            <p className="text-2xl font-bold text-amber-900">
              {result.equivalents.carKmPerYear.toLocaleString()}
            </p>
            <p className="text-xs text-amber-700">km of driving / year avoided</p>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs font-medium text-purple-700 mb-1">✈️ Over 20 years</p>
            <p className="text-2xl font-bold text-purple-900">
              {result.equivalents.returnFlights20yr.toLocaleString()}
            </p>
            <p className="text-xs text-purple-700">return flights offset</p>
          </CardContent>
        </Card>
      </div>

      {/* Cumulative area chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cumulative CO₂ Sequestration</CardTitle>
          <CardDescription>
            Ramp-up reflects trees building biomass toward maturity over time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={result.cumulativeByYear} margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
              <defs>
                <linearGradient id="carbonGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#34d399" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" tickFormatter={v => `Yr ${v}`} tick={{ fontSize: 11 }} />
              <YAxis
                tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(1)}t` : `${v}kg`}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                formatter={(v: number) =>
                  v >= 1000
                    ? [`${(v / 1000).toFixed(2)} tonnes CO₂`, 'Cumulative']
                    : [`${v} kg CO₂`, 'Cumulative']
                }
                labelFormatter={l => `Year ${l}`}
              />
              <Area
                type="monotone"
                dataKey="kgCO2"
                stroke="#34d399"
                strokeWidth={2}
                fill="url(#carbonGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Per-species breakdown */}
      {result.perSpecies.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Annual CO₂ by Species</CardTitle>
            <CardDescription>At full maturity.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={Math.max(160, result.perSpecies.length * 36)}>
              <BarChart
                layout="vertical"
                data={result.perSpecies}
                margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
                barSize={18}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickFormatter={v => `${v} kg`} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v: number) => [`${v} kg CO₂/yr`, 'Sequestration']}
                />
                <Bar dataKey="kgCO2PerYear" radius={[0, 3, 3, 0]}>
                  {result.perSpecies.map((_, i) => (
                    <Cell key={i} fill={SPECIES_COLORS[i % SPECIES_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
