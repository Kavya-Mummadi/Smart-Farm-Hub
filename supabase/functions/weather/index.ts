import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  forecast: ForecastDay[];
  alerts: WeatherAlert[];
}

interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  rainfall: number;
  humidity: number;
  weatherCode: number;
  description: string;
}

interface WeatherAlert {
  type: "heavy_rain" | "drought" | "pest_risk" | "frost" | "heat_wave";
  severity: "low" | "medium" | "high";
  title: string;
  message: string;
}

function weatherCodeToDescription(code: number): string {
  const map: Record<number, string> = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Foggy", 48: "Depositing rime fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    71: "Slight snowfall", 73: "Moderate snowfall", 75: "Heavy snowfall",
    80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
    95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with heavy hail",
  };
  return map[code] || "Unknown";
}

function generateAlerts(current: any, forecast: ForecastDay[]): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];

  // Heavy rainfall alert
  const totalRainfall3Days = forecast.slice(0, 3).reduce((s, d) => s + d.rainfall, 0);
  if (current.rainfall > 20 || totalRainfall3Days > 50) {
    alerts.push({
      type: "heavy_rain",
      severity: totalRainfall3Days > 100 ? "high" : "medium",
      title: "Heavy Rainfall Warning",
      message: `Expected ${totalRainfall3Days.toFixed(1)}mm over next 3 days. Ensure proper drainage. Delay fertilizer application. Protect vulnerable seedlings.`,
    });
  }

  // Drought risk
  const dryDays = forecast.filter(d => d.rainfall < 1).length;
  if (dryDays >= 5 && current.humidity < 40) {
    alerts.push({
      type: "drought",
      severity: dryDays >= 6 ? "high" : "medium",
      title: "Drought Risk Alert",
      message: `Low rainfall expected for ${dryDays} of the next 7 days with humidity at ${current.humidity}%. Increase irrigation frequency. Apply mulch to retain moisture.`,
    });
  }

  // Pest outbreak risk (warm + humid conditions)
  if (current.temperature > 25 && current.humidity > 70) {
    const riskLevel = current.temperature > 30 && current.humidity > 80 ? "high" : "medium";
    alerts.push({
      type: "pest_risk",
      severity: riskLevel,
      title: "Pest Outbreak Risk",
      message: `Warm (${current.temperature}°C) and humid (${current.humidity}%) conditions favor pest growth. Monitor crops closely for aphids, whiteflies, and fungal infections. Consider preventive neem oil spray.`,
    });
  }

  // Heat wave
  const hotDays = forecast.filter(d => d.tempMax > 40).length;
  if (hotDays >= 3) {
    alerts.push({
      type: "heat_wave",
      severity: "high",
      title: "Heat Wave Warning",
      message: `Temperatures above 40°C expected for ${hotDays} days. Increase watering. Use shade nets. Avoid fieldwork during peak hours (11am-3pm).`,
    });
  }

  // Frost warning
  if (forecast.some(d => d.tempMin < 4)) {
    alerts.push({
      type: "frost",
      severity: "medium",
      title: "Frost Risk",
      message: "Temperatures near freezing expected. Cover sensitive crops. Avoid early morning irrigation.",
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      type: "pest_risk",
      severity: "low",
      title: "Conditions Normal",
      message: "No severe weather alerts at this time. Continue regular farming practices.",
    });
  }

  return alerts;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { latitude, longitude } = await req.json();
    const lat = latitude || 20.5937; // Default: central India
    const lon = longitude || 78.9629;

    // Fetch current + 7-day forecast from Open-Meteo (free, no key)
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,rain,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,rain_sum,weather_code&daily=relative_humidity_2m_mean&timezone=auto&forecast_days=7`;

    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Open-Meteo error: ${resp.status}`);
    const data = await resp.json();

    const current = {
      temperature: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      rainfall: data.current.rain,
      windSpeed: data.current.wind_speed_10m,
      weatherCode: data.current.weather_code,
    };

    const forecast: ForecastDay[] = data.daily.time.map((date: string, i: number) => ({
      date,
      tempMax: data.daily.temperature_2m_max[i],
      tempMin: data.daily.temperature_2m_min[i],
      rainfall: data.daily.rain_sum[i],
      humidity: data.daily.relative_humidity_2m_mean?.[i] ?? 0,
      weatherCode: data.daily.weather_code[i],
      description: weatherCodeToDescription(data.daily.weather_code[i]),
    }));

    const result: WeatherData = {
      ...current,
      description: weatherCodeToDescription(current.weatherCode),
      forecast,
      alerts: generateAlerts(current, forecast),
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Weather error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
