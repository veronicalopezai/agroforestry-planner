import { SectorAnalysis, SunSector } from '@/types/sector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface SectorOverlayProps {
  sectorData: SectorAnalysis;
}

// Convert azimuth (degrees from North, clockwise) to SVG x,y on a circle
function azToXY(azimuth: number, radius: number, cx: number, cy: number) {
  const rad = ((azimuth - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

// SVG arc path from startAz to endAz (clockwise) at a given radius
function arcPath(startAz: number, endAz: number, radius: number, cx: number, cy: number): string {
  const s = azToXY(startAz, radius, cx, cy);
  const e = azToXY(endAz, radius, cx, cy);

  // Determine large-arc-flag: sun sweeps >180° only in polar summers
  let diff = endAz - startAz;
  if (diff < 0) diff += 360;
  const largeArc = diff > 180 ? 1 : 0;

  return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x} ${e.y}`;
}

// Filled wedge from center to arc (for wind sector)
function wedgePath(centerAz: number, spreadDeg: number, radius: number, cx: number, cy: number): string {
  const start = centerAz - spreadDeg;
  const end   = centerAz + spreadDeg;
  const s = azToXY(start, radius, cx, cy);
  const e = azToXY(end,   radius, cx, cy);
  const largeArc = spreadDeg * 2 > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x} ${e.y} Z`;
}

function compassLabel(azimuth: number): string {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(azimuth / 45) % 8];
}

function SectorDiagram({ sectorData }: { sectorData: SectorAnalysis }) {
  const cx = 110; const cy = 110; const R = 90;

  const summer = sectorData.sunSectors.find(s => s.season === 'summer');
  const winter = sectorData.sunSectors.find(s => s.season === 'winter');

  // Cardinal direction label positions
  const cardinals = [
    { label: 'N', az: 0 },
    { label: 'E', az: 90 },
    { label: 'S', az: 180 },
    { label: 'W', az: 270 },
  ];

  return (
    <svg viewBox="0 0 220 220" className="w-full max-w-[260px] mx-auto">
      {/* Background */}
      <circle cx={cx} cy={cy} r={R} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />

      {/* Tick marks every 45° */}
      {[0,45,90,135,180,225,270,315].map(az => {
        const inner = azToXY(az, R - 6, cx, cy);
        const outer = azToXY(az, R, cx, cy);
        return (
          <line
            key={az}
            x1={inner.x} y1={inner.y}
            x2={outer.x} y2={outer.y}
            stroke="#94a3b8" strokeWidth="1"
          />
        );
      })}

      {/* Wind sector — shaded wedge showing direction wind comes FROM */}
      {sectorData.wind && (
        <path
          d={wedgePath(sectorData.wind.directionDeg, 30, R - 4, cx, cy)}
          fill="#93c5fd"
          fillOpacity="0.45"
          stroke="#3b82f6"
          strokeWidth="1.5"
        />
      )}

      {/* Summer sun arc — orange */}
      {summer && (
        <path
          d={arcPath(summer.sunriseAzimuth, summer.sunsetAzimuth, R - 10, cx, cy)}
          fill="none"
          stroke="#f97316"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* Winter sun arc — blue */}
      {winter && (
        <path
          d={arcPath(winter.sunriseAzimuth, winter.sunsetAzimuth, R - 18, cx, cy)}
          fill="none"
          stroke="#60a5fa"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* Water flow / slope aspect arrow */}
      {sectorData.aspectAzimuth !== null && (() => {
        const tip = azToXY(sectorData.aspectAzimuth, R - 28, cx, cy);
        const base1 = azToXY(sectorData.aspectAzimuth - 90, 8, cx, cy);
        const base2 = azToXY(sectorData.aspectAzimuth + 90, 8, cx, cy);
        return (
          <g>
            <line
              x1={cx} y1={cy}
              x2={tip.x} y2={tip.y}
              stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4 2"
            />
            <polygon
              points={`${tip.x},${tip.y} ${base1.x},${base1.y} ${base2.x},${base2.y}`}
              fill="#0ea5e9"
            />
          </g>
        );
      })()}

      {/* Cardinal labels */}
      {cardinals.map(({ label, az }) => {
        const pos = azToXY(az, R + 12, cx, cy);
        return (
          <text
            key={label}
            x={pos.x} y={pos.y}
            textAnchor="middle" dominantBaseline="middle"
            fontSize="11" fontWeight="600" fill="#374151"
          >
            {label}
          </text>
        );
      })}

      {/* Center crosshair */}
      <circle cx={cx} cy={cy} r="3" fill="#374151" />
      <line x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} stroke="#374151" strokeWidth="1" />
      <line x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} stroke="#374151" strokeWidth="1" />

      {/* Legend dots — bottom */}
      <circle cx="20" cy="204" r="4" fill="#93c5fd" />
      <text x="28" y="208" fontSize="9" fill="#64748b">Wind from</text>
      <circle cx="84" cy="204" r="4" fill="#f97316" />
      <text x="92" y="208" fontSize="9" fill="#64748b">Summer sun</text>
      <circle cx="152" cy="204" r="4" fill="#60a5fa" />
      <text x="160" y="208" fontSize="9" fill="#64748b">Winter sun</text>
    </svg>
  );
}

function WindCard({ wind }: { wind: SectorAnalysis['wind'] }) {
  if (!wind) {
    return (
      <div className="rounded-lg border p-3 bg-slate-50">
        <p className="text-xs font-medium text-muted-foreground">Wind</p>
        <p className="text-sm text-muted-foreground mt-1">Data unavailable</p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border p-3 bg-blue-50">
      <p className="text-xs font-medium text-blue-700 mb-1">💨 Prevailing Wind</p>
      <p className="text-lg font-bold text-blue-900">
        From {wind.cardinal} <span className="text-sm font-normal">({Math.round(wind.directionDeg)}°)</span>
      </p>
      <p className="text-xs text-blue-700">{wind.speedMs} m/s annual average</p>
      <p className="text-xs text-muted-foreground mt-1">
        Plant windbreak on the {wind.cardinal} side of your parcel.
      </p>
    </div>
  );
}

function SunCard({ sector }: { sector: SunSector }) {
  const isWinter = sector.season === 'winter';
  const colors = isWinter
    ? { bg: 'bg-blue-50', label: 'text-blue-700', bold: 'text-blue-900' }
    : { bg: 'bg-orange-50', label: 'text-orange-700', bold: 'text-orange-900' };

  const icon = sector.season === 'summer' ? '☀️' : sector.season === 'winter' ? '❄️' : '🌤';
  const title = sector.season.charAt(0).toUpperCase() + sector.season.slice(1);

  return (
    <div className={`rounded-lg border p-3 ${colors.bg}`}>
      <p className={`text-xs font-medium ${colors.label} mb-1`}>{icon} {title} Solstice</p>
      <p className={`text-lg font-bold ${colors.bold}`}>{sector.daylightHours} hrs daylight</p>
      <p className={`text-xs ${colors.label}`}>
        Noon sun at {sector.noonElevation}° elevation
      </p>
      <p className="text-xs text-muted-foreground mt-1">
        Sun rises {compassLabel(sector.sunriseAzimuth)} ({sector.sunriseAzimuth}°) →
        sets {compassLabel(sector.sunsetAzimuth)} ({sector.sunsetAzimuth}°)
      </p>
    </div>
  );
}

function AspectCard({ aspectAzimuth }: { aspectAzimuth: number | null }) {
  if (aspectAzimuth === null) return null;
  const facing = compassLabel(aspectAzimuth);
  const isSunny = ['S', 'SE', 'SW'].includes(facing);
  return (
    <div className={`rounded-lg border p-3 ${isSunny ? 'bg-amber-50' : 'bg-slate-50'}`}>
      <p className={`text-xs font-medium mb-1 ${isSunny ? 'text-amber-700' : 'text-slate-600'}`}>
        💧 Slope Aspect / Water Flow
      </p>
      <p className={`text-lg font-bold ${isSunny ? 'text-amber-900' : 'text-slate-800'}`}>
        Faces {facing} ({Math.round(aspectAzimuth)}°)
      </p>
      <p className="text-xs text-muted-foreground mt-1">
        {isSunny
          ? 'South-facing slope — maximum solar exposure. Ideal for sun-loving species.'
          : 'Consider shade-tolerant species on cooler north-facing areas.'}
      </p>
      <p className="text-xs text-muted-foreground">
        Water drains toward the {facing} — position ponds and swales on this side.
      </p>
    </div>
  );
}

function DesignImplications({ sectorData }: { sectorData: SectorAnalysis }) {
  const implications: string[] = [];

  if (sectorData.wind) {
    implications.push(
      `Plant your tallest windbreak trees on the ${sectorData.wind.cardinal} boundary first.`
    );
  }

  const summer = sectorData.sunSectors.find(s => s.season === 'summer');
  if (summer) {
    const sunPath = compassLabel(summer.sunriseAzimuth);
    implications.push(
      `Summer sun rises in the ${sunPath} — orient main garden beds and paths to maximise morning light.`
    );
    if (summer.noonElevation > 60) {
      implications.push(
        `High summer sun angle (${summer.noonElevation}°) — trees spaced ≥ 1× their mature height apart to avoid overshadowing.`
      );
    }
  }

  const winter = sectorData.sunSectors.find(s => s.season === 'winter');
  if (winter && winter.noonElevation < 30) {
    implications.push(
      `Low winter sun (${winter.noonElevation}°) — position cold-sensitive crops on the ${
        compassLabel((winter.sunriseAzimuth + winter.sunsetAzimuth) / 2)
      }-facing slope for frost protection.`
    );
  }

  if (sectorData.aspectAzimuth !== null) {
    implications.push(
      `Slope drains ${compassLabel(sectorData.aspectAzimuth)}ward — ideal location for keyline earthworks, swales, or ponds along the contour.`
    );
  }

  return (
    <div className="space-y-2">
      {implications.map((imp, i) => (
        <div key={i} className="flex gap-2 text-sm">
          <span className="text-primary mt-0.5">→</span>
          <span>{imp}</span>
        </div>
      ))}
    </div>
  );
}

export default function SectorOverlay({ sectorData }: SectorOverlayProps) {
  const sunSectors = sectorData.sunSectors.filter(s => s.season !== 'equinox');

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Sector Analysis</CardTitle>
          <Badge variant="secondary" className="text-xs">NASA POWER + solar math</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Wind, sun path, and water flow overlaid on your farm's location.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Compass diagram */}
          <div className="flex items-center justify-center">
            <SectorDiagram sectorData={sectorData} />
          </div>

          {/* Data cards */}
          <div className="space-y-3">
            <WindCard wind={sectorData.wind} />
            {sunSectors.map(s => <SunCard key={s.season} sector={s} />)}
            <AspectCard aspectAzimuth={sectorData.aspectAzimuth} />
          </div>
        </div>

        {/* Design implications */}
        <div className="mt-6 pt-4 border-t">
          <p className="text-sm font-semibold mb-3">Design Implications</p>
          <DesignImplications sectorData={sectorData} />
        </div>
      </CardContent>
    </Card>
  );
}
