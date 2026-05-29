"use client";

import React, { FormEvent, useState } from "react";

type WeatherResponse = {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_weather: {
    temperature: number;
    windspeed: number;
    winddirection: number;
    weathercode: number;
    time: string;
  };
  hourly?: {
    time: string[];
    temperature_2m: number[];
    weathercode: number[];
    windspeed_10m?: number[];
  };
};

type GeocodeResponse = {
  results?: Array<{
    id: number;
    name: string;
    country: string;
    timezone: string;
    latitude: number;
    longitude: number;
  }>;
};

const weatherDescriptions: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with heavy hail",
};

const formatTime = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const WeatherIcon = ({ code, size = 28, isDay = true }: { code: number; size?: number; isDay?: boolean }) => {
  const common: React.SVGProps<SVGSVGElement> = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", xmlns: "http://www.w3.org/2000/svg" };
  if (code === 0) {
    // sun
    return (
      <svg {...common} aria-hidden>
        <circle cx="12" cy="12" r="4" fill={isDay ? "#FFD166" : "#FFECB3"} />
        <g stroke={isDay ? "#FFD166" : "#FFECB3"} strokeWidth="1.2">
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="M4.2 4.2l1.4 1.4" />
          <path d="M18.4 18.4l1.4 1.4" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="M4.2 19.8l1.4-1.4" />
          <path d="M18.4 5.6l1.4-1.4" />
        </g>
      </svg>
    );
  }
  if (code <= 3) {
    // partly cloudy
    return (
      <svg {...common} aria-hidden>
        <ellipse cx="14" cy="14" rx="6" ry="4" fill="#C9D6E3" />
        <circle cx="8" cy="10" r="3" fill={isDay ? "#FFD166" : "#E6E6E6"} />
      </svg>
    );
  }
  if (code <= 48) {
    // fog
    return (
      <svg {...common} aria-hidden>
        <rect x="3" y="10" width="18" height="3" rx="1.5" fill="#9AA6B2" />
        <rect x="3" y="14" width="14" height="2" rx="1" fill="#9AA6B2" />
      </svg>
    );
  }
  if (code <= 67) {
    // rain
    return (
      <svg {...common} aria-hidden>
        <ellipse cx="12" cy="9" rx="6" ry="4" fill="#9AA6B2" />
        <path d="M8 14l1.2 2.4M12 14l1.2 2.4M16 14l1.2 2.4" stroke="#7FB3D5" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (code <= 86) {
    // snow
    return (
      <svg {...common} aria-hidden>
        <ellipse cx="12" cy="9" rx="6" ry="4" fill="#9AA6B2" />
        <g stroke="#E6F0FF" strokeWidth="1.4" strokeLinecap="round">
          <path d="M12 13v3" />
          <path d="M10 14h4" />
          <path d="M9 12l6 6" />
        </g>
      </svg>
    );
  }
  // thunderstorm
  return (
    <svg {...common} aria-hidden>
      <ellipse cx="12" cy="8" rx="6" ry="4" fill="#6B7280" />
      <path d="M10 13l2-3 2 1-2 3" fill="#FFD166" />
    </svg>
  );
};

const bgClassFor = (code?: number, isDay = true, temp?: number) => {
  // temperature modifier: hot (>=30), cool (<=15)
  const tempClass = temp !== undefined ? (temp >= 30 ? "hot" : temp <= 15 ? "cool" : "mild") : "mild";
  if (code === undefined) return "bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950";
  if (code === 0) return isDay ? "bg-gradient-to-br from-yellow-400 via-orange-400 to-amber-500" : "bg-gradient-to-br from-indigo-900 via-slate-900 to-black";
  if (code <= 3) return isDay ? "bg-gradient-to-br from-sky-400 via-sky-600 to-indigo-700" : "bg-gradient-to-br from-indigo-800 via-slate-900 to-black";
  if (code <= 48) return isDay ? "bg-gradient-to-br from-gray-400 via-gray-600 to-slate-800" : "bg-gradient-to-br from-gray-700 via-gray-900 to-black";
  if (code <= 67) return tempClass === "hot" ? "bg-gradient-to-br from-red-500 via-orange-600 to-amber-700" : "bg-gradient-to-br from-blue-600 via-blue-800 to-indigo-900";
  if (code <= 86) return "bg-gradient-to-br from-cyan-600 via-slate-800 to-slate-900";
  return "bg-gradient-to-br from-violet-700 via-purple-800 to-indigo-900";
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<{
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone: string;
  } | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [hourly, setHourly] = useState<Array<{ time: string; temp: number; code: number }> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = async (city: string) => {
    setLoading(true);
    setError(null);
    setWeather(null);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`
      );
      const geoData: GeocodeResponse = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found. Try a different location.");
        return;
      }

      const place = geoData.results[0];
      setLocation({
        name: place.name,
        country: place.country,
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone,
      });

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current_weather=true&hourly=temperature_2m,weathercode,windspeed_10m&timezone=${encodeURIComponent(
          place.timezone
        )}`
      );
      const weatherData: WeatherResponse = await weatherRes.json();
      setWeather(weatherData);

      if (weatherData.hourly) {
        // Build next 12 hours list
        const nowIndex = weatherData.hourly.time.findIndex((t) => new Date(t) > new Date());
        const start = nowIndex >= 0 ? nowIndex : 0;
        const list: Array<{ time: string; temp: number; code: number }> = [];
        for (let i = start; i < Math.min(start + 12, weatherData.hourly.time.length); i++) {
          list.push({ time: weatherData.hourly.time[i], temp: weatherData.hourly.temperature_2m[i], code: weatherData.hourly.weathercode[i] });
        }
        setHourly(list);
      } else {
        setHourly(null);
      }
    } catch {
      setError("Unable to load weather. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // No automatic fetch on load: wait for the user to submit a search

  const isDay = weather ? (() => {
    try {
      const hour = new Date(weather.current_weather.time).getHours();
      return hour >= 6 && hour < 18;
    } catch {
      return true;
    }
  })() : true;

  const currentTemp = weather ? weather.current_weather.temperature : undefined;

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) {
      setError("Please enter a city name.");
      return;
    }
    fetchWeather(query.trim());
  };

  return (
    <div className={`min-h-screen ${bgClassFor(weather?.current_weather.weathercode, isDay, currentTemp)} text-slate-100`}>
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-6 sm:px-8 sm:py-10">
        <section className="mb-8 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="tracking-[0.24em] text-sm uppercase text-cyan-300/90">Weather Dashboard</p>
              <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">Search weather in any city</h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
                Enter a location to see live weather details, current temperature, wind speed, and more with a polished Next.js interface.
              </p>
            </div>
            <div className="rounded-3xl bg-slate-900/80 p-4 shadow-xl shadow-cyan-500/10 ring-1 ring-white/10 w-full sm:w-[420px]">
              <form className="flex flex-col gap-4" onSubmit={handleSearch}>
                <label className="text-sm font-medium text-slate-200" htmlFor="city-search">
                  City name
                </label>
                <div className="flex gap-3">
                  <input
                    id="city-search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Type a city and press Search — e.g. Tokyo, Paris"
                    className="min-w-0 flex-1 rounded-2xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-slate-100 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    Search
                  </button>
                </div>
                <p className="text-sm text-slate-400">
                  Powered by Open-Meteo APIs. No API key required.
                </p>
              </form>
            </div>
          </div>
        </section>

        {error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-5 text-red-100 shadow-lg shadow-red-500/10">
            {error}
          </div>
        ) : null}

        {location && weather ? (
        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20 backdrop-blur-xl">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Current conditions</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">
                  {location ? `${location.name}, ${location.country}` : "Search a city to see weather"}
                </h2>
                <p className="mt-3 text-sm text-slate-400">
                  {location ? `Timezone: ${location.timezone}` : "Enter a city above and press Search."}
                </p>
              </div>
              <div className="inline-flex rounded-3xl bg-slate-950/90 px-5 py-4 text-center text-slate-100 shadow-lg shadow-cyan-500/10">
                <span className="text-4xl">
                  {weather ? <WeatherIcon code={weather.current_weather.weathercode} size={40} isDay={isDay} /> : "⏳"}
                </span>
              </div>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
                <p className="text-sm text-slate-400">Temperature</p>
                <p className="mt-3 text-4xl font-semibold text-white">
                  {weather ? `${weather.current_weather.temperature.toFixed(1)}°C` : "--"}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  {weather ? weatherDescriptions[weather.current_weather.weathercode] : "Fetching conditions..."}
                </p>
              </div>
              <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
                <p className="text-sm text-slate-400">Updated at</p>
                <p className="mt-3 text-2xl font-semibold text-white">
                  {weather ? formatTime(weather.current_weather.time) : "--"}
                </p>
                <p className="mt-2 text-sm text-slate-400">Local time for current observation</p>
              </div>
            </div>

            {/* Hourly forecast boxes */}
            <div className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-br from-white/8 to-white/3 p-6 shadow-lg backdrop-blur-xl">
              <p className="text-sm uppercase tracking-widest text-cyan-300/90 font-semibold">Next 12 Hours Forecast</p>

              <div className="mt-6 grid gap-4 xl:grid-cols-2">
                <div className="min-h-[180px] rounded-3xl bg-slate-900/40 p-6 ring-1 ring-white/10">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Max Temp</p>
                  <p className="text-5xl font-semibold text-white">
                    {hourly ? `${Math.max(...hourly.map((h) => h.temp)).toFixed(0)}°C` : "--"}
                  </p>
                  <p className="mt-2 text-sm text-slate-400">Highest temperature in next 12 hours</p>
                </div>
                <div className="min-h-[180px] rounded-3xl bg-slate-900/40 p-6 ring-1 ring-white/10">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Wind Speed</p>
                  <p className="text-5xl font-semibold text-white">
                    {weather ? `${weather.current_weather.windspeed.toFixed(0)} km/h` : "--"}
                  </p>
                  <p className="mt-2 text-sm text-slate-400">Current wind speed</p>
                </div>
              </div>

              {hourly ? (
                <div className="mt-6 rounded-3xl bg-slate-900/40 p-4 ring-1 ring-white/10">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400 font-medium mb-3">Hourly Temperatures</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {hourly.map((h, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-400/20 p-3 text-center transition hover:border-cyan-400/40"
                      >
                        <p className="text-[10px] text-slate-400">{new Date(h.time).getHours()}:00</p>
                        <div className="mt-1 flex items-center justify-center gap-2">
                          <WeatherIcon code={h.code} size={18} isDay={isDay} />
                          <span className="text-sm font-semibold text-cyan-200">{h.temp.toFixed(0)}°</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-slate-950/80 p-5 text-slate-200 ring-1 ring-white/10">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Wind</p>
                <p className="mt-3 text-3xl font-semibold text-white">
                  {weather ? `${weather.current_weather.windspeed.toFixed(0)} km/h` : "--"}
                </p>
                <p className="mt-2 text-sm text-slate-400">Direction {weather ? `${weather.current_weather.winddirection}°` : "--"}</p>
              </div>
              <div className="rounded-3xl bg-slate-950/80 p-5 text-slate-200 ring-1 ring-white/10">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Weather code</p>
                <p className="mt-3 text-3xl font-semibold text-white">{weather ? weather.current_weather.weathercode : "--"}</p>
                <p className="mt-2 text-sm text-slate-400">Open-Meteo classification</p>
              </div>
              <div className="rounded-3xl bg-slate-950/80 p-5 text-slate-200 ring-1 ring-white/10">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Elevation</p>
                <p className="mt-3 text-3xl font-semibold text-white">{weather ? `${Math.round(weather.elevation)} m` : "--"}</p>
                <p className="mt-2 text-sm text-slate-400">Above sea level</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-cyan-300/80">Weather summary</p>
                <h3 className="mt-3 text-2xl font-semibold text-white">Live forecast data</h3>
              </div>
            </div>
            <div className="mt-8 space-y-4">
              <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                <p className="text-sm text-slate-400">Current timezone</p>
                <p className="mt-2 text-lg font-medium text-white">{location?.timezone ?? "--"}</p>
              </div>
              <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                <p className="text-sm text-slate-400">Coordinates</p>
                <p className="mt-2 text-lg font-medium text-white">
                  {location ? `${location.latitude.toFixed(2)}°, ${location.longitude.toFixed(2)}°` : "--"}
                </p>
              </div>
              <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                <p className="text-sm text-slate-400">Status</p>
                <p className="mt-2 text-lg font-medium text-white">{loading ? "Loading latest weather..." : error ? "Retry search" : "Data loaded successfully"}</p>
              </div>
            </div>
          </div>
        </section>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-xl">
            <p className="text-slate-300 text-lg">Search for a city above to see weather details, hourly forecast, and more.</p>
          </div>
        )}
      </main>
    </div>
  );
}