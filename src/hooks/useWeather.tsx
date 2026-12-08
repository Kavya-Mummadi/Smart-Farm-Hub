import { useState, useCallback } from "react";

export interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  rainfall: number;
  humidity: number;
  weatherCode: number;
  description: string;
}

export interface WeatherAlert {
  type: "heavy_rain" | "drought" | "pest_risk" | "frost" | "heat_wave";
  severity: "low" | "medium" | "high";
  title: string;
  message: string;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  forecast: ForecastDay[];
  alerts: WeatherAlert[];
}

export function useWeather() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const WEATHER_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/weather`;

  const fetchWeather = useCallback(async (latitude?: number, longitude?: number) => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(WEATHER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ latitude, longitude }),
      });
      if (!resp.ok) throw new Error("Failed to fetch weather data");
      const data: WeatherData = await resp.json();
      setWeather(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [WEATHER_URL]);

  return { weather, loading, error, fetchWeather };
}
