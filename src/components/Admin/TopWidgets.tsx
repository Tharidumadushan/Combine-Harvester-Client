'use client';

import React, { useEffect, useState } from "react";
import api from "@/services/api"; // Assuming you have your axios instance here
import { 
  Activity, 
  Database, 
  ShieldAlert, 
  Users, 
  Tractor, 
  Map, 
  XCircle, 
  AlertTriangle,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";

// --- 1. Types ---
interface WidgetApiResponse {
  [key: string]: {
    label: string;
    value: string;
  };
}

// --- 2. UI Configuration Map ---
// We map the expected API keys to specific frontend styles and icons
const WIDGET_CONFIG: Record<string, { icon: React.ElementType, textColor: string, bgColor: string }> = {
  farmers: { icon: Users, textColor: 'text-blue-600', bgColor: 'bg-blue-50' },
  fields: { icon: Map, textColor: 'text-aswenna-green', bgColor: 'bg-aswenna-green/10' },
  todayBookings: { icon: Activity, textColor: 'text-aswenna-gold', bgColor: 'bg-aswenna-gold/10' },
  disputes: { icon: AlertTriangle, textColor: 'text-orange-500', bgColor: 'bg-orange-50' },
  owners: { icon: Users, textColor: 'text-indigo-600', bgColor: 'bg-indigo-50' },
  harvesters: { icon: Tractor, textColor: 'text-emerald-600', bgColor: 'bg-emerald-50' },
  cancellations: { icon: XCircle, textColor: 'text-red-500', bgColor: 'bg-red-50' },
  rejections: { icon: ShieldAlert, textColor: 'text-red-600', bgColor: 'bg-red-50' },
};

// Define the order in which we want the cards to appear
const RENDER_ORDER = [
  'farmers', 'fields', 'todayBookings', 'disputes',
  'owners', 'harvesters', 'cancellations', 'rejections'
];

const TopWidgets: React.FC = () => {
  const [widgetData, setWidgetData] = useState<WidgetApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // --- 3. Fetch Data ---
  useEffect(() => {
    const fetchWidgets = async () => {
      try {
        const res = await api.get('/widgetData'); 
        setWidgetData(res.data);
      } catch (err) {
        toast.error("Failed to load dashboard statistics");
        console.error("Widget API Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWidgets();
  }, []);

  // --- 4. Loading State ---
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-10 space-y-4">
        <Loader2 className="w-8 h-8 text-aswenna-green animate-spin" />
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">
          Loading Live Stats...
        </p>
      </div>
    );
  }

  if (!widgetData) return null;

  // --- 5. Render UI ---
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {RENDER_ORDER.map((key) => {
        // Merge the API data with our local UI configuration
        const data = widgetData[key];
        const config = WIDGET_CONFIG[key] || { icon: Database, textColor: 'text-gray-500', bgColor: 'bg-gray-100' };

        // If the API didn't return this key, we can skip it or show a fallback
        if (!data) return null;

        const IconComponent = config.icon;

        return (
          <div 
            key={key} 
            className="group relative bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-gray-200 overflow-hidden flex flex-col justify-between min-h-[150px]"
          >
            {/* Background decorative watermark */}
            <IconComponent className={`absolute -right-4 -bottom-4 w-32 h-32 opacity-[0.03] pointer-events-none transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 ${config.textColor}`} />

            {/* Top Row: Label & Live Indicator */}
            <div className="relative z-10 flex items-start justify-between w-full mb-4">
              <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-snug pr-4">
                {data.label}
              </h3>
              
              {/* Real "Live" Badge with Pulsing Dot */}
              <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100 shadow-sm shrink-0">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-aswenna-green opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-aswenna-green"></span>
                </span>
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-[1px]">
                  Live
                </span>
              </div>
            </div>
            
            {/* Bottom Row: Value & Prominent Icon */}
            <div className="relative z-10 flex items-end justify-between mt-auto">
              <p className="text-4xl sm:text-4xl font-black text-aswenna-navy tracking-tight truncate pr-4">
                {data.value}
              </p>

              {/* Icon Box */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-inner ${config.bgColor} ${config.textColor}`}>
                <IconComponent className="w-7 h-7" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TopWidgets;