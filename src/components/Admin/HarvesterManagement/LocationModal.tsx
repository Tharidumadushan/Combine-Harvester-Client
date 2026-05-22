// components/Admin/HarvesterManagement/LocationModal.tsx
"use client";

import { X, MapPin, Home, Navigation } from "lucide-react";
import { Harvester } from "@/types/harvester";

interface GeoPoint {
  type:        string;
  coordinates: [number, number]; // [lng, lat]
}

// The API returns geography as a GeoJSON-like object
function parseCoords(loc: unknown): { lat: number; lng: number } | null {
  if (!loc) return null;
  const geo = loc as GeoPoint;
  if (!geo.coordinates?.length) return null;
  return { lat: geo.coordinates[1], lng: geo.coordinates[0] };
}

function fmtCoords(lat: number, lng: number) {
  return `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60)   return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

interface Props {
  harvester: Harvester;
  onClose:   () => void;
}

export const LocationModal: React.FC<Props> = ({ harvester, onClose }) => {
  const home    = parseCoords(harvester.home_location);
  const current = parseCoords(harvester.current_location);
  const name    = harvester.harvester_name ?? harvester.model_name;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#3B6D11]">
          <div>
            <p className="text-xs font-medium text-[#EAF3DE]">{name}</p>
            <p className="text-[10px] text-[#EAF3DE]/60 mt-0.5">Location data</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#EAF3DE]/70 hover:text-[#EAF3DE] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Location rows */}
        <div className="p-4 space-y-3">

          <div className="flex items-start gap-3 bg-[#EAF3DE] border border-[#C0DD97] rounded-xl px-3 py-2.5">
            <Home size={14} className="text-[#3B6D11] mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] font-medium text-[#27500A] uppercase tracking-widest mb-0.5">
                Home location
              </p>
              <p className="text-sm font-medium text-[#27500A]">
                {home ? fmtCoords(home.lat, home.lng) : "Not set"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
            <Navigation size={14} className="text-blue-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] font-medium text-blue-800 uppercase tracking-widest mb-0.5">
                Current location
              </p>
              <p className="text-sm font-medium text-blue-800">
                {current ? fmtCoords(current.lat, current.lng) : "Not available"}
              </p>
              {harvester.location_updated_at && current && (
                <p className="text-[10px] text-blue-500 mt-0.5">
                  Updated {timeAgo(harvester.location_updated_at)}
                </p>
              )}
            </div>
          </div>

          {harvester.current_district && (
            <div className="flex items-center gap-2 text-sm text-gray-600 px-1">
              <MapPin size={13} className="text-gray-400 shrink-0" />
              <span>{harvester.current_district}</span>
              {harvester.service_radius_km && (
                <span className="text-gray-400">· {harvester.service_radius_km} km radius</span>
              )}
            </div>
          )}
        </div>

        <div className="px-4 pb-4">
          <button
            onClick={onClose}
            className="w-full py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};