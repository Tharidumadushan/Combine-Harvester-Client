// components/Harvester/Availability/hooks/useAvailability.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/services/api";
import toast from "react-hot-toast";
import { HarvesterAvailability } from "@/types/harvester";

export function useAvailability(harvesterId: string) {
  const [slots, setSlots]     = useState<HarvesterAvailability[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Fetch all slots for this harvester ────────────────────────────────────
  const fetchSlots = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<HarvesterAvailability[]>(`/availability/${harvesterId}`);
      setSlots(res.data);
    } catch {
      toast.error("Failed to load availability slots");
    } finally {
      setLoading(false);
    }
  }, [harvesterId]);

  useEffect(() => { fetchSlots(); }, [fetchSlots]);

  // ── Delete a slot permanently ─────────────────────────────────────────────
  const deleteSlot = async (availabilityId: string) => {
    try {
      await api.delete(`/availability/${harvesterId}/${availabilityId}`);
      // Optimistically remove from local state
      setSlots((prev) => prev.filter((s) => s.availability_id !== availabilityId));
      toast.success("Slot deleted");
    } catch {
      toast.error("Failed to delete slot");
    }
  };

  // ── Toggle active/inactive ────────────────────────────────────────────────
  const toggleSlot = async (availabilityId: string, active: boolean) => {
    try {
      await api.patch(`/availability/${harvesterId}/${availabilityId}`,{ active });
      // Optimistically update local state
      setSlots((prev) =>
        prev.map((s) =>
          s.availability_id === availabilityId ? { ...s, active } : s
        )
      );
      toast.success(active ? "Slot enabled" : "Slot disabled");
    } catch {
      toast.error("Failed to update slot");
    }
  };

  return { slots, loading, fetchSlots, deleteSlot, toggleSlot };
}