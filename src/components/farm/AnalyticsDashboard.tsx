import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FarmAnalytics, PlantingArea, TreeSpecies, SolarArea } from '@/types/farm';
import { DollarSign, Droplets, Clock, TrendingUp, Printer, Sun } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import AnalyticsExplanation from './AnalyticsExplanation';
import CarbonCalculator from './CarbonCalculator';

// Solar constants
const PANEL_EFFICIENCY_W_PER_M2 = 180; // W/m² (typical bifacial panel)
const PEAK_SUN_HOURS_PER_DAY = 4.5;    // average for mid-latitudes
const COST_PER_KWP_EUR = 1200;         // installation cost €/kWp
const RESALE_PRICE_EUR_PER_KWH = 0.10; // feed-in tariff €/kWh

function calcSolar(areas: SolarArea[]) {
  const totalM2 = areas.reduce((s, a) => s + a.areaM2, 0);
  const peakKw = (totalM2 * PANEL_EFFICIENCY_W_PER_M2) / 1000;
  const annualKwh = peakKw * PEAK_SUN_HOURS_PER_DAY * 365;
  const installCost = peakKw * COST_PER_KWP_EUR;
  const annualRevenue = annualKwh * RESALE_PRICE_EUR_PER_KWH;
  const paybackYears = installCost > 0 ? installCost / annualRevenue : null;
  return { totalM2, peakKw, annualKwh, installCost, annualRevenue, paybackYears };
}

interface AnalyticsDashboardProps {
  analytics: FarmAnalytics | null;
  plantingAreas: PlantingArea[];
  solarAreas?: SolarArea[];
  treeSpecies: TreeSpecies[];
  onExportPdf: () => void;
}

