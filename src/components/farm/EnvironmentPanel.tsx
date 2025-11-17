import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Cloud, Droplets, Mountain, Sun, Sprout } from 'lucide-react';
import { EnvironmentData } from '@/types/farm';

interface EnvironmentPanelProps {
  data: EnvironmentData | null;
  loading?: boolean;
}

export default function EnvironmentPanel({ data, loading }: EnvironmentPanelProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Environment Summary</CardTitle>
          <CardDescription>Loading environmental data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-pulse text-muted-foreground">Analyzing location...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Environment Summary</CardTitle>
          <CardDescription>Select a location to view environmental data</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sprout className="h-5 w-5 text-primary" />
          Environment Summary
        </CardTitle>
        <CardDescription>Environmental conditions for your selected location</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Climate */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Cloud className="h-4 w-4 text-sky-blue" />
              Climate
            </div>
            <div className="space-y-2 pl-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Avg. Temperature</span>
                <Badge variant="secondary">{data.averageTemperature}°C</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Annual Rainfall</span>
                <Badge variant="secondary">{data.annualRainfallMm}mm</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Growing Season</span>
                <Badge variant="secondary">{data.growingSeasonDays} days</Badge>
              </div>
            </div>
          </div>

          {/* Soil */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Droplets className="h-4 w-4 text-earth-brown" />
              Soil
            </div>
            <div className="space-y-2 pl-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Soil Type</span>
                <Badge variant="secondary">{data.soilType}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">pH Level</span>
                <Badge variant="secondary">{data.soilPh}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Sunlight</span>
                <Badge variant="secondary" className="capitalize">{data.sunlight}</Badge>
              </div>
            </div>
          </div>

          {/* Topography */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Mountain className="h-4 w-4 text-primary" />
              Topography
            </div>
            <div className="space-y-2 pl-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Elevation</span>
                <Badge variant="secondary">{data.elevation}m</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Slope</span>
                <Badge variant="secondary" className="capitalize">{data.slope}</Badge>
              </div>
            </div>
          </div>

          {/* Sun */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sun className="h-4 w-4 text-crop-gold" />
              Light Exposure
            </div>
            <div className="space-y-2 pl-6">
              <p className="text-sm text-muted-foreground">
                This location receives <span className="font-semibold text-foreground">{data.sunlight}</span> conditions,
                ideal for trees requiring similar exposure levels.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
