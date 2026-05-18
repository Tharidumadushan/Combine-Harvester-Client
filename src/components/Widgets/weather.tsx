"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Droplets, Wind, Thermometer } from "lucide-react";

// ─── WMO weather code mapping ─────────────────────────────────────────────────
// Open-Meteo returns numeric WMO codes instead of text descriptions.
// We map each code to a label, an emoji icon, and a visual theme.
const WMO_CODES: Record<number, { label: string; icon: string; theme: WeatherTheme }> = {
  0:  { label: "Clear sky",       icon: "☀️",  theme: "sunny"   },
  1:  { label: "Mainly clear",    icon: "🌤️",  theme: "sunny"   },
  2:  { label: "Partly cloudy",   icon: "⛅",  theme: "cloudy"  },
  3:  { label: "Overcast",        icon: "☁️",  theme: "cloudy"  },
  45: { label: "Foggy",           icon: "🌫️",  theme: "cloudy"  },
  48: { label: "Icy fog",         icon: "🌫️",  theme: "cloudy"  },
  51: { label: "Light drizzle",   icon: "🌦️",  theme: "rainy"   },
  53: { label: "Drizzle",         icon: "🌦️",  theme: "rainy"   },
  55: { label: "Heavy drizzle",   icon: "🌧️",  theme: "rainy"   },
  61: { label: "Slight rain",     icon: "🌧️",  theme: "rainy"   },
  63: { label: "Rain",            icon: "🌧️",  theme: "rainy"   },
  65: { label: "Heavy rain",      icon: "🌧️",  theme: "rainy"   },
  71: { label: "Light snow",      icon: "🌨️",  theme: "cloudy"  },
  73: { label: "Snow",            icon: "❄️",  theme: "cloudy"  },
  75: { label: "Heavy snow",      icon: "❄️",  theme: "cloudy"  },
  80: { label: "Showers",         icon: "🌦️",  theme: "rainy"   },
  81: { label: "Rain showers",    icon: "🌧️",  theme: "rainy"   },
  82: { label: "Violent showers", icon: "⛈️",  theme: "thunder" },
  95: { label: "Thunderstorm",    icon: "⛈️",  theme: "thunder" },
  96: { label: "Thunder + hail",  icon: "⛈️",  theme: "thunder" },
  99: { label: "Thunder + hail",  icon: "⛈️",  theme: "thunder" },
};

// ─── Types ────────────────────────────────────────────────────────────────────

type WeatherTheme = "sunny" | "cloudy" | "rainy" | "thunder" | "night";

interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windKph: number;
  code: number;
  isDay: boolean;
  country: string;
}

// ─── Theme → Tailwind gradient map ────────────────────────────────────────────
// Kept as a plain object so it tree-shakes correctly and avoids dynamic class issues.
const THEME_CLASSES: Record<WeatherTheme, string> = {
  sunny:   "from-orange-400 to-yellow-400",
  cloudy:  "from-slate-500  to-slate-700",
  rainy:   "from-blue-800   to-indigo-900",
  thunder: "from-purple-900 to-gray-900",
  night:   "from-indigo-950 to-gray-950",
};

// ─── Helper: resolve the visual theme from code + time-of-day ─────────────────
function resolveTheme(code: number, isDay: boolean): WeatherTheme {
  if (!isDay) return "night";
  return WMO_CODES[code]?.theme ?? "sunny";
}

// ─── Component ────────────────────────────────────────────────────────────────

