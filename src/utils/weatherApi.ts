import { EnvironmentData } from "@/types/farm";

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
  try {
    // Fetch climate data from Open-Meteo
    const climateUrl = `https://climate-api.open-meteo.com/v1/climate?latitude=${lat}&longitude=${lon}&start_date=2010-01-01&end_date=2020-12-31&models=EC_Earth3P_HR&monthly=temperature_2m_mean,precipitation_sum,sunshine_duration_sum`;
    
    const response = await fetch(climateUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch weather data');
    }
    
    const data: OpenMeteoClimateResponse = await response.json();
    
    // Calculate annual averages from monthly data
    const monthlyTemp = data.monthly.temperature_2m_mean;
    const monthlyPrecip = data.monthly.precipitation_sum;
    const monthlySunshine = data.monthly.sunshine_duration_sum;
    
    const averageTemperature = monthlyTemp.reduce((a, b) => a + b, 0) / monthlyTemp.length;
    const annualRainfallMm = monthlyPrecip.reduce((a, b) => a + b, 0) / (monthlyPrecip.length / 12);
    
    // Calculate average daily sunshine hours
    const avgSunshineDuration = monthlySunshine.reduce((a, b) => a + b, 0) / monthlySunshine.length;
    const avgDailySunshineHours = avgSunshineDuration / (30 * 3600); // Convert from seconds per month to hours per day
    
    // Determine sunlight requirement based on hours
    let sunlight: 'full sun' | 'partial shade' | 'shade tolerant';
    if (avgDailySunshineHours > 6) {
      sunlight = 'full sun';
    } else if (avgDailySunshineHours > 3) {
      sunlight = 'partial shade';
    } else {
      sunlight = 'shade tolerant';
    }
    
    // Calculate growing season days (days with temp > 5°C)
    const growingSeasonDays = Math.floor(
      monthlyTemp.filter(t => t > 5).length * 30 / (monthlyTemp.length / 12)
    );
    
    // Estimate soil type based on climate (simplified)
    let soilType: string;
    if (annualRainfallMm > 1000) {
      soilType = 'Clay';
    } else if (annualRainfallMm > 600) {
      soilType = 'Loamy';
    } else {
      soilType = 'Sandy loam';
    }
    
    // Estimate slope based on elevation variance (simplified)
    const slope: 'low' | 'medium' | 'high' = 
      data.elevation > 500 ? 'high' : data.elevation > 200 ? 'medium' : 'low';
    
    return {
      averageTemperature: Math.round(averageTemperature * 10) / 10,
      annualRainfallMm: Math.round(annualRainfallMm),
      soilType,
      soilPh: 6.5, // Default, would need soil API for real data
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
  } catch (error) {
    console.error('Error fetching weather data:', error);
    throw error;
  }
}

// Extract monthly averages from multi-year data
function extractMonthlyAverages(data: number[]): number[] {
  const years = data.length / 12;
  const monthlyAverages: number[] = [];
  
  for (let month = 0; month < 12; month++) {
    let sum = 0;
    for (let year = 0; year < years; year++) {
      sum += data[year * 12 + month];
    }
    monthlyAverages.push(sum / years);
  }
  
  return monthlyAverages;
}