export default function AnalyticsDashboard({
  analytics,
  plantingAreas,
  solarAreas = [],
  treeSpecies,
  onExportPdf,
}: AnalyticsDashboardProps) {
  if (!analytics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Farm Analytics</CardTitle>
          <CardDescription>Design your farm layout to see analytics</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header row with export button */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Farm Analytics</h2>
        <Button variant="outline" size="sm" className="gap-2" onClick={onExportPdf}>
          <Printer className="h-4 w-4" />
          Export PDF
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Initial Investment</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${analytics.totalInitialInvestment.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Trees & planting costs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Break-Even Year</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.breakEvenYear ? `Year ${analytics.breakEvenYear}` : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">When revenue exceeds costs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Water / Year</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(analytics.totalWaterConsumptionPerYear / 1000).toFixed(1)}k L
            </div>
            <p className="text-xs text-muted-foreground">Total annual water needs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Labour / Year</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(analytics.totalMaintenanceHoursPerYear + analytics.totalHarvestHoursPerYear)}h
            </div>
            <p className="text-xs text-muted-foreground">Maintenance + harvest hours</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue projection */}
      <Card>
        <CardHeader>
          <CardTitle>10-Year Revenue Projection</CardTitle>
          <CardDescription>Expected yearly revenue from fruit/nut production</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.projectedRevenueByYear}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" label={{ value: 'Year', position: 'insideBottom', offset: -5 }} />
              <YAxis label={{ value: 'Revenue ($)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={v => `$${Number(v).toLocaleString()}`} />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Revenue"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Species comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Species Comparison</CardTitle>
          <CardDescription>Detailed metrics for each tree species in your design</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-2">Tree</th>
                  <th className="text-right py-3 px-2">Count</th>
                  <th className="text-right py-3 px-2">Revenue/yr</th>
                  <th className="text-right py-3 px-2">Water/yr</th>
                  <th className="text-right py-3 px-2">Maint. hrs</th>
                  <th className="text-right py-3 px-2">Water Eff.</th>
                </tr>
              </thead>
              <tbody>
                {analytics.speciesMetrics.map((metric, idx) => (
                  <tr key={idx} className="border-b last:border-0">
                    <td className="py-3 px-2">
                      <div className="font-medium">{metric.treeSpecies.common_name}</div>
                      <div className="text-xs text-muted-foreground italic">
                        {metric.treeSpecies.scientific_name}
                      </div>
                    </td>
                    <td className="text-right py-3 px-2">{metric.numberOfTrees}</td>
                    <td className="text-right py-3 px-2">
                      ${Math.round(metric.yearlyRevenueAfterMaturity).toLocaleString()}
                    </td>
                    <td className="text-right py-3 px-2">
                      {(metric.totalWaterConsumption / 1000).toFixed(1)}k L
                    </td>
                    <td className="text-right py-3 px-2">
                      {Math.round(metric.totalMaintenanceHours + metric.totalHarvestHours)}h
                    </td>
                    <td className="text-right py-3 px-2">
                      <Badge variant="secondary">{metric.waterEfficiency.toFixed(3)} kg/L</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Water vs revenue chart */}
      <Card>
        <CardHeader>
          <CardTitle>Water & Revenue by Species</CardTitle>
          <CardDescription>Comparison of water consumption vs revenue generation</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.speciesMetrics.map(m => ({
              name: m.treeSpecies.common_name,
              waterL: m.totalWaterConsumption,
              revenueUSD: m.yearlyRevenueAfterMaturity,
            }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left"  label={{ value: 'Water (L)', angle: -90, position: 'insideLeft' }} />
              <YAxis yAxisId="right" orientation="right" label={{ value: 'Revenue ($)', angle: 90, position: 'insideRight' }} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left"  dataKey="waterL"      fill="#7dd3fc" name="Water (L)" />
              <Bar yAxisId="right" dataKey="revenueUSD"  fill="hsl(var(--primary))" name="Revenue ($)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Carbon sequestration */}
      <Card>
        <CardHeader>
          <CardTitle>Carbon Sequestration</CardTitle>
          <CardDescription>
            Estimated CO₂ absorbed based on species, tree count, and biomass growth rates.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CarbonCalculator plantingAreas={plantingAreas} treeSpecies={treeSpecies} />
        </CardContent>
      </Card>

      {/* Solar panel analytics */}
      {solarAreas.length > 0 && (() => {
        const s = calcSolar(solarAreas);
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-5 w-5 text-yellow-500" />
                Solar Panel Analytics
              </CardTitle>
              <CardDescription>
                {solarAreas.length} area{solarAreas.length > 1 ? 's' : ''} · {Math.round(s.totalM2)} m² total
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border p-3 space-y-1">
                  <p className="text-xs text-muted-foreground">Peak capacity</p>
                  <p className="text-2xl font-bold">{s.peakKw.toFixed(1)} kWp</p>
                </div>
                <div className="rounded-lg border p-3 space-y-1">
                  <p className="text-xs text-muted-foreground">Annual production</p>
                  <p className="text-2xl font-bold">{Math.round(s.annualKwh).toLocaleString()} kWh</p>
                </div>
                <div className="rounded-lg border p-3 space-y-1">
                  <p className="text-xs text-muted-foreground">Installation cost</p>
                  <p className="text-2xl font-bold">€{Math.round(s.installCost).toLocaleString()}</p>
                </div>
                <div className="rounded-lg border p-3 space-y-1">
                  <p className="text-xs text-muted-foreground">Annual revenue (feed-in)</p>
                  <p className="text-2xl font-bold">€{Math.round(s.annualRevenue).toLocaleString()}</p>
                  {s.paybackYears && (
                    <p className="text-xs text-muted-foreground">Payback: ~{s.paybackYears.toFixed(0)} years</p>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Estimates: 180 W/m², 4.5 peak sun hours/day, €{COST_PER_KWP_EUR}/kWp install, €{RESALE_PRICE_EUR_PER_KWH}/kWh feed-in tariff.
              </p>
            </CardContent>
          </Card>
        );
      })()}

      <AnalyticsExplanation />
    </div>
  );
}