const WeatherWidget: React.FC = () => {
  const { user } = useAuth();
  const city = user?.UserProfile?.city;
  console.log(user)

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError]     = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!city) return;

    const fetchWeather = async () => {
      try {
        setLoading(true);
        setError(null);

        // Step 1 — Geocode the city name to lat/lon using Open-Meteo's free geocoding API.
        // No API key required.
        const geoRes  = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );
        const geoData = await geoRes.json();

        if (!geoData.results?.length) {
          setError("City not found. Check the city name in your profile.");
          return;
        }

        const { latitude, longitude, country } = geoData.results[0];

        // Step 2 — Fetch current weather from Open-Meteo using coordinates.
        // Open-Meteo is free with no API key, rate limit: 10,000 requests/day.
        const wxRes  = await fetch(
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${latitude}&longitude=${longitude}` +
          `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day` +
          `&wind_speed_unit=kmh&timezone=auto`
        );
        const wxData = await wxRes.json();
        const c      = wxData.current;

        setWeather({
          temperature: Math.round(c.temperature_2m),
          feelsLike:   Math.round(c.apparent_temperature),
          humidity:    c.relative_humidity_2m,
          windKph:     Math.round(c.wind_speed_10m),
          code:        c.weather_code,
          isDay:       c.is_day === 1,
          country,
        });
      } catch {
        setError("Could not load weather. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city]);

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="h-[300px] rounded-2xl bg-gray-200 animate-pulse" />
    );
  }

  // ── Error state ─────────────────────────────────────────────────────────────
  if (error || !weather) {
    return (
      <div className="h-[300px] rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-center p-6 text-center">
        <p className="text-sm text-gray-400 italic">{error ?? "No weather data."}</p>
      </div>
    );
  }

  // ── Resolved display values ─────────────────────────────────────────────────
  const meta  = WMO_CODES[weather.code] ?? { label: "Unknown", icon: "🌡️", theme: "sunny" as WeatherTheme };
  const theme = resolveTheme(weather.code, weather.isDay);
  const grad  = THEME_CLASSES[theme];

  return (
    <div
      className={`
        h-[300px] rounded-2xl p-5 text-white shadow-xl
        bg-gradient-to-br ${grad}
        relative overflow-hidden flex flex-col justify-between
        transition-all duration-500
      `}
    >
      {/* Decorative glow circle */}
      <div className="absolute -top-10 -right-10 w-44 h-44 bg-white/10 rounded-full blur-3xl animate-pulse pointer-events-none" />

      {/* ── Header row ── */}
      <div className="flex justify-between items-start relative z-10">
        <div>
          <h3 className="text-sm font-medium tracking-wide">{city}</h3>
          <p className="text-[11px] opacity-60 mt-0.5">{weather.country}</p>
        </div>
        <span className="text-[10px] bg-white/15 rounded-full px-3 py-1 opacity-90">
          {meta.label}
        </span>
      </div>

      {/* ── Temperature + icon ── */}
      <div className="flex items-center justify-between relative z-10">
        <div>
          {/* Large temperature — DM Serif for character */}
          <p className="text-6xl font-bold leading-none tracking-tight">
            {weather.temperature}°
          </p>
          <p className="text-sm opacity-70 mt-1.5">
            Feels like {weather.feelsLike}°C
          </p>
        </div>
        {/* WMO emoji icon — no external image dependency */}
        <span className="text-6xl leading-none" role="img" aria-label={meta.label}>
          {meta.icon}
        </span>
      </div>

      {/* ── Metric tiles ── */}
      <div className="grid grid-cols-3 gap-2.5 relative z-10">

        <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-xl py-2.5 gap-1">
          <Droplets size={15} />
          <span className="text-sm font-medium">{weather.humidity}%</span>
          <span className="text-[10px] opacity-65">Humidity</span>
        </div>

        <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-xl py-2.5 gap-1">
          <Wind size={15} />
          <span className="text-sm font-medium">{weather.windKph}</span>
          <span className="text-[10px] opacity-65">km / h</span>
        </div>

        <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-xl py-2.5 gap-1">
          <Thermometer size={15} />
          <span className="text-sm font-medium">{weather.feelsLike}°</span>
          <span className="text-[10px] opacity-65">Feels like</span>
        </div>

      </div>
    </div>
  );
};

export default WeatherWidget;


// "use client";

// import { useEffect, useState } from "react";
// import { useAuth } from "@/context/AuthContext";
// import { Droplets, Wind, Sun, Gauge } from "lucide-react";

// interface WeatherData {
//   temperature: number;
//   condition: string;
//   icon: string;
//   humidity: number;
//   wind: number;
//   feelsLike: number;
//   uv: number;
//   isDay: number;
// }

// const WeatherWidget: React.FC = () => {
//   const { user } = useAuth();
//   const city = user?.UserProfile?.city;

//   const [weather, setWeather] = useState<WeatherData | null>(null);

//   useEffect(() => {
//     if (!city) return;

//     const fetchWeather = async () => {
//       const res = await fetch(
//         `https://api.weatherapi.com/v1/current.json?key=c44e4d5ae1b64e9a9be182925261102&q=${city}&aqi=no`
//       );
//       const data = await res.json();

//       setWeather({
//         temperature: data.current.temp_c,
//         condition: data.current.condition.text,
//         icon: `https:${data.current.condition.icon}`,
//         humidity: data.current.humidity,
//         wind: data.current.wind_kph,
//         feelsLike: data.current.feelslike_c,
//         uv: data.current.uv,
//         isDay: data.current.is_day,
//       });
//     };

//     fetchWeather();
//   }, [city]);

//   if (!weather) {
//     return (
//       <div className="h-[220px] rounded-2xl bg-gray-200 animate-pulse" />
//     );
//   }

//   // 🌈 Dynamic background
//   const getTheme = () => {
//     const cond = weather.condition.toLowerCase();
//     if (cond.includes("rain")) return "from-blue-800 to-indigo-900";
//     if (cond.includes("cloud")) return "from-gray-600 to-gray-800";
//     if (cond.includes("thunder")) return "from-purple-800 to-gray-900";
//     if (weather.isDay === 0) return "from-indigo-900 to-black";
//     return "from-orange-400 to-yellow-500";
//   };

//   return (
//     <div
//       className={`h-[320px] rounded-2xl p-5 text-white shadow-xl bg-gradient-to-br ${getTheme()} relative overflow-hidden transition-all duration-500`}
//     >
//       {/* Subtle animated glow */}
//       <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse" />

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <h3 className="text-md font-semibold tracking-wide">{city}</h3>
//         <span className="text-xs uppercase opacity-80">
//           {weather.condition}
//         </span>
//       </div>

//       {/* Center Section */}
//       <div className="flex items-center justify-between mt-4">
//         <div>
//           <p className="text-5xl font-bold leading-none">
//             {weather.temperature}°
//           </p>
//           <p className="text-sm opacity-80 mt-1">
//             Feels like {weather.feelsLike}°C
//           </p>
//         </div>

//         <img
//           src={weather.icon}
//           alt={weather.condition}
//           className="w-20 h-20 drop-shadow-lg"
//         />
//       </div>

//       {/* Bottom Metrics */}
//       <div className="absolute bottom-4 left-5 right-5 grid grid-cols-3 gap-3 text-xs">
        
//         <div className="flex flex-col items-center bg-white/10 backdrop-blur-md rounded-lg py-2">
//           <Droplets size={16} />
//           <span className="mt-1">{weather.humidity}%</span>
//           <span className="opacity-70 text-[10px]">Humidity</span>
//         </div>

//         <div className="flex flex-col items-center bg-white/10 backdrop-blur-md rounded-lg py-2">
//           <Wind size={16} />
//           <span className="mt-1">{weather.wind}</span>
//           <span className="opacity-70 text-[10px]">km/h</span>
//         </div>

//         <div className="flex flex-col items-center bg-white/10 backdrop-blur-md rounded-lg py-2">
//           <Gauge size={16} />
//           <span className="mt-1">{weather.uv}</span>
//           <span className="opacity-70 text-[10px]">UV Index</span>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default WeatherWidget;
