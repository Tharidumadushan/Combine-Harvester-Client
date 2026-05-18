"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Loader2, Banknote, Search, X } from "lucide-react";
import { usePricing } from "./hooks/usePricing";
import { PricingCard } from "./PricingCard";
import { ActivateConfirmDialog } from "./ActivateConfirmDialog";
import { ConfirmDialog } from "../Availability/ConfirmDialog";
import { HarvesterPricing } from "@/types/pricing";

interface Props { harvesterId: string }

interface PendingActivate {
  pricing:     HarvesterPricing;
  conflicting: HarvesterPricing[];
}

interface PendingDelete {
  pricing: HarvesterPricing;
}

export default function PricingList({ harvesterId }: Props) {
  const router = useRouter();
  const {pricings, loading,deletePricing, activatePricing, deactivatePricing,} = usePricing(harvesterId);

  const [search, setSearch]               = useState("");
  const [pendingActivate, setPendingActivate] = useState<PendingActivate | null>(null);
  const [pendingDelete, setPendingDelete]     = useState<PendingDelete | null>(null);

  // ── Filtered pricings ─────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    if (!search.trim()) return pricings;
    const q = search.toLowerCase();
    return pricings.filter(
      (p) =>
        p.pricing_name?.toLowerCase().includes(q) ||
        p.rate_type.toLowerCase().includes(q) ||
        p.price_per_unit.includes(q)
    );
  }, [pricings, search]);

  const activeCount = pricings.filter((p) => p.is_active).length;

  // ── Activate flow ─────────────────────────────────────────────────────────
  const handleActivateClick = (pricing: HarvesterPricing) => {
    const conflicting = pricings.filter(
      (p) => p.rate_type === pricing.rate_type && p.is_active && p.pricing_id !== pricing.pricing_id);
    if (conflicting.length > 0) {
      // Show warning dialog before activating
      setPendingActivate({ pricing, conflicting });
    } else {
      activatePricing(pricing.pricing_id);
    }
  };

  const handleActivateConfirm = async () => {
    if (!pendingActivate) return;
    await activatePricing(pendingActivate.pricing.pricing_id);
    setPendingActivate(null);
  };

  // ── Delete flow ────────────────────────────────────────────────────────────
  const handleDeleteClick = (pricing: HarvesterPricing) => {
    setPendingDelete({ pricing });
  };

  const handleDeleteConfirm = async () => {
    if (!pendingDelete) return;
    await deletePricing(pendingDelete.pricing.pricing_id);
    setPendingDelete(null);
  };

  // ── Helper: does a given rate_type have any other active pricing? ──────────
  const hasConflict = (pricing: HarvesterPricing): boolean =>
    pricings.some(
      (p) =>
        p.rate_type === pricing.rate_type &&
        p.is_active &&
        p.pricing_id !== pricing.pricing_id
    );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B6D11]" />
        <p className="mt-3 text-sm text-gray-400">Loading pricing…</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex-grow bg-[url('/paddy-bg-soft2.jpeg')] min-h-screen">
        <div className="max-w-2xl mx-auto space-y-5">

          {/* ── Top bar ──────────────────────────────────────────────────── */}
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Pricing methods</h1>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {pricings.length} total · {activeCount} active
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                router.push(`/en/dashboard/harvesters/pricing/${harvesterId}/new`)
              }
              className="flex items-center gap-2 bg-[#3B6D11] text-[#EAF3DE] px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2f5a0e] transition shadow-sm"
            >
              <Plus size={12} /> Add pricing
            </button>
          </div>

          <div className="px-4 space-y-4">

            {/* ── Search bar — always visible ────────────────────────────── */}
            <div className="bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl shadow-sm p-3">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
                <Search size={14} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, rate type or price…"
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <p className="text-[11px] text-gray-400 mt-2 px-1">
                {filtered.length} of {pricings.length} shown
              </p>
            </div>

            {/* ── Pricing list ──────────────────────────────────────────── */}
            {filtered.length > 0 ? (
              <div className="space-y-3 pb-8">
                {filtered.map((pricing) => (
                  <PricingCard
                    key={pricing.pricing_id}
                    pricing={pricing}
                    harvesterId={harvesterId}
                    hasConflict={hasConflict(pricing)}
                    onActivate={() => handleActivateClick(pricing)}
                    onDeactivate={() => deactivatePricing(pricing.pricing_id)}
                    onDelete={() => handleDeleteClick(pricing)}
                  />
                ))}
              </div>
            ) : pricings.length === 0 ? (
              <div className="text-center py-16 bg-white/80 rounded-2xl border border-gray-100">
                <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
                  <Banknote size={22} className="text-gray-300" />
                </div>
                <p className="text-sm font-medium text-gray-700">No pricing yet</p>
                <p className="text-xs text-gray-400 mt-1 mb-4">
                  Add a per-area or per-hour pricing to start receiving bookings.
                </p>
                <button
                  onClick={() =>
                    router.push(`/en/dashboard/harvesters/pricing/${harvesterId}/new`)
                  }
                  className="inline-flex items-center gap-2 bg-[#3B6D11] text-[#EAF3DE] px-4 py-2 rounded-xl text-sm font-medium"
                >
                  <Plus size={14} /> Add first pricing
                </button>
              </div>
            ) : (
              <div className="text-center py-14 bg-white/80 rounded-2xl border border-gray-100">
                <Search size={20} className="text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700">No results for &quot;{search}&quot;</p>
                <button
                  onClick={() => setSearch("")}
                  className="mt-2 text-xs text-[#3B6D11] font-medium underline"
                >
                  Clear search
                </button>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* ── Activate confirm dialog ─────────────────────────────────────────── */}
      <ActivateConfirmDialog
        open={!!pendingActivate}
        pricing={pendingActivate?.pricing ?? null}
        conflicting={pendingActivate?.conflicting ?? []}
        onConfirm={handleActivateConfirm}
        onCancel={() => setPendingActivate(null)}
      />

      {/* ── Delete confirm dialog ───────────────────────────────────────────── */}
      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this pricing?"
        message={`"${pendingDelete?.pricing.pricing_name ?? `LKR ${pendingDelete?.pricing.price_per_unit}`}" will be permanently removed and cannot be recovered.`}
        confirmLabel="Delete pricing"
        confirmStyle="delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}