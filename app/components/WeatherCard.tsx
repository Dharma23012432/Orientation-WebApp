"use client";

import React from "react";
import { Icon } from "@iconify/react";
import Button from "@/app/components/Button";

interface WeatherData {
  temperature: number; // current °C
  code: number; // weather_code
  max: number; // daily max °C
  min: number; // daily min °C
  precipProb: number; // %
}

function codeToText(code: number): string {
  // Basic mapping per Open-Meteo
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67].includes(code)) return "Rain";
  if ([71, 73, 75, 77].includes(code)) return "Snow";
  if ([80, 81, 82].includes(code)) return "Showers";
  if ([85, 86].includes(code)) return "Snow showers";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather";
}

export default function WeatherCard() {
  const [data, setData] = React.useState<WeatherData | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string>("");

  const fetchWeather = React.useCallback((lat: number, lon: number) => {
    setLoading(true);
    setError("");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
    fetch(url)
      .then((r) => r.json())
      .then((json) => {
        const out: WeatherData = {
          temperature: json.current.temperature_2m,
          code: json.current.weather_code,
          max: json.daily.temperature_2m_max?.[0] ?? json.current.temperature_2m,
          min: json.daily.temperature_2m_min?.[0] ?? json.current.temperature_2m,
          precipProb: json.daily.precipitation_probability_max?.[0] ?? 0,
        };
        setData(out);
      })
      .catch(() => setError("Failed to load weather"))
      .finally(() => setLoading(false));
  }, []);

  const locateAndFetch = React.useCallback(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation not supported");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        // Fallback: NYC coords
        fetchWeather(40.7128, -74.0060);
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 8_000 }
    );
  }, [fetchWeather]);

  React.useEffect(() => {
    // Lazy fetch on mount to have something ready
    locateAndFetch();
  }, [locateAndFetch]);

  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-white/90">
      <div className="flex items-center gap-2 text-white">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-sky-300/90 text-slate-900">
          <Icon icon="material-symbols:weather-mix" width={18} height={18} />
        </span>
        <h3 className="text-base font-medium">Weather of the Day</h3>
      </div>

      {loading && (
        <div className="mt-4 text-sm opacity-85">Loading weather…</div>
      )}

      {error && (
        <div className="mt-4 text-sm text-amber-200">{error}</div>
      )}

      {data && !loading && (
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="col-span-2 flex items-end justify-between">
            <div>
              <div className="text-xs opacity-80">Currently</div>
              <div className="text-4xl font-medium">{Math.round(data.temperature)}°</div>
              <div className="text-xs opacity-80">{codeToText(data.code)}</div>
            </div>
            <div className="text-right">
              <div className="text-xs opacity-80">High/Low</div>
              <div className="text-base">{Math.round(data.max)}° / {Math.round(data.min)}°</div>
            </div>
          </div>
          <div className="col-span-2 flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
              <Icon icon="mdi:water-percent" width={18} height={18} />
              <span>Precip: {Math.round(data.precipProb)}%</span>
            </div>
            <Button onClick={locateAndFetch} className="px-3 py-1.5 rounded-md bg-white/10 border border-white/20 text-xs">Refresh</Button>
          </div>
        </div>
      )}
    </div>
  );
}
