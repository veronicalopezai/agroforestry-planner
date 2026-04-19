import { EnvironmentData } from "@/types/farm";
import { fetchSoilData } from "@/services/soilApi";
import { fetchSlope } from "@/services/elevationApi";

interface OpenMeteoClimateResponse {
  latitude: number;
  longitude: number;
  elevation: number;
  monthly: {
    time: string[];
    temperature_2m_mean: number[];
    precipitation_sum: number[];
    sunshine_duration_sum: number[];
  };
}

export async function fetchWeatherData(lat: number, lon: number): Promise<EnvironmentData> {
  const climateUrl =
    `https://climate-api.open-meteo.com/v1/climate` +
    `?latitude=${lat}&longitude=${lon}` +
    `&start_date=2010-01-01&end_date=2020-12-31` +
    `&models=EC_Earth3P_HR` +
    `&monthly=temperature_2m_mean,precipitation_sum,sunshine_duration_sum`;

  // All three external calls run in parallel
  const [climateResponse, soilResult, slopeResult] = await Promise.allSettled([
    fetch(climateUrl).then(r => { if (!r.ok) throw new Error('Open-Meteo failed'); return r.json() as Promise<OpenMeteoClimateResponse>; }),
    fetchSoilData(lat, lon),
    fetchSlope(lat, lon),
  ]);

  if (climateResponse.status === 'rejected') {
    throw new Error('Climate data unavailable');
  }

  const data = (climateResponse as PromiseFulfilledResult<OpenMeteoClimateResponse>).value;
  const monthlyTemp = data.monthly.temperature_2m_mean;
  const monthlyPrecip = data.monthly.precipitation_sum;
  const monthlySunshine = data.monthly.sunshine_duration_sum;

  const averageTemperature = monthlyTemp.reduce((a, b) => a + b, 0) / monthlyTemp.length;
  const annualRainfallMm = monthlyPrecip.reduce((a, b) => a + b, 0) / (monthlyPrecip.length / 12);

  const avgSunshineDuration = monthlySunshine.reduce((a, b) => a + b, 0) / monthlySunshine.length;
  const avgDailySunshineHours = avgSunshineDuration / (30 * 3600);

  let sunlight: 'full sun' | 'partial shade' | 'shade tolerant';
  if (avgDailySunshineHours > 6) sunlight = 'full sun';
  else if (avgDailySunshineHours > 3) sunlight = 'partial shade';
  else sunlight = 'shade tolerant';

  const growingSeasonDays = Math.floor(
    monthlyTemp.filter(t => t > 5).length * 30 / (monthlyTemp.length / 12)
  );

  // Use real SoilGrids data when available; fall back to rainfall-based estimate
  let soilPh: number;
  let soilType: string;
  if (soilResult.status === 'fulfilled') {
    soilPh = Math.round(soilResult.value.ph * 10) / 10;
    soilType = soilResult.value.soilType;
  } else {
    console.warn('SoilGrids unavailable, falling back to rainfall estimate:', soilResult.reason);
    soilPh = 6.5;
    soilType = annualRainfallMm > 1000 ? 'Clay' : annualRainfallMm > 600 ? 'Loamy' : 'Sandy loam';
  }

  // Use real Open-Elevation slope when available; fall back to elevation threshold
  let slope: 'low' | 'medium' | 'high';
  if (slopeResult.status === 'fulfilled') {
    slope = slopeResult.value;
  } else {
    console.warn('Open-Elevation unavailable, falling back to elevation threshold:', slopeResult.reason);
    slope = data.elevation > 500 ? 'high' : data.elevation > 200 ? 'medium' : 'low';
  }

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
      temperature: extractMonthlyAverages(monthlyTemp).map(t => Math.round(t)),
      rainfall: extractMonthlyAverages(monthlyPrecip).map(r => Math.round(r)),
      sunshineHours: extractMonthlyAverages(monthlySunshine).map(s => Math.round(s / (30 * 3600))),
    },
  };
}

function extractMonthlyAverages(data: number[]): number[] {
  const years = data.length / 12;
  return Array.from({ length: 12 }, (_, month) => {
    let sum = 0;
    for (let year = 0; year < years; year++) sum += data[year * 12 + month];
    return sum / years;
  });
}
