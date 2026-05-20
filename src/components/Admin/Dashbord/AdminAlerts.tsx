'use client';

import { ShieldAlert } from 'lucide-react';

interface Alert {
  id:       string;
  title:    string;
  meta:     string;
  severity: 'urgent' | 'warning' | 'pending';
  action:   string;
}

// Replace with a real API fetch when the endpoint is ready
const MOCK_ALERTS: Alert[] = [
  { id: '1', title: 'Booking dispute #402', meta: 'Farmer vs owner · 2h ago', severity: 'warning', action: 'Resolve' },
  { id: '2', title: 'Unverified harvester #88', meta: 'Submitted 5h ago', severity: 'pending', action: 'Review' },
  { id: '3', title: 'Cancellation complaint', meta: 'Booking #791 · 1d ago', severity: 'urgent', action: 'View' },
];

const SEVERITY_STYLES = {
  urgent:  'bg-red-50 text-red-700',
  warning: 'bg-amber-50 text-amber-700',
  pending: 'bg-amber-50 text-amber-700',
};
const SEVERITY_LABELS = {
  urgent: 'Urgent', warning: 'Awaiting review', pending: 'Pending',
};

const AdminAlerts: React.FC = () => (
  <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
    <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
      <h3 className="flex items-center gap-2 text-xs font-medium text-[#EAF3DE]">
        <ShieldAlert size={13} /> System alerts
      </h3>
      <span className="text-[10px] text-[#EAF3DE] bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5">
        {MOCK_ALERTS.length} pending
      </span>
    </div>
    <div className="divide-y divide-gray-100">
      {MOCK_ALERTS.map((alert) => (
        <div key={alert.id} className="flex items-center gap-3 px-4 py-3">
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-900">{alert.title}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{alert.meta}</p>
          </div>
          <span className={`text-[9px] font-medium rounded-full px-2.5 py-0.5 ${SEVERITY_STYLES[alert.severity]}`}>
            {SEVERITY_LABELS[alert.severity]}
          </span>
          <button className="text-[11px] font-medium text-[#3B6D11] hover:underline shrink-0">
            {alert.action}
          </button>
        </div>
      ))}
    </div>
  </div>
);

export default AdminAlerts;