import { Card } from '@/components/ui/card';
import { Info } from 'lucide-react';

export default function AnalyticsExplanation() {
  return (
    <Card className="p-6 bg-muted/50">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
        <div className="space-y-4 text-sm">
          <div>
            <h3 className="font-semibold mb-2">How Analytics Are Calculated</h3>
            <p className="text-muted-foreground">
              All metrics are based on data from the tree_species database and your farm design inputs.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="font-medium">Initial Investment</h4>
              <p className="text-muted-foreground">
                = Number of Trees × (Cost per Tree + Planting Cost per Tree)
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Source: tree_species.cost_per_tree + tree_species.planting_cost_per_tree
              </p>
            </div>

            <div>
              <h4 className="font-medium">Break-Even Year</h4>
              <p className="text-muted-foreground">
                First year when cumulative revenue ≥ initial investment
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Calculated from projected revenue using tree_species.yield_by_year data
              </p>
            </div>

            <div>
              <h4 className="font-medium">Annual Water Consumption</h4>
              <p className="text-muted-foreground">
                = Number of Trees × Water Consumption per Tree per Year
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Source: tree_species.water_consumption_liters_per_year
              </p>
            </div>

            <div>
              <h4 className="font-medium">Labor Hours</h4>
              <p className="text-muted-foreground">
                = Number of Trees × (Maintenance Hours + Harvest Hours) per Tree per Year
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Source: tree_species.maintenance_hours_per_year + tree_species.harvest_hours_per_year
              </p>
            </div>

            <div>
              <h4 className="font-medium">Revenue Projections</h4>
              <p className="text-muted-foreground">
                = Number of Trees × Yield (kg) × Price per kg
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Yield varies by year (tree_species.yield_by_year), Price from tree_species.price_per_kg_fruit
              </p>
            </div>

            <div>
              <h4 className="font-medium">Water Efficiency</h4>
              <p className="text-muted-foreground">
                = Average Yield per Year ÷ Water Consumption per Year
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Measures kg of fruit produced per liter of water consumed
              </p>
            </div>
          </div>

          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground italic">
              Note: These calculations use baseline data from agricultural research and may vary based on actual growing conditions, 
              management practices, and local market prices. Use these projections as planning estimates rather than guaranteed outcomes.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
