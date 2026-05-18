'use client';

import api from "@/services/api";
import { Harvester } from "@/types/harvester";
import { AlertCircle, ArrowLeft, Loader2, Search, Tractor, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useMemo } from "react";
import HarvesterListItem from "./HarvesterListItem";

const HarvesterList: React.FC = () => {
  const [harvesters, setHarvesters]   = useState<Harvester[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);

  // ── Filter state ────────────────────────────────────────────────────────────
  const [search, setSearch]               = useState("");
  const [showInactive, setShowInactive]   = useState(false);

  const router = useRouter();

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchHarvesters = async () => {
    try {
      setLoading(true);
      const response = await api.get<Harvester[]>("/Harvesters/my");
      setHarvesters(response.data);
    } catch {
      setError("Failed to load your harvesters. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHarvesters(); }, []);

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = async (harvesterId: string) => {
    if (!confirm("Are you sure you want to delete this harvester? This cannot be undone.")) return;
    try {
      await api.delete(`/Harvesters/${harvesterId}`);
      // Optimistically remove from list
      setHarvesters((prev) => prev.filter((h) => h.harvester_id !== harvesterId));
    } catch {
      alert("Error deleting harvester. It may be linked to an active booking.");
    }
  };

  // ── Filtered list ───────────────────────────────────────────────────────────
  // useMemo so the filter only re-runs when harvesters, search, or showInactive changes
  const filtered = useMemo(() => {
    return harvesters.filter((h) => {
      const matchesName =
        !search.trim() ||
        (h.harvester_name ?? h.model_name)
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        h.model_name.toLowerCase().includes(search.toLowerCase()) ||
        h.brand?.toLowerCase().includes(search.toLowerCase()) ||
        h.current_district?.toLowerCase().includes(search.toLowerCase());

      // When showInactive is OFF — show only active harvesters
      // When showInactive is ON  — show everything (active + inactive)
      const matchesStatus = showInactive || h.is_active;

      return matchesName && matchesStatus;
    });
  }, [harvesters, search, showInactive]);

  const activeCount   = harvesters.filter((h) => h.is_active).length;
  const inactiveCount = harvesters.filter((h) => !h.is_active).length;

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 animate-spin text-[#3B6D11]" />
        <p className="mt-4 text-sm text-gray-400">Loading your fleet…</p>
      </div>
    );
  }

  return (
    <div className='flex-grow p-4 md:p-8 bg-[url("/paddy-bg-soft2.jpeg")]'>
      <div className="max-w-2xl mx-auto space-y-5">

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-white/60 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">My harvesters</h1>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {activeCount} active · {inactiveCount} inactive
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push("/en/dashboard/harvesters/new")}
            className="flex items-center gap-2 bg-[#3B6D11] text-[#EAF3DE] px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2f5a0e] transition shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add harvester
          </button>
        </div>

        {/* ── Search & filter bar — always visible ─────────────────────────── */}
        <div className="bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl shadow-sm p-3 space-y-3">

          {/* Search input */}
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, model, brand or district…"
              className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
            />
            {/* Clear button — only shown when something is typed */}
            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Checkbox + result summary row */}
          <div className="flex items-center justify-between px-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div
                onClick={() => setShowInactive((p) => !p)}
                className={`w-4 h-4 rounded border flex items-center justify-center transition-colors cursor-pointer ${
                  showInactive
                    ? "bg-[#3B6D11] border-[#3B6D11]"
                    : "border-gray-300 bg-white"
                }`}
              >
                {showInactive && (
                  <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                    <path d="M1 3l2.5 2.5L8 1" stroke="#EAF3DE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <span className="text-xs text-gray-600">
                Show inactive harvesters
                {inactiveCount > 0 && (
                  <span className="ml-1.5 text-[10px] bg-gray-100 text-gray-500 rounded-full px-1.5 py-0.5">
                    {inactiveCount}
                  </span>
                )}
              </span>
            </label>

            {/* Live result count */}
            <span className="text-[11px] text-gray-400">
              {filtered.length} of {harvesters.length} shown
            </span>
          </div>
        </div>

        {/* ── Error banner ──────────────────────────────────────────────────── */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* ── Harvester grid ────────────────────────────────────────────────── */}
        <div className="grid gap-4">
          {filtered.length > 0 ? (
            filtered.map((harvester) => (
              <HarvesterListItem
                key={harvester.harvester_id}
                harvester={harvester}
                handleDelete={handleDelete}
              />
            ))
          ) : harvesters.length === 0 ? (
            // No harvesters at all
            <div className="text-center py-20 bg-white/80 rounded-2xl border border-gray-100">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
                <Tractor className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-base font-bold text-gray-900">No harvesters yet</h3>
              <p className="text-sm text-gray-400 max-w-xs mx-auto mt-2">
                Add your first machine to start receiving booking requests.
              </p>
              <button
                onClick={() => router.push("/en/dashboard/harvesters/new")}
                className="mt-4 inline-flex items-center gap-2 bg-[#3B6D11] text-[#EAF3DE] px-4 py-2 rounded-xl text-sm font-medium"
              >
                <Plus size={15} /> Add first harvester
              </button>
            </div>
          ) : (
            // Harvesters exist but none match the filter
            <div className="text-center py-14 bg-white/80 rounded-2xl border border-gray-100">
              <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
                <Search className="w-5 h-5 text-gray-300" />
              </div>
              <h3 className="text-sm font-bold text-gray-900">No results for &quot;{search}&quot;</h3>
              <p className="text-xs text-gray-400 mt-1">
                Try a different name, brand, or district.
              </p>
              <button
                onClick={() => { setSearch(""); setShowInactive(false); }}
                className="mt-3 text-xs text-[#3B6D11] font-medium underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default HarvesterList;