interface WeatherWidgetProps {
  city: string;
  temperature: number;
  condition: string;
  iconUrl: string;
}

const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  city,
  temperature,
  condition,
  iconUrl
}) => {
  return (
    <div className="w-64 rounded-2xl bg-gradient-to-br from-sky-700 to-indigo-800 p-5 text-white shadow-2xl">
      
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-wide">{city}</h3>
        <span className="text-xs text-white/80">{condition}</span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <img
          src={iconUrl}
          alt={condition}
          className="h-16 w-16 object-contain"
        />

        <div className="text-4xl font-bold leading-none">
          {temperature}°C
        </div>
      </div>

    </div>
  );
};

export default WeatherWidget;
