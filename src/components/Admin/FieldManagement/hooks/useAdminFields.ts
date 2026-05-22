/*
  AdminFieldList.tsx       ← orchestrator
  FieldTable.tsx           ← table + pagination
  FieldFilters.tsx         ← search bar
  FieldStatCards.tsx       ← summary tiles
  hooks/useAdminFields.ts  ← fetch + filter + sort + page logic*/

  "use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import api from "@/services/api";
import toast from "react-hot-toast";
import { Field } from "@/types/field";

export type SortKey = "field_name" | "calculated_area_acres" | "created_at";

const PAGE_SIZE = 10;

export function useAdminFields() {
  const [fields, setFields]   = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch]   = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage]       = useState(1);

  const fetchFields = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<Field[]>("/fields");
      setFields(res.data);
    } catch {
      toast.error("Failed to load field data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFields(); }, [fetchFields]);
  useEffect(() => { setPage(1); }, [search, sortKey, sortAsc]);

  const handleDelete = async (fieldId: string) => {
    if (!confirm("Are you sure you want to delete this field? This cannot be undone.")) return;
    try {
      await api.delete(`/fields/${fieldId}`);
      setFields((prev) => prev.filter((f) => f.field_id !== fieldId));
      toast.success("Field deleted");
    } catch {
      toast.error("Failed to delete field");
    }
  };

  const filtered = useMemo(() => {
    let result = [...fields];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (f) =>
          f.field_name.toLowerCase().includes(q)                          ||
          f.farmer?.UserProfile.first_name?.toLowerCase().includes(q)     ||
          f.farmer?.UserProfile.last_name?.toLowerCase().includes(q)      ||
          f.farmer?.email?.toLowerCase().includes(q)                      ||
          f.farmer?.UserProfile.city?.toLowerCase().includes(q)           ||
          `${f.farmer?.UserProfile.first_name} ${f.farmer?.UserProfile.last_name}`
            .toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      if (sortKey === "calculated_area_acres") {
        const diff = Number(a.calculated_area_acres) - Number(b.calculated_area_acres);
        return sortAsc ? diff : -diff;
      }
      const av = String(a[sortKey] ?? "");
      const bv = String(b[sortKey] ?? "");
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });

    return result;
  }, [fields, search, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((p) => !p);
    else { setSortKey(key); setSortAsc(true); }
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalAcres = fields.reduce(
    (sum, f) => sum + Number(f.calculated_area_acres), 0
  );

  const stats = {
    total:     fields.length,
    totalAcres: totalAcres.toFixed(2),
    avgAcres:  fields.length
      ? (totalAcres / fields.length).toFixed(2)
      : "0.00",
    results:   filtered.length,
  };

  return {
    loading, paginated, filtered, stats,
    page, totalPages, PAGE_SIZE,
    search, setSearch,
    sortKey, sortAsc, toggleSort,
    setPage, handleDelete,
  };
}