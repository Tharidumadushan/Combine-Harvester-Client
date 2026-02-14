"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Droplets, Wind, Sun, Gauge } from "lucide-react";

interface WeatherData {
  temperature: number;
  condition: string;
  icon: string;
  humidity: number;
  wind: number;
  feelsLike: number;
  uv: number;
  isDay: number;
}

const WeatherWidget: React.FC = () => {
  const { user } = useAuth();
  const city = user?.UserProfile?.city;

  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    if (!city) return;

    const fetchWeather = async () => {
      const res = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=c44e4d5ae1b64e9a9be182925261102&q=${city}&aqi=no`
      );
      const data = await res.json();

      setWeather({
        temperature: data.current.temp_c,
        condition: data.current.condition.text,
        icon: `https:${data.current.condition.icon}`,
        humidity: data.current.humidity,
        wind: data.current.wind_kph,
        feelsLike: data.current.feelslike_c,
        uv: data.current.uv,
        isDay: data.current.is_day,
      });
    };

    fetchWeather();
  }, [city]);

  if (!weather) {
    return (
      <div className="h-[220px] rounded-2xl bg-gray-200 animate-pulse" />
    );
  }

  // 🌈 Dynamic background
  const getTheme = () => {
    const cond = weather.condition.toLowerCase();
    if (cond.includes("rain")) return "from-blue-800 to-indigo-900";
    if (cond.includes("cloud")) return "from-gray-600 to-gray-800";
    if (cond.includes("thunder")) return "from-purple-800 to-gray-900";
    if (weather.isDay === 0) return "from-indigo-900 to-black";
    return "from-orange-400 to-yellow-500";
  };

  return (
    <div
      className={`h-[320px] rounded-2xl p-5 text-white shadow-xl bg-gradient-to-br ${getTheme()} relative overflow-hidden transition-all duration-500`}
    >
      {/* Subtle animated glow */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse" />

      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-md font-semibold tracking-wide">{city}</h3>
        <span className="text-xs uppercase opacity-80">
          {weather.condition}
        </span>
      </div>

      {/* Center Section */}
      <div className="flex items-center justify-between mt-4">
        <div>
          <p className="text-5xl font-bold leading-none">
            {weather.temperature}°
          </p>
          <p className="text-sm opacity-80 mt-1">
            Feels like {weather.feelsLike}°C
          </p>
        </div>

        <img
          src={weather.icon}
          alt={weather.condition}
          className="w-20 h-20 drop-shadow-lg"
        />
      </div>

      {/* Bottom Metrics */}
      <div className="absolute bottom-4 left-5 right-5 grid grid-cols-3 gap-3 text-xs">
        
        <div className="flex flex-col items-center bg-white/10 backdrop-blur-md rounded-lg py-2">
          <Droplets size={16} />
          <span className="mt-1">{weather.humidity}%</span>
          <span className="opacity-70 text-[10px]">Humidity</span>
        </div>

        <div className="flex flex-col items-center bg-white/10 backdrop-blur-md rounded-lg py-2">
          <Wind size={16} />
          <span className="mt-1">{weather.wind}</span>
          <span className="opacity-70 text-[10px]">km/h</span>
        </div>

        <div className="flex flex-col items-center bg-white/10 backdrop-blur-md rounded-lg py-2">
          <Gauge size={16} />
          <span className="mt-1">{weather.uv}</span>
          <span className="opacity-70 text-[10px]">UV Index</span>
        </div>

      </div>
    </div>
  );
};

export default WeatherWidget;
