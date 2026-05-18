"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/services/api";
import toast from "react-hot-toast";
import { HarvesterPricing } from "@/types/pricing";

export function usePricing(harvesterId: string) {
  const [pricings, setPricings] = useState<HarvesterPricing[]>([]);
  const [loading, setLoading]   = useState(true);

  const fetchPricings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<HarvesterPricing[]>(`/pricing/${harvesterId}`);
      setPricings(res.data);
    } catch {
      toast.error("Failed to load pricing data");
    } finally {
      setLoading(false);
    }
  }, [harvesterId]);

  useEffect(() => { fetchPricings(); }, [fetchPricings]);

  // ── Delete ────────────────────────────────────────────────────────────────
  const deletePricing = async (pricingId: string) => {
    try {
      await api.delete(`/pricing/${harvesterId}/${pricingId}`);
      setPricings((prev) => prev.filter((p) => p.pricing_id !== pricingId));
      toast.success("Pricing deleted");
    } catch {
      toast.error("Failed to delete pricing");
    }
  };

  // ── Activate — backend will deactivate all others of same type ────────────
  const activatePricing = async (pricingId: string) => {
    try {
      await api.patch(`/pricing/${harvesterId}/${pricingId}/activate`);
      // Reflect new active state locally without a full refetch
      setPricings((prev) =>
        prev.map((p) => {
          if (p.pricing_id === pricingId) return { ...p, is_active: true };
          // Deactivate all others of the same rate_type
          const target = prev.find((x) => x.pricing_id === pricingId);
          if (target && p.rate_type === target.rate_type) {
            return { ...p, is_active: false };
          }
          return p;
        })
      );
      toast.success("Pricing activated");
    } catch {
      toast.error("Failed to activate pricing");
    }
  };

  // ── Deactivate ────────────────────────────────────────────────────────────
  const deactivatePricing = async (pricingId: string) => {
    try {
      await api.patch(`/pricing/${harvesterId}/${pricingId}/deactivate`);
      setPricings((prev) =>
        prev.map((p) =>
          p.pricing_id === pricingId ? { ...p, is_active: false } : p
        )
      );
      toast.success("Pricing deactivated");
    } catch {
      toast.error("Failed to deactivate pricing");
    }
  };

  return {
    pricings, loading,
    fetchPricings, deletePricing,
    activatePricing, deactivatePricing,
  };
}