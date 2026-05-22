'use client';

import React, { useEffect, useState } from "react";
import api from "@/services/api";
import {
  Activity, Database, ShieldAlert, Users,
  Tractor, Map, XCircle, AlertTriangle, Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

interface WidgetData { label: string; value: string }
interface WidgetApiResponse { [key: string]: WidgetData }
interface WidgetConfig {
  icon:      React.ElementType;
  iconBg:    string;
  iconColor: string;
}

const WIDGET_CONFIG: Record<string, WidgetConfig> = {
  farmers:       { icon: Users,         iconBg: 'bg-[#EAF3DE]', iconColor: 'text-[#3B6D11]'  },
  owners:        { icon: Users,         iconBg: 'bg-blue-50',   iconColor: 'text-blue-600'    },
  todayBookings: { icon: Activity,      iconBg: 'bg-amber-50',  iconColor: 'text-amber-600'   },
  harvesters:    { icon: Tractor,       iconBg: 'bg-[#EAF3DE]', iconColor: 'text-[#3B6D11]'  },
  fields:        { icon: Map,           iconBg: 'bg-[#EAF3DE]', iconColor: 'text-[#3B6D11]'  },
  cancellations: { icon: XCircle,       iconBg: 'bg-red-50',    iconColor: 'text-red-600'     },
  disputes:      { icon: AlertTriangle, iconBg: 'bg-amber-50',  iconColor: 'text-amber-600'   },
  rejections:    { icon: ShieldAlert,   iconBg: 'bg-red-50',    iconColor: 'text-red-600'     },
};

const RENDER_ORDER = [
  'farmers', 'owners', 'todayBookings', 'harvesters',
  'fields', 'cancellations', 'disputes', 'rejections',
];

// Pulsing live dot
const LiveDot: React.FC = () => (
  <div className="flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-full px-2 py-0.5">
    <span className="relative flex h-1.5 w-1.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3B6D11] opacity-75" />
      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#3B6D11]" />
    </span>
    <span className="text-[9px] font-medium text-gray-400 uppercase tracking-widest">Live</span>
  </div>
);

const TopWidgets: React.FC = () => {
  const [widgetData, setWidgetData] = useState<WidgetApiResponse | null>(null);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    const fetchWidgets = async () => {
      try {
        const res = await api.get('/widgetData/admindashboard');
        setWidgetData(res.data);
      } catch {
        toast.error('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchWidgets();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-[100px] bg-gray-100 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!widgetData) return null;

  return (
    // 4 cols on medium, 8 cols (compact) on large for desktop optimisation
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8 gap-3">
      {RENDER_ORDER.map((key) => {
        const data   = widgetData[key];
        const config = WIDGET_CONFIG[key] ?? {
          icon: Database, iconBg: 'bg-gray-100', iconColor: 'text-gray-500',
        };

        if (!data) return null;

        const Icon = config.icon;

        return (
          <div
            key={key}
            className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col justify-between min-h-[100px] shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden"
          >
            {/* Watermark icon */}
            <Icon className={`absolute -right-3 -bottom-3 w-16 h-16 opacity-[0.04] pointer-events-none ${config.iconColor}`} />

            <div className="flex items-start justify-between">
              <p className="text-[9px] font-medium text-gray-400 uppercase tracking-widest leading-tight">
                {data.label}
              </p>
              <LiveDot />
            </div>

            <div className="flex items-end justify-between mt-2">
              <p className="font-serif text-2xl text-gray-900 leading-none">
                {data.value}
              </p>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${config.iconBg}`}>
                <Icon size={15} className={config.iconColor} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TopWidgets;