import { EnvironmentData, TreeRecommendation, PlantingArea, TreeSpecies, FarmAnalytics } from '@/types/farm';
import { SectorAnalysis } from '@/types/sector';
import { calculateCarbon } from '@/services/carbonData';

interface FarmPlanPrintProps {
  location: { lat: number; lon: number } | null;
  parcel: { coordinates: [number, number][]; areaHectares: number } | null;
  environmentData: EnvironmentData | null;
  sectorData: SectorAnalysis | null;
  recommendations: TreeRecommendation[];
  plantingAreas: PlantingArea[];
  treeSpecies: TreeSpecies[];
  analytics: FarmAnalytics | null;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: '24px', pageBreakInside: 'avoid' }}>
      <h2 style={{
        fontSize: '14px', fontWeight: '700', textTransform: 'uppercase',
        letterSpacing: '0.05em', borderBottom: '2px solid #166534',
        paddingBottom: '4px', marginBottom: '12px', color: '#166534',
      }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '12px' }}>
      <span style={{ color: '#6b7280' }}>{label}</span>
      <span style={{ fontWeight: '500' }}>{value}</span>
    </div>
  );
}

export default function FarmPlanPrint({
  location, parcel, environmentData, sectorData,
  recommendations, plantingAreas, treeSpecies, analytics,
}: FarmPlanPrintProps) {
  const carbon = plantingAreas.length > 0
    ? calculateCarbon(plantingAreas, treeSpecies)
    : null;

  const placedSpecies = plantingAreas
    .map(a => treeSpecies.find(t => t.id === a.treeSpeciesId))
    .filter((t): t is TreeSpecies => !!t);

  const topRecommendations = recommendations.slice(0, 10);

  return (
    <div id="farm-plan-print" style={{ fontFamily: 'Georgia, serif', color: '#111827', padding: '32px', maxWidth: '760px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px', borderBottom: '3px solid #166534', paddingBottom: '16px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#166534', margin: 0 }}>
          Permaculture Farm Plan
        </h1>
        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
          Generated {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          {location && ` · Lat ${location.lat.toFixed(4)}, Lon ${location.lon.toFixed(4)}`}
        </p>
      </div>

      {/* Site */}
      {(parcel || environmentData) && (
        <Section title="Site Overview">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {parcel && <Row label="Parcel area" value={`${parcel.areaHectares.toFixed(2)} ha`} />}
            {environmentData && <>
              <Row label="Avg temperature"    value={`${environmentData.averageTemperature}°C`} />
              <Row label="Annual rainfall"    value={`${environmentData.annualRainfallMm} mm`} />
              <Row label="Soil type"          value={environmentData.soilType} />
              <Row label="Soil pH"            value={environmentData.soilPh} />
              <Row label="Elevation"          value={`${environmentData.elevation} m`} />
              <Row label="Slope"              value={environmentData.slope} />
              <Row label="Sunlight"           value={environmentData.sunlight} />
              <Row label="Growing season"     value={`${environmentData.growingSeasonDays} days`} />
            </>}
          </div>
        </Section>
      )}

      {/* Sector analysis */}
      {sectorData && (
        <Section title="Sector Analysis">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {sectorData.wind && <>
              <Row label="Prevailing wind" value={`From ${sectorData.wind.cardinal} (${Math.round(sectorData.wind.directionDeg)}°)`} />
              <Row label="Wind speed"      value={`${sectorData.wind.speedMs} m/s`} />
            </>}
            {sectorData.sunSectors.map(s => (
              <Row key={s.season}
                label={`${s.season.charAt(0).toUpperCase() + s.season.slice(1)} daylight`}
                value={`${s.daylightHours} hrs · noon at ${s.noonElevation}°`}
              />
            ))}
            {sectorData.aspectAzimuth !== null && (
              <Row label="Slope aspect" value={`${Math.round(sectorData.aspectAzimuth)}° (downhill direction)`} />
            )}
          </div>
        </Section>
      )}

      {/* Planting plan */}
      {plantingAreas.length > 0 && (
        <Section title="Planting Plan">
          <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f0fdf4' }}>
                {['Species', 'Area (ha)', 'Trees', 'Spacing', 'First Harvest'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #d1fae5', fontWeight: '600' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {plantingAreas.map((area, i) => {
                const tree = treeSpecies.find(t => t.id === area.treeSpeciesId);
                return (
                  <tr key={area.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid #e5e7eb' }}>{tree?.common_name ?? '—'}</td>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid #e5e7eb' }}>{area.areaHectares.toFixed(2)}</td>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid #e5e7eb' }}>{area.numberOfTrees}</td>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid #e5e7eb' }}>{area.treesPerHectare}/ha</td>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid #e5e7eb' }}>
                      {tree?.time_to_first_harvest_years ? `Year ${tree.time_to_first_harvest_years}` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Section>
      )}

      {/* Economics */}
      {analytics && (
        <Section title="Economic Projections">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <Row label="Initial investment"  value={`$${analytics.totalInitialInvestment.toLocaleString()}`} />
            <Row label="Break-even year"     value={analytics.breakEvenYear ? `Year ${analytics.breakEvenYear}` : 'Beyond 10 years'} />
            <Row label="Water / year"        value={`${(analytics.totalWaterConsumptionPerYear / 1000).toFixed(1)}k L`} />
            <Row label="Labour / year"       value={`${Math.round(analytics.totalMaintenanceHoursPerYear + analytics.totalHarvestHoursPerYear)} hrs`} />
          </div>
          <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f0fdf4' }}>
                {['Year', 'Revenue ($)', 'Year', 'Revenue ($)'].map((h, i) => (
                  <th key={i} style={{ textAlign: 'left', padding: '4px 6px', borderBottom: '1px solid #d1fae5', fontWeight: '600' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }, (_, i) => {
                const a = analytics.projectedRevenueByYear[i];
                const b = analytics.projectedRevenueByYear[i + 5];
                return (
                  <tr key={i}>
                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb' }}>{a?.year}</td>
                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb' }}>${Math.round(a?.revenue ?? 0).toLocaleString()}</td>
                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb' }}>{b?.year}</td>
                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb' }}>${Math.round(b?.revenue ?? 0).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Section>
      )}

      {/* Carbon */}
      {carbon && (
        <Section title="Carbon Sequestration">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <Row label="Annual CO₂ at maturity" value={`${carbon.totalKgCO2PerYear.toLocaleString()} kg`} />
            <Row label="20-year total"           value={`${((carbon.cumulativeByYear[19]?.kgCO2 ?? 0) / 1000).toFixed(1)} tonnes`} />
            <Row label="Equiv. driving avoided"  value={`${carbon.equivalents.carKmPerYear.toLocaleString()} km/yr`} />
            <Row label="Equiv. return flights"   value={`${carbon.equivalents.returnFlights20yr} over 20 years`} />
          </div>
        </Section>
      )}

      {/* Top recommended species */}
      {topRecommendations.length > 0 && (
        <Section title="Top Recommended Species">
          <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f0fdf4' }}>
                {['Species', 'Scientific Name', 'Match', 'Category'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '4px 6px', borderBottom: '1px solid #d1fae5', fontWeight: '600' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topRecommendations.map((t, i) => (
                <tr key={t.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                  <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb', fontWeight: '500' }}>{t.common_name}</td>
                  <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb', fontStyle: 'italic', color: '#6b7280' }}>{t.scientific_name}</td>
                  <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb' }}>{t.suitabilityScore}%</td>
                  <td style={{ padding: '4px 6px', borderBottom: '1px solid #e5e7eb', textTransform: 'capitalize' }}>{t.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}

      {/* Footer */}
      <div style={{ marginTop: '32px', paddingTop: '12px', borderTop: '1px solid #d1fae5', fontSize: '10px', color: '#9ca3af', textAlign: 'center' }}>
        Generated by Permaculture Farm Planner · permacultureplanner.app
      </div>
    </div>
  );
}
