'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { BarChart2, Loader2 } from 'lucide-react';

interface MetricBar {
  label:  string;
  value:  number;
  color:  'green' | 'amber' | 'blue';
}

interface MetricsResponse {
  period:  string;
  metrics: MetricBar[];
}

const BAR_COLORS = {
  green: 'bg-[#3B6D11]',
  amber: 'bg-amber-500',
  blue:  'bg-blue-500',
};

const AdminAnalytics: React.FC = () => {
  const [data, setData]       = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get<MetricsResponse>('/widgetData/admindashboard/PlatformMetrics');
        setData(res.data);
      } catch {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
        <p className="flex items-center gap-2 text-xs font-medium text-[#EAF3DE]">
          <BarChart2 size={14} />
          Platform overview
        </p>
        {data && (
          <span className="text-[12px] text-[#EAF3DE]/60">{data.period}</span>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 size={18} className="animate-spin text-[#3B6D11]" />
        </div>
      ) : (
        <div className="px-4 py-4 space-y-3">
          {data?.metrics.map((m) => (
            <div key={m.label}>
              <div className="flex justify-between text-[12px] text-gray-500 mb-1.5">
                <span>{m.label}</span>
                <span className="font-medium text-gray-700">{m.value}%</span>
              </div>
              <div className="h-[5px] bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[m.color]}`}
                  style={{ width: `${m.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminAnalytics;