import { EnvironmentData } from "@/types/farm";
import { fetchSoilData } from "@/services/soilApi";
import { fetchSlope } from "@/services/elevationApi";

interface ArchiveResponse {
  latitude: number;
  longitude: number;
  elevation: number;
  daily: {
    time: string[];
    temperature_2m_mean: number[];
    precipitation_sum: number[];
    sunshine_duration: number[];
  };
}

export async function fetchWeatherData(lat: number, lon: number): Promise<EnvironmentData> {
  const archiveUrl =
    `https://archive-api.open-meteo.com/v1/archive` +
    `?latitude=${lat}&longitude=${lon}` +
    `&start_date=2018-01-01&end_date=2023-12-31` +
    `&daily=temperature_2m_mean,precipitation_sum,sunshine_duration` +
    `&timezone=auto`;

  const [climateResponse, soilResult, slopeResult] = await Promise.allSettled([
    fetch(archiveUrl).then(r => {
      if (!r.ok) throw new Error(`Open-Meteo archive failed: ${r.status}`);
      return r.json() as Promise<ArchiveResponse>;
    }),
    fetchSoilData(lat, lon),
    fetchSlope(lat, lon),
  ]);

  if (climateResponse.status === 'rejected') {
    throw new Error(`Climate data unavailable: ${climateResponse.reason}`);
  }

  const data = climateResponse.value;
  const { time, temperature_2m_mean, precipitation_sum, sunshine_duration } = data.daily;

  const monthlyTemp = aggregateMonthly(time, temperature_2m_mean, 'mean');
  const monthlyPrecip = aggregateMonthly(time, precipitation_sum, 'sum');
  const monthlySunshine = aggregateMonthly(time, sunshine_duration, 'sum');

  const averageTemperature = monthlyTemp.reduce((a, b) => a + b, 0) / 12;
  const annualRainfallMm = monthlyPrecip.reduce((a, b) => a + b, 0) / (time.length / 365);

  // sunshine_duration is in seconds/day; average daily hours per month
  const avgDailySunshineHours = monthlySunshine.reduce((a, b) => a + b, 0) / (12 * 30 * 3600);
  let sunlight: 'full sun' | 'partial shade' | 'shade tolerant';
  if (avgDailySunshineHours > 6) sunlight = 'full sun';
  else if (avgDailySunshineHours > 3) sunlight = 'partial shade';
  else sunlight = 'shade tolerant';

  const growingSeasonDays = Math.round(monthlyTemp.filter(t => t > 5).length * 30.4);

  let soilPh: number;
  let soilType: string;
  if (soilResult.status === 'fulfilled') {
    soilPh = Math.round(soilResult.value.ph * 10) / 10;
    soilType = soilResult.value.soilType;
  } else {
    console.warn('SoilGrids unavailable:', soilResult.reason);
    soilPh = 6.5;
    soilType = annualRainfallMm > 1000 ? 'Clay' : annualRainfallMm > 600 ? 'Loamy' : 'Sandy loam';
  }

  let slope: 'low' | 'medium' | 'high';
  if (slopeResult.status === 'fulfilled') {
    slope = slopeResult.value;
  } else {
    console.warn('Open-Elevation unavailable:', slopeResult.reason);
    slope = data.elevation > 500 ? 'high' : data.elevation > 200 ? 'medium' : 'low';
  }

  const monthlyAvgSunshineHours = monthlySunshine.map(s => Math.round(s / (30 * 3600)));

  return {
    averageTemperature: Math.round(averageTemperature * 10) / 10,
    annualRainfallMm: Math.round(annualRainfallMm),
    soilType,
    soilPh,
    elevation: Math.round(data.elevation),
    slope,
    sunlight,
    growingSeasonDays,
    latitude: lat,
    longitude: lon,
    monthlyData: {
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      temperature: monthlyTemp.map(t => Math.round(t * 10) / 10),
      rainfall: monthlyPrecip.map(r => Math.round(r)),
      sunshineHours: monthlyAvgSunshineHours,
    },
  };
}

function aggregateMonthly(
  times: string[],
  values: number[],
  method: 'mean' | 'sum',
): number[] {
  const buckets: number[][] = Array.from({ length: 12 }, () => []);
  times.forEach((t, i) => {
    const month = parseInt(t.slice(5, 7), 10) - 1;
    if (!isNaN(values[i])) buckets[month].push(values[i]);
  });
  return buckets.map(bucket => {
    if (bucket.length === 0) return 0;
    const total = bucket.reduce((a, b) => a + b, 0);
    return method === 'mean' ? total / bucket.length : total / (bucket.length / 30.4);
  });
}
