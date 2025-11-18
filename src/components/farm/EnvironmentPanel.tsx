import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Cloud, Droplets, Mountain, Sun, Sprout } from 'lucide-react';
import { EnvironmentData } from '@/types/farm';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface EnvironmentPanelProps {
  data: EnvironmentData | null;
  loading?: boolean;
}

// Generate mock monthly data based on annual values
const generateMonthlyRainfall = (annualRainfall: number) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Simulate a pattern with higher rainfall in spring/fall
  const pattern = [0.08, 0.09, 0.12, 0.13, 0.11, 0.07, 0.05, 0.05, 0.08, 0.10, 0.09, 0.08];
  return months.map((month, i) => ({
    month,
    rainfall: Math.round(annualRainfall * pattern[i])
  }));
};

const generateMonthlySunlight = (latitude: number) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Northern hemisphere pattern
  const baseHours = latitude > 0 
    ? [8, 9, 11, 13, 14, 15, 14, 13, 11, 10, 8, 7]
    : [14, 13, 11, 10, 8, 7, 8, 9, 11, 13, 14, 15];
  
  return months.map((month, i) => ({
    month,
    hours: baseHours[i]
  }));
};

const generateMonthlyTemperature = (avgTemp: number, latitude: number) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Temperature variation pattern (Northern hemisphere)
  const variation = latitude > 0 
    ? [-8, -6, -2, 3, 8, 12, 14, 13, 9, 3, -3, -7]
    : [14, 13, 9, 3, -3, -7, -8, -6, -2, 3, 8, 12];
  
  return months.map((month, i) => ({
    month,
    temp: Math.round(avgTemp + variation[i])
  }));
};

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

  // Use real data if available, otherwise generate mock data
  const monthlyRainfall = data.monthlyData 
    ? data.monthlyData.months.map((month, i) => ({ month, rainfall: data.monthlyData!.rainfall[i] }))
    : generateMonthlyRainfall(data.annualRainfallMm);
  
  const monthlySunlight = data.monthlyData
    ? data.monthlyData.months.map((month, i) => ({ month, hours: data.monthlyData!.sunshineHours[i] }))
    : generateMonthlySunlight(data.latitude || 40);
  
  const monthlyTemperature = data.monthlyData
    ? data.monthlyData.months.map((month, i) => ({ month, temp: data.monthlyData!.temperature[i] }))
    : generateMonthlyTemperature(data.averageTemperature, data.latitude || 40);

  return (
    <div className="space-y-6">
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

      {/* Monthly Rainfall Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Droplets className="h-4 w-4 text-sky-blue" />
            Average Monthly Rainfall
          </CardTitle>
          <CardDescription>
            Distribution throughout the year (total: {data.annualRainfallMm}mm/year)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyRainfall}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month" 
                className="text-xs"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                className="text-xs"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                label={{ value: 'mm', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Bar dataKey="rainfall" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            *Estimated distribution based on typical seasonal patterns
          </p>
        </CardContent>
      </Card>

      {/* Monthly Sunlight Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sun className="h-4 w-4 text-amber-500" />
            Average Daily Sunlight Hours
          </CardTitle>
          <CardDescription>
            Daylight hours throughout the year at latitude {data.latitude?.toFixed(1) || 'N/A'}°
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlySunlight}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month"
                className="text-xs"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                className="text-xs"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                label={{ value: 'hours', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Line 
                type="monotone" 
                dataKey="hours" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))' }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            *Based on latitude and typical seasonal variation
          </p>
        </CardContent>
      </Card>

      {/* Monthly Temperature Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Cloud className="h-4 w-4 text-primary" />
            Average Monthly Temperature
          </CardTitle>
          <CardDescription>
            Temperature variation throughout the year (avg: {data.averageTemperature}°C)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyTemperature}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month"
                className="text-xs"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                className="text-xs"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                label={{ value: '°C', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Line 
                type="monotone" 
                dataKey="temp" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))' }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            *Estimated based on average temperature and seasonal patterns
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
