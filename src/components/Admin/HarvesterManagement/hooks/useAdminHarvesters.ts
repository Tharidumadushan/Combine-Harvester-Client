// components/Admin/HarvesterManagement/hooks/useAdminHarvesters.ts
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import api from "@/services/api";
import toast from "react-hot-toast";
import { Harvester } from "@/types/harvester";

export type StatusFilter = "ALL" | "active" | "inactive";
export type SortKey      = "harvester_name" | "model_name" | "created_at" | "average_rating";

const PAGE_SIZE = 10;

export function useAdminHarvesters() {
  const [harvesters, setHarvesters] = useState<Harvester[]>([]);
  const [loading, setLoading]       = useState(true);

  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortKey, setSortKey]           = useState<SortKey>("created_at");
  const [sortAsc, setSortAsc]           = useState(false);
  const [page, setPage]                 = useState(1);

  const fetchHarvesters = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<Harvester[]>("/Harvesters");
      setHarvesters(res.data);
    } catch {
      toast.error("Failed to load harvesters");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHarvesters(); }, [fetchHarvesters]);
  useEffect(() => { setPage(1); }, [search, statusFilter, sortKey, sortAsc]);

  const filtered = useMemo(() => {
    let result = [...harvesters];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (h) =>
          (h.harvester_name ?? h.model_name).toLowerCase().includes(q) ||
          h.model_name.toLowerCase().includes(q)                        ||
          h.brand?.toLowerCase().includes(q)                            ||
          h.current_district?.toLowerCase().includes(q)
      );
    }

    if (statusFilter === "active")   result = result.filter((h) => h.is_active);
    if (statusFilter === "inactive") result = result.filter((h) => !h.is_active);

    result.sort((a, b) => {
      let av: string, bv: string;
      if (sortKey === "average_rating") {
        const diff = Number(a.average_rating) - Number(b.average_rating);
        return sortAsc ? diff : -diff;
      }
      if (sortKey === "harvester_name") {
        av = (a.harvester_name ?? a.model_name).toLowerCase();
        bv = (b.harvester_name ?? b.model_name).toLowerCase();
      } else {
        av = String(a[sortKey] ?? "");
        bv = String(b[sortKey] ?? "");
      }
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });

    return result;
  }, [harvesters, search, statusFilter, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((p) => !p);
    else { setSortKey(key); setSortAsc(true); }
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const stats = {
    total:       harvesters.length,
    active:      harvesters.filter((h) => h.is_active).length,
    inactive:    harvesters.filter((h) => !h.is_active).length,
    avgRating:   harvesters.length
      ? (harvesters.reduce((s, h) => s + Number(h.average_rating ?? 0), 0) / harvesters.length).toFixed(1)
      : "—",
  };

  return {
    loading, paginated, filtered, stats,
    page, totalPages, PAGE_SIZE,
    search, setSearch,
    statusFilter, setStatusFilter,
    sortKey, sortAsc, toggleSort,
    setPage, fetchHarvesters,
  };
}