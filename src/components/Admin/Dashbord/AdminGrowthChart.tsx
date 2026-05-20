'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Chart,
  LineElement, PointElement, LineController,
  CategoryScale, LinearScale, Tooltip, Legend,
  type ChartData, type ChartOptions,
} from 'chart.js';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { Loader2, Sprout, Tractor, MapPin, CalendarDays, Users } from 'lucide-react';

// Register only what we need — keeps the bundle lean
Chart.register(
  LineElement, PointElement, LineController,
  CategoryScale, LinearScale, Tooltip, Legend
);

// ─── Types ────────────────────────────────────────────────────────────────────

interface GrowthData {
  labels:     string[];
  farmers:    number[];
  owners:     number[];
  fields:     number[];
  harvesters: number[];
  bookings:   number[];
}

// ─── Series config ────────────────────────────────────────────────────────────

interface SeriesConfig {
  key:   keyof Omit<GrowthData, 'labels'>;
  label: string;
  color: string;
  dash:  number[];
  icon:  React.ReactNode;
}

const SERIES: SeriesConfig[] = [
  {
    key:   'farmers',
    label: 'New farmers',
    color: '#3B6D11',
    dash:  [],
    icon:  <Sprout size={14} />,
  },
  {
    key:   'owners',
    label: 'New owners',
    color: '#185FA5',
    dash:  [6, 3],
    icon:  <Users size={14} />,
  },
  {
    key:   'fields',
    label: 'New fields',
    color: '#D97706',
    dash:  [3, 3],
    icon:  <MapPin size={14} />,
  },
  {
    key:   'harvesters',
    label: 'Harvesters added',
    color: '#A32D2D',
    dash:  [8, 2, 2, 2],
    icon:  <Tractor size={14} />,
  },
  {
    key:   'bookings',
    label: 'Bookings created',
    color: '#7C3AED',
    dash:  [2, 2],
    icon:  <CalendarDays size={14} />,
  },
];

// ─── Legend item ──────────────────────────────────────────────────────────────

const LegendItem: React.FC<{
  series:  SeriesConfig;
  latest:  number;
  total:   number;
}> = ({ series, latest, total }) => (
  <div className="flex items-start gap-2.5">
    {/* Colour + dash indicator line */}
    <svg width="28" height="14" className="shrink-0 mt-1">
      <line
        x1="0" y1="7" x2="28" y2="7"
        stroke={series.color}
        strokeWidth="2.5"
        strokeDasharray={series.dash.join(' ')}
      />
      <circle cx="14" cy="7" r="3" fill={series.color} />
    </svg>

    <div>
      <div className="flex items-center gap-1.5">
        <span style={{ color: series.color }}>{series.icon}</span>
        <p className="text-xs font-medium text-gray-900">{series.label}</p>
      </div>
      <p className="text-[10px] text-gray-400 mt-0.5">
        This month: <strong className="text-gray-600">{latest}</strong>
        &nbsp;·&nbsp;
        6-mo total: <strong className="text-gray-600">{total}</strong>
      </p>
    </div>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const AdminGrowthChart: React.FC = () => {
  const canvasRef              = useRef<HTMLCanvasElement>(null);
  const chartRef               = useRef<Chart | null>(null);
  const [data, setData]        = useState<GrowthData | null>(null);
  const [loading, setLoading]  = useState(true);

  // ── Fetch ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get<GrowthData>('/widgetData/admindashboard/growth-trends');
        setData(res.data);
      } catch {
        toast.error('Failed to load growth data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ── Build / rebuild chart whenever data arrives ───────────────────────────
  useEffect(() => {
    if (!data || !canvasRef.current) return;

    // Destroy previous instance to avoid canvas reuse error
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const chartData: ChartData<'line'> = {
      labels:   data.labels,
      datasets: SERIES.map((s) => ({
        label:                s.label,
        data:                 data[s.key] as number[],
        borderColor:          s.color,
        backgroundColor:      s.color + '12',
        borderWidth:          2,
        borderDash:           s.dash,
        pointRadius:          4,
        pointHoverRadius:     6,
        pointBackgroundColor: s.color,
        pointBorderColor:     '#ffffff',
        pointBorderWidth:     1.5,
        tension:              0.35,
        fill:                 false,
      })),
    };

    const options: ChartOptions<'line'> = {
      responsive:          true,
      maintainAspectRatio: false,
      interaction:         { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor:      '#111827',
          bodyColor:       '#6b7280',
          borderColor:     '#e5e7eb',
          borderWidth:     1,
          padding:         10,
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}`,
          },
        },
      },
      scales: {
        x: {
          grid:   { color: 'rgba(0,0,0,0.04)' },
          ticks:  {
            font:         { size: 11 },
            color:        '#9ca3af',
            autoSkip:     false,
            maxRotation:  0,
          },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          grid:        { color: 'rgba(0,0,0,0.04)' },
          ticks: {
            font:      { size: 11 },
            color:     '#9ca3af',
            precision: 0,
          },
          border: { display: false },
        },
      },
    };

    chartRef.current = new Chart(canvasRef.current, {
      type:    'line',
      data:    chartData,
      options: options,
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [data]);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-[#3B6D11]">
        <p className="text-xs font-medium text-[#EAF3DE]">
          Platform growth · last 6 months
        </p>
        {data && (
          <span className="text-[10px] text-[#EAF3DE]/60">
            {data.labels[0]} – {data.labels[data.labels.length - 1]}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={22} className="animate-spin text-[#3B6D11]" />
        </div>
      ) : !data ? null : (
        <div className="flex gap-6 p-5 items-start">

          {/* Chart */}
          <div className="flex-1 min-w-0">
            <div className="relative w-full" style={{ height: 310 }}>
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={`Line chart showing 6-month growth trends for farmers, owners, fields, harvesters and bookings on the Aswenna platform. Data from ${data.labels[0]} to ${data.labels[data.labels.length - 1]}.`}
              >
                Platform growth trends across 6 months.
              </canvas>
            </div>
          </div>

          {/* Legend — right side */}
          <div className="flex flex-col gap-4 shrink-0" style={{ minWidth: 168 }}>
            {SERIES.map((s) => {
              const values = data[s.key] as number[];
              return (
                <LegendItem
                  key={s.key}
                  series={s}
                  latest={values[values.length - 1]}
                  total={values.reduce((a, b) => a + b, 0)}
                />
              );
            })}
          </div>

        </div>
      )}
    </div>
  );
};

export default AdminGrowthChart;