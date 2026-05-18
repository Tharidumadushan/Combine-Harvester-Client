"use client";

import { Harvester } from "@/types/harvester";
import {
  Pencil, Trash2, Zap, Fuel, Clock, Ruler,
  Package, MapPin, CalendarDays, ChevronRight,
  Shield, Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  harvester: Harvester;
  handleDelete: (harvesterId: string) => Promise<void>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit",
  });
}
function slotDuration(sv: string, ev: string) {
  const hrs = (new Date(ev).getTime() - new Date(sv).getTime()) / 3_600_000;
  return `${hrs.toFixed(1)}h`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

// Small pill used in the spec chips row
const SpecChip: React.FC<{ icon: React.ReactNode; label: string }> = ({
  icon, label,
}) => (
  <span className="flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1 text-[11px] text-gray-500">
    {icon}
    {label}
  </span>
);

// 2-col info tile
const InfoTile: React.FC<{
  icon: React.ReactNode; label: string; value: string; sub?: string; wide?: boolean;
}> = ({ icon, label, value, sub, wide }) => (
  <div className={`bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 ${wide ? "col-span-2" : ""}`}>
    <p className="flex items-center gap-1 text-[9px] text-gray-400 uppercase tracking-widest mb-1.5">
      {icon}{label}
    </p>
    <p className="text-xs font-medium text-gray-900 leading-tight">{value}</p>
    {sub && <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>}
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const HarvesterListItem: React.FC<Props> = ({ harvester, handleDelete }) => {
  const router = useRouter();

  // First pricing entry and first upcoming availability slot
  const pricing      = harvester.HarvesterPricings?.[0];
  const nextSlot     = harvester.HarvesterAvailabilities?.[0];
  const sv           = nextSlot?.availability_range[0].value;
  const ev           = nextSlot?.availability_range[1].value;

  const priceUnit =
    pricing?.rate_type === "PER_AREA" ? "/ acre" :
    pricing?.rate_type === "PER_HOUR" ? "/ hr"   : "";

  const priceLabel =
    pricing?.rate_type === "PER_AREA" ? "Per area" :
    pricing?.rate_type === "PER_HOUR" ? "Per hour" : "";

  // Crop emoji map for a bit of visual personality
  const cropEmoji: Record<string, string> = {
    Paddy: "🌾", Maize: "🌽", Wheat: "🌿",
    Soya: "🫘", Sunflower: "🌻", Barley: "🌾",
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">

      {/* ── Image section ──────────────────────────────────────────────────── */}
      <div className="relative h-44 overflow-hidden group">
        <img
          src={harvester.thumbnail_url ?? "https://blog.machinefinder.com/wp-content/uploads/2019/07/tseries-combine-r2C001197-1024x576.jpg"}
          alt={harvester.harvester_name ?? harvester.model_name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          {harvester.is_active ? (
            <span className="flex items-center gap-1.5 bg-[#3B6D11] text-[#EAF3DE] text-[10px] font-medium px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
              Active
            </span>
          ) : (
            <span className="bg-black/50 text-white/70 text-[10px] font-medium px-2.5 py-1 rounded-full">
              Inactive
            </span>
          )}
          {harvester.current_district && (
            <span className="flex items-center gap-1 bg-black/40 backdrop-blur-sm text-white text-[10px] px-2.5 py-1 rounded-full">
              <MapPin size={9} />
              {harvester.current_district}
            </span>
          )}
        </div>

        {/* Bottom — name + model */}
        <div className="absolute bottom-3 left-3 right-3">
          <p className="font-serif text-base text-white leading-tight">
            {harvester.harvester_name ?? harvester.model_name}
          </p>
          <p className="text-[11px] text-white/70 mt-0.5">
            {[harvester.brand, harvester.model_name, harvester.manufacture_year]
              .filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="p-4 flex flex-col gap-3">

        {/* Spec chips row */}
        <div className="flex flex-wrap gap-1.5">
          {harvester.engine_hp && (
            <SpecChip icon={<Zap size={9} />} label={`${harvester.engine_hp} HP`} />
          )}
          {harvester.acres_per_hour && (
            <SpecChip icon={<Ruler size={9} />} label={`${harvester.acres_per_hour} ac/hr`} />
          )}
          {harvester.fuel_type && (
            <SpecChip icon={<Fuel size={9} />} label={harvester.fuel_type} />
          )}
          {harvester.engine_working_hours && (
            <SpecChip icon={<Clock size={9} />} label={`${harvester.engine_working_hours.toLocaleString()} hrs`} />
          )}
          {harvester.service_radius_km && (
            <SpecChip icon={<MapPin size={9} />} label={`${harvester.service_radius_km} km radius`} />
          )}
        </div>

        {/* Info tiles grid */}
        <div className="grid grid-cols-2 gap-2">
          {harvester.header_width_feet && (
            <InfoTile
              icon={<Ruler size={9} />}
              label="Header width"
              value={`${harvester.header_width_feet} ft`}
            />
          )}
          {harvester.grain_tank_capacity_liters && (
            <InfoTile
              icon={<Package size={9} />}
              label="Grain tank"
              value={`${Number(harvester.grain_tank_capacity_liters).toLocaleString()} L`}
            />
          )}
          {harvester.machine_weight_kg && (
            <InfoTile
              icon={<Package size={9} />}
              label="Weight"
              value={`${Number(harvester.machine_weight_kg).toLocaleString()} kg`}
            />
          )}
          {harvester.terrain_type && (
            <InfoTile
              icon={<MapPin size={9} />}
              label="Terrain"
              value={harvester.terrain_type}
            />
          )}
        </div>

        {/* Operator / transport badges */}
        {(harvester.operator_included || harvester.transport_available) && (
          <div className="flex flex-wrap gap-1.5">
            {harvester.operator_included && (
              <span className="flex items-center gap-1 text-[10px] font-medium bg-[#EAF3DE] border border-[#C0DD97] text-[#27500A] rounded-full px-2.5 py-1">
                <Shield size={9} /> Operator included
              </span>
            )}
            {harvester.transport_available && (
              <span className="flex items-center gap-1 text-[10px] font-medium bg-[#EAF3DE] border border-[#C0DD97] text-[#27500A] rounded-full px-2.5 py-1">
                <Truck size={9} /> Transport available
              </span>
            )}
          </div>
        )}

        {/* Supported crops */}
        {(harvester.supported_crops?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {harvester.supported_crops!.map((crop) => (
              <span
                key={crop}
                className="text-[10px] font-medium bg-[#EAF3DE] border border-[#C0DD97] text-[#27500A] rounded-full px-2.5 py-1"
              >
                {cropEmoji[crop] ?? "🌱"} {crop}
              </span>
            ))}
          </div>
        )}

        {/* Pricing strip */}
        {pricing ? (
          <div className="flex items-center justify-between bg-[#EAF3DE] border border-[#C0DD97] rounded-xl px-3 py-2.5">
            <div>
              <p className="text-[10px] font-medium text-[#27500A]">Pricing · {priceLabel}</p>
              <p className="text-[10px] text-[#639922] mt-0.5">{priceUnit}</p>
            </div>
            <div className="text-right">
              <p className="font-serif text-lg text-[#3B6D11] leading-tight">
                {Number(pricing.price_per_unit).toLocaleString()}
              </p>
              <p className="text-[10px] text-[#639922]">{pricing.currency}</p>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 text-[11px] text-amber-700 italic">
            No pricing set — add one to activate
          </div>
        )}

        {/* Next availability slot */}
        {sv && ev ? (
          <div className="flex items-center gap-2.5 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
              <CalendarDays size={14} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-900">{fmtDate(sv)}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {fmtTime(sv)} – {fmtTime(ev)} · {slotDuration(sv, ev)}
              </p>
            </div>
            <span className="text-[9px] font-medium bg-blue-50 text-blue-700 rounded-full px-2 py-0.5">
              Next slot
            </span>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 text-[11px] text-amber-700 italic">
            No availability set — add slots to activate
          </div>
        )}

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => router.push(`/en/dashboard/harvesters/edit/${harvester.harvester_id}`)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#EAF3DE] text-[#27500A] border border-[#C0DD97] text-xs font-medium hover:bg-[#C0DD97] transition-colors"
          >
            <Pencil size={12} /> Edit
          </button>
          <button
            onClick={() => handleDelete(harvester.harvester_id)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-50 text-red-800 border border-red-100 text-xs font-medium hover:bg-red-100 transition-colors"
          >
            <Trash2 size={12} /> Delete
          </button>
          <button
            onClick={() => router.push(`/en/dashboard/harvesters/availability/${harvester.harvester_id}`)}
            className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-xs font-medium hover:bg-[#2f5a0e] transition-colors"
          >
            <CalendarDays size={12} />Manage availability <ChevronRight size={12} />
          </button>
          <button
            onClick={() => router.push(`/en/dashboard/harvesters/pricing/${harvester.harvester_id}`)}
            className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-xs font-medium hover:bg-[#2f5a0e] transition-colors"
          >
            <CalendarDays size={12} /> Manage pricing <ChevronRight size={12} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default HarvesterListItem;