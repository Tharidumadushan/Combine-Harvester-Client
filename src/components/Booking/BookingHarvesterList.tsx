"use client";

import api from "@/services/api";
import { Harvester } from "@/types/harvester";
import {
  AlertCircle, ArrowLeft, Loader2, MapIcon,
  TractorIcon, SlidersHorizontal, X
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useCallback } from "react";
import BookingHarversterListItem from "./Common/BookingHarversterListItem";

interface FilterState {
  search: string;
  rateType: "ALL" | "PER_AREA" | "PER_HOUR";
  minPrice: number | null;
  maxPrice: number | null;
  minCapacity: number;
  selectedDate: string;
  activeOnly: boolean;
}

const DEFAULT_FILTERS: FilterState = {
  search: "",
  rateType: "ALL",
  minPrice: null,
  maxPrice: null,
  minCapacity: 0,
  selectedDate: "",
  activeOnly: false,
};

const BookingHarvesterList: React.FC = () => {
  const [harvesters, setHarvesters] = useState<Harvester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const router = useRouter();

  const fetchHarvesters = async () => {
    try {
      setLoading(true);
      const response = await api.get<Harvester[]>("/Harvesters");
      if (response.status === 201 || response.status === 200) {
        setHarvesters(response.data);
      }
    } catch {
      setError("Failed to load harvesters. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHarvesters(); }, []);

  //#region  Filter 
  const setFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (k === "rateType") return v !== "ALL";
    if (k === "minCapacity") return v > 0;
    if (typeof v === "boolean") return v;
    return v !== null && v !== "";
  }).length;

  const filteredHarvesters = harvesters.filter((h) => {
    const matchesSearch = h.model_name.toLowerCase().includes(filters.search.toLowerCase());

    const matchesRate =
      filters.rateType === "ALL" ||
      h.HarvesterPricings?.some((p) => p.rate_type === filters.rateType);

    const matchesMinPrice =
      !filters.minPrice ||
      h.HarvesterPricings?.some((p) => Number(p.price_per_unit) >= filters.minPrice!);

    const matchesMaxPrice =
      !filters.maxPrice ||
      h.HarvesterPricings?.some((p) => Number(p.price_per_unit) <= filters.maxPrice!);

    const matchesCapacity =
  filters.minCapacity === 0 || (h.capacity !== null && Number(h.capacity) >= filters.minCapacity);

    const matchesDate =
      !filters.selectedDate ||
      h.HarvesterAvailabilities?.some((a) => {
        const start = new Date(a.availability_range[0].value);
        return start.toISOString().split("T")[0] <= filters.selectedDate &&
          new Date(a.availability_range[1].value).toISOString().split("T")[0] >= filters.selectedDate;
      });

    const matchesActive = !filters.activeOnly || h.is_active;

    return matchesSearch && matchesRate && matchesMinPrice &&
      matchesMaxPrice && matchesCapacity && matchesDate && matchesActive;
  });

  //#endregion

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 animate-spin text-aswenna-green" />
        <p className="mt-4 text-sm text-gray-500">Loading harvesters...</p>
      </div>
    );
  }

  return (
    <div className='flex-grow p-4 md:p-6 bg-[url("/paddy-bg-soft2.jpeg")]'>
      <div className="max-w-4xl mx-auto">

        {/* Page header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-white/60 rounded-full transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Available Harvesters</h1>
            <p className="text-xs text-gray-500 mt-0.5">{filteredHarvesters.length} result{filteredHarvesters.length !== 1 ? "s" : ""} found</p>
          </div>
        </div>

        {/* Filter panel */}
        <div className="mb-6 bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl overflow-hidden shadow-sm">

          {/* Panel header */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between px-5 py-4 text-left bg-[#3B6D11] hover:bg-[#2f5a0e] transition-colors"
          >
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-4 h-4 text-[#EAF3DE]" />
              <div>
                <p className="text-sm font-semibold text-[#EAF3DE]">Filter harvesters</p>
                <p className="text-[11px] text-[#EAF3DE]/65 mt-0.5">
                  {activeFilterCount > 0
                    ? `${activeFilterCount} filter${activeFilterCount > 1 ? "s" : ""} active`
                    : "No filters active"}
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-[#EAF3DE] bg-white/15 border border-white/25 rounded-full px-3 py-1">
              {showFilters ? "Hide" : "Show"}
            </span>
          </button>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-gray-100">
              {filters.search && (
                <FilterChip label={`Model: ${filters.search}`} onRemove={() => setFilter("search", "")} />
              )}
              {filters.rateType !== "ALL" && (
                <FilterChip
                  label={filters.rateType === "PER_AREA" ? "Per area" : "Per hour"}
                  onRemove={() => setFilter("rateType", "ALL")}
                />
              )}
              {filters.minPrice && (
                <FilterChip label={`Min LKR ${filters.minPrice.toLocaleString()}`} onRemove={() => setFilter("minPrice", null)} />
              )}
              {filters.maxPrice && (
                <FilterChip label={`Max LKR ${filters.maxPrice.toLocaleString()}`} onRemove={() => setFilter("maxPrice", null)} />
              )}
              {filters.minCapacity > 0 && (
                <FilterChip label={`${filters.minCapacity} ac/hr+`} onRemove={() => setFilter("minCapacity", 0)} />
              )}
              {filters.selectedDate && (
                <FilterChip label={`From ${filters.selectedDate}`} onRemove={() => setFilter("selectedDate", "")} />
              )}
              {filters.activeOnly && (
                <FilterChip label="Active only" onRemove={() => setFilter("activeOnly", false)} />
              )}
              <button
                onClick={resetFilters}
                className="text-[11px] text-gray-400 hover:text-red-500 font-medium transition-colors px-1"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Filter body */}
          {showFilters && (
            <div className="p-4 space-y-5">

              {/* Search */}
              <FilterSection label="Search">
                <input
                  type="text"
                  placeholder="Search by model name..."
                  value={filters.search}
                  onChange={(e) => setFilter("search", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-aswenna-green focus:border-transparent outline-none transition"
                />
              </FilterSection>

              {/* Rate type segmented control */}
              <FilterSection label="Pricing type">
                <div className="flex border border-gray-200 rounded-xl overflow-hidden">
                  {(["ALL", "PER_AREA", "PER_HOUR"] as const).map((val) => (
                    <button
                      key={val}
                      onClick={() => setFilter("rateType", val)}
                      className={`flex-1 py-2.5 text-xs font-semibold transition-colors border-r last:border-r-0 border-gray-200
                        ${filters.rateType === val
                          ? "bg-[#3B6D11] text-[#EAF3DE]"
                          : "bg-transparent text-gray-500 hover:bg-gray-50"
                        }`}
                    >
                      {val === "ALL" ? "All" : val === "PER_AREA" ? "Per area" : "Per hour"}
                    </button>
                  ))}
                </div>
              </FilterSection>

              {/* Price range */}
              <FilterSection label="Price range (LKR)">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min price"
                    value={filters.minPrice ?? ""}
                    min={0}
                    onChange={(e) => setFilter("minPrice", e.target.value ? Number(e.target.value) : null)}
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-aswenna-green outline-none transition"
                  />
                  <input
                    type="number"
                    placeholder="Max price"
                    value={filters.maxPrice ?? ""}
                    min={0}
                    onChange={(e) => setFilter("maxPrice", e.target.value ? Number(e.target.value) : null)}
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-aswenna-green outline-none transition"
                  />
                </div>
              </FilterSection>

              {/* Capacity slider */}
              <FilterSection label={`Min capacity — ${filters.minCapacity === 0 ? "Any" : `${filters.minCapacity} ac/hr+`}`}>
                <div className="flex items-center gap-3 px-1">
                  <input
                    type="range"
                    min={0} max={5} step={0.5}
                    value={filters.minCapacity}
                    onChange={(e) => setFilter("minCapacity", parseFloat(e.target.value))}
                    className="flex-1 accent-aswenna-green"
                  />
                  <span className="text-xs font-semibold text-[#3B6D11] min-w-[52px] text-right">
                    {filters.minCapacity === 0 ? "Any" : `${filters.minCapacity} ac/hr`}
                  </span>
                </div>
              </FilterSection>

              {/* Available date */}
              <FilterSection label="Available from">
                <input
                  type="date"
                  value={filters.selectedDate}
                  onChange={(e) => setFilter("selectedDate", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-aswenna-green outline-none transition"
                />
              </FilterSection>

              {/* Active only toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-800">Active harvesters only</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">Hide inactive or off-season units</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={filters.activeOnly}
                    onChange={(e) => setFilter("activeOnly", e.target.checked)}
                  />
                  <div className="w-10 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#3B6D11] transition-colors after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:w-[18px] after:h-[18px] after:transition-all peer-checked:after:translate-x-4" />
                </label>
              </div>

              {/* Footer actions */}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={resetFilters}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Reset all
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#3B6D11] text-sm font-semibold text-[#EAF3DE] hover:bg-[#2f5a0e] transition"
                >
                  Apply · {filteredHarvesters.length} results
                </button>
              </div>

            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3 mb-6">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Results */}
        <div className="grid gap-4">
          {filteredHarvesters.length > 0 ? (
            filteredHarvesters.map((harvester) => (
              <BookingHarversterListItem key={harvester.harvester_id} harvester={harvester} />
            ))
          ) : (
            <div className="text-center py-20 bg-white/80 rounded-2xl border border-gray-100">
              <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TractorIcon className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-base font-bold text-gray-900">No harvesters found</h3>
              <p className="text-sm text-gray-500 max-w-xs mx-auto mt-2">
                Try adjusting your filters or{" "}
                <button onClick={resetFilters} className="text-aswenna-green font-semibold underline">
                  reset them all
                </button>
                .
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

const FilterSection = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">{label}</p>
    {children}
  </div>
);

const FilterChip = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <span className="inline-flex items-center gap-1.5 bg-[#EAF3DE] border border-[#C0DD97] text-[#27500A] text-[11px] font-medium rounded-full px-2.5 py-1">
    {label}
    <button onClick={onRemove} className="text-[#3B6D11] hover:text-red-500 transition-colors leading-none">
      <X size={11} />
    </button>
  </span>
);

export default BookingHarvesterList;