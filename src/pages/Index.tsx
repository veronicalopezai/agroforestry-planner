import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MapView from '@/components/farm/MapView';
import EnvironmentPanel from '@/components/farm/EnvironmentPanel';
import TreeRecommendations from '@/components/farm/TreeRecommendations';
import AnalyticsDashboard from '@/components/farm/AnalyticsDashboard';
import FarmDesigner from '@/components/farm/FarmDesigner';
import GuildBuilder from '@/components/farm/GuildBuilder';
import SuccessionTimeline from '@/components/farm/SuccessionTimeline';
import SectorOverlay from '@/components/farm/SectorOverlay';
import { TreeSpecies, EnvironmentData, TreeRecommendation, PlantingArea, FarmAnalytics } from '@/types/farm';
import { SectorAnalysis } from '@/types/sector';
import { Sprout, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { calculateSunSectors } from '@/utils/solarAngles';
import { fetchWindData } from '@/services/windApi';
import { fetchAspectAzimuth } from '@/services/elevationApi';

const Index = () => {
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [parcel, setParcel] = useState<{ coordinates: [number, number][]; areaHectares: number } | null>(null);
  const [environmentData, setEnvironmentData] = useState<EnvironmentData | null>(null);
  const [sectorData, setSectorData] = useState<SectorAnalysis | null>(null);
  const [recommendations, setRecommendations] = useState<TreeRecommendation[]>([]);
  const [plantingAreas, setPlantingAreas] = useState<PlantingArea[]>([]);
  const [selectedTree, setSelectedTree] = useState<TreeSpecies | null>(null);

  const { data: treeSpecies } = useQuery({
    queryKey: ['tree-species'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tree_species')
        .select('*')
        .order('common_name');
      if (error) throw error;
      return data.map(tree => ({
        ...tree,
        yield_by_year: (tree.yield_by_year as any) || [],
      })) as TreeSpecies[];
    },
  });

  const handleLocationSelect = async (lat: number, lon: number) => {
    setLocation({ lat, lon });

    try {
      toast.loading('Fetching real-world data…');

      const { fetchWeatherData } = await import('@/utils/weatherApi');

      // Climate, wind, and aspect all run in parallel
      const [weatherResult, windResult, aspectResult] = await Promise.allSettled([
        fetchWeatherData(lat, lon),
        fetchWindData(lat, lon),
        fetchAspectAzimuth(lat, lon),
      ]);

      if (weatherResult.status === 'rejected') {
        throw weatherResult.reason;
      }

      setEnvironmentData(weatherResult.value);

      setSectorData({
        wind: windResult.status === 'fulfilled' ? windResult.value : null,
        sunSectors: calculateSunSectors(lat),
        aspectAzimuth: aspectResult.status === 'fulfilled' ? aspectResult.value : null,
      });

      toast.success('Location data loaded with real-world climate and soil data');
    } catch (error) {
      console.error('Error fetching location data:', error);
      toast.error('Failed to fetch weather data. Using estimated values.');

      const mockEnvironment: EnvironmentData = {
        averageTemperature: 15 + (Math.random() * 10),
        annualRainfallMm: 600 + Math.floor(Math.random() * 600),
        soilType: ['Loamy', 'Clay', 'Sandy loam', 'Well-drained loam'][Math.floor(Math.random() * 4)],
        soilPh: 6.0 + (Math.random() * 2),
        elevation: Math.floor(Math.random() * 500),
        slope: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
        sunlight: 'full sun',
        growingSeasonDays: 180 + Math.floor(Math.random() * 100),
        latitude: lat,
        longitude: lon,
      };
      setEnvironmentData(mockEnvironment);

      // Sun sectors are pure math — always available
      setSectorData({
        wind: null,
        sunSectors: calculateSunSectors(lat),
        aspectAzimuth: null,
      });
    }
  };

  const handleParcelDefined = (coordinates: [number, number][], areaHectares: number) => {
    setParcel({ coordinates, areaHectares });
    toast.success(`Parcel defined: ${areaHectares.toFixed(2)} hectares`);
  };

  const handleGetRecommendations = () => {
    if (!environmentData || !treeSpecies || treeSpecies.length === 0) {
      toast.error('Please select a location first');
      return;
    }

    const scored = treeSpecies.map(tree => {
      let score = 100;
      const reasons: string[] = [];

      if (tree.ideal_temperature_min && tree.ideal_temperature_max) {
        if (environmentData.averageTemperature < tree.ideal_temperature_min) {
          score -= 20; reasons.push('temperature too low');
        } else if (environmentData.averageTemperature > tree.ideal_temperature_max) {
          score -= 20; reasons.push('temperature too high');
        } else {
          reasons.push('good temperature match');
        }
      }

      if (tree.ideal_rainfall_min_mm && tree.ideal_rainfall_max_mm) {
        if (environmentData.annualRainfallMm < tree.ideal_rainfall_min_mm) {
          score -= 15; reasons.push('rainfall too low');
        } else if (environmentData.annualRainfallMm > tree.ideal_rainfall_max_mm) {
          score -= 15; reasons.push('rainfall too high');
        } else {
          reasons.push('rainfall suitable');
        }
      }

      if (tree.ideal_soil_ph_min && tree.ideal_soil_ph_max) {
        if (
          environmentData.soilPh < tree.ideal_soil_ph_min - 0.5 ||
          environmentData.soilPh > tree.ideal_soil_ph_max + 0.5
        ) {
          score -= 10; reasons.push('soil pH mismatch');
        } else {
          reasons.push('soil pH acceptable');
        }
      }

      if (tree.sunlight_requirement && tree.sunlight_requirement !== environmentData.sunlight) {
        score -= 5;
      }

      return {
        ...tree,
        suitabilityScore: Math.max(0, Math.min(100, score)),
        explanation: reasons.join(', '),
      } as TreeRecommendation;
    });

    const sorted = scored.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
    setRecommendations(sorted);
    toast.success(`Found ${sorted.length} suitable tree species`);
  };

  const handleSelectTree = (tree: TreeRecommendation) => {
    setSelectedTree(tree);
    toast.success(`Selected ${tree.common_name} — ready to add to farm design`);
  };

  const handleAddPlantingArea = (area: PlantingArea) => {
    setPlantingAreas([...plantingAreas, area]);
  };

  const handleRemovePlantingArea = (index: number) => {
    setPlantingAreas(plantingAreas.filter((_, i) => i !== index));
    toast.success('Planting area removed');
  };

  const analytics: FarmAnalytics | null =
    plantingAreas.length > 0 && treeSpecies && treeSpecies.length > 0
      ? (() => {
          const speciesMetrics = plantingAreas.map(area => {
            const tree = treeSpecies.find(t => t.id === area.treeSpeciesId);
            if (!tree) return null;
            const numTrees = area.numberOfTrees;
            return {
              treeSpecies: tree,
              numberOfTrees: numTrees,
              yearlyRevenueAfterMaturity:
                numTrees * (tree.average_yield_per_year || 0) * (tree.price_per_kg_fruit || 0),
              totalWaterConsumption: numTrees * (tree.water_consumption_liters_per_year || 0),
              totalMaintenanceHours: numTrees * (tree.maintenance_hours_per_year || 0),
              totalHarvestHours: numTrees * (tree.harvest_hours_per_year || 0),
              waterEfficiency: tree.water_consumption_liters_per_year
                ? (tree.average_yield_per_year || 0) / tree.water_consumption_liters_per_year
                : 0,
            };
          }).filter((m): m is NonNullable<typeof m> => m !== null);

          const totalInitialInvestment = plantingAreas.reduce((sum, area) => {
            const tree = treeSpecies.find(t => t.id === area.treeSpeciesId)!;
            return sum + area.numberOfTrees * (tree.cost_per_tree + tree.planting_cost_per_tree);
          }, 0);

          const projectedRevenueByYear = Array.from({ length: 10 }, (_, i) => {
            const year = i + 1;
            const revenue = plantingAreas.reduce((sum, area) => {
              const tree = treeSpecies.find(t => t.id === area.treeSpeciesId);
              if (!tree) return sum;
              const yieldData = tree.yield_by_year.find(y => y.year === year);
              return sum + area.numberOfTrees * (yieldData?.yieldKg ?? 0) * (tree.price_per_kg_fruit || 0);
            }, 0);
            return { year, revenue };
          });

          let cumulativeRevenue = 0;
          let breakEvenYear: number | null = null;
          for (const { year, revenue } of projectedRevenueByYear) {
            cumulativeRevenue += revenue;
            if (cumulativeRevenue >= totalInitialInvestment && !breakEvenYear) {
              breakEvenYear = year;
              break;
            }
          }

          return {
            totalInitialInvestment,
            projectedRevenueByYear,
            breakEvenYear,
            totalWaterConsumptionPerYear: speciesMetrics.reduce((s, m) => s + m.totalWaterConsumption, 0),
            totalMaintenanceHoursPerYear: speciesMetrics.reduce((s, m) => s + m.totalMaintenanceHours, 0),
            totalHarvestHoursPerYear: speciesMetrics.reduce((s, m) => s + m.totalHarvestHours, 0),
            speciesMetrics,
          };
        })()
      : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Sprout className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Permaculture Farm Planner</h1>
              <p className="text-sm text-muted-foreground">
                Design sustainable, data-driven food forests
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="map" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 max-w-5xl">
            <TabsTrigger value="map">1. Location</TabsTrigger>
            <TabsTrigger value="environment" disabled={!location}>2. Environment</TabsTrigger>
            <TabsTrigger value="trees" disabled={!environmentData}>3. Trees</TabsTrigger>
            <TabsTrigger value="guilds" disabled={recommendations.length === 0}>4. Guilds</TabsTrigger>
            <TabsTrigger value="succession" disabled={recommendations.length === 0}>5. Succession</TabsTrigger>
            <TabsTrigger value="design" disabled={!parcel}>6. Design</TabsTrigger>
            <TabsTrigger value="analytics" disabled={plantingAreas.length === 0}>7. Analytics</TabsTrigger>
          </TabsList>

          {/* 1. Location */}
          <TabsContent value="map" className="space-y-6">
            <div className="h-[600px] rounded-lg overflow-hidden shadow-medium border">
              <MapView
                onLocationSelect={handleLocationSelect}
                onParcelDefined={handleParcelDefined}
              />
            </div>
            {parcel && (
              <div className="p-4 bg-card rounded-lg border">
                <h3 className="font-semibold mb-2">Parcel Information</h3>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Area:</span>
                    <span className="font-medium">{parcel.areaHectares.toFixed(2)} hectares</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vertices:</span>
                    <span className="font-medium">{parcel.coordinates.length} points</span>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* 2. Environment */}
          <TabsContent value="environment" className="space-y-6">
            <EnvironmentPanel data={environmentData} />
            {environmentData && (
              <div className="flex justify-center">
                <Button onClick={handleGetRecommendations} size="lg" className="gap-2">
                  <Sparkles className="h-5 w-5" />
                  Get Tree Recommendations
                </Button>
              </div>
            )}
          </TabsContent>

          {/* 3. Trees */}
          <TabsContent value="trees" className="space-y-6">
            {recommendations.length > 0 ? (
              <TreeRecommendations
                recommendations={recommendations}
                onSelectTree={handleSelectTree}
                latitude={location?.lat}
                longitude={location?.lon}
              />
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  Click "Get Tree Recommendations" on the Environment tab to see suitable species.
                </p>
              </div>
            )}
          </TabsContent>

          {/* 4. Guilds */}
          <TabsContent value="guilds" className="space-y-6">
            <GuildBuilder
              recommendations={recommendations}
              treeSpecies={treeSpecies || []}
            />
          </TabsContent>

          {/* 5. Succession */}
          <TabsContent value="succession" className="space-y-6">
            <SuccessionTimeline
              recommendations={recommendations}
              plantingAreas={plantingAreas}
              treeSpecies={treeSpecies || []}
            />
          </TabsContent>

          {/* 6. Design */}
          <TabsContent value="design" className="space-y-6">
            {parcel ? (
              <div className="space-y-6">
                {/* Sector analysis panel */}
                {sectorData && <SectorOverlay sectorData={sectorData} />}

                <FarmDesigner
                  selectedTree={selectedTree}
                  parcelAreaHectares={parcel.areaHectares}
                  parcelCoordinates={parcel.coordinates}
                  plantingAreas={plantingAreas}
                  onAddPlantingArea={handleAddPlantingArea}
                  onRemovePlantingArea={handleRemovePlantingArea}
                  treeSpecies={treeSpecies || []}
                  recommendations={recommendations}
                  onSelectTree={handleSelectTree}
                />

                <div className="h-[600px] rounded-lg overflow-hidden shadow-medium border">
                  <MapView
                    onLocationSelect={() => {}}
                    onParcelDefined={() => {}}
                    selectedTree={selectedTree}
                    parcelCoordinates={parcel.coordinates}
                    onTreeAreaCreated={handleAddPlantingArea}
                    disableAutoCenter={true}
                    plantingAreas={plantingAreas}
                    treeSpecies={treeSpecies || []}
                  />
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Define a parcel on the Location map first.</p>
              </div>
            )}
          </TabsContent>

          {/* 7. Analytics */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsDashboard analytics={analytics} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
