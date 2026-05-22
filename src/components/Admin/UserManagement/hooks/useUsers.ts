// components/Admin/UserManagement/hooks/useUsers.ts
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import api from "@/services/api";
import toast from "react-hot-toast";
import { AdminUserManagementResponse } from "@/types/userData";

export type RoleFilter   = "ALL" | "FARMER" | "HARVESTER_OWNER" | "SYSTEM_ADMIN";
export type StatusFilter = "ALL" | "active" | "inactive";
export type SortKey      = "email" | "role" | "created_at" | "first_name";

const PAGE_SIZE = 10;

export function useUsers() {
  const [users, setUsers]     = useState<AdminUserManagementResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter / sort / page state
  const [search, setSearch]         = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortKey, setSortKey]       = useState<SortKey>("first_name");
  const [sortAsc, setSortAsc]       = useState(true);
  const [page, setPage]             = useState(1);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<AdminUserManagementResponse[]>("/users/all");
      setUsers(res.data);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [search, roleFilter, statusFilter, sortKey, sortAsc]);

  // Toggle a user's is_active state
  const toggleActive = async (userId: string, currentState: boolean) => {
    try {
      await api.patch(`/users/${userId}/status`, { is_active: !currentState });
      setUsers((prev) =>
        prev.map((u) =>
          u.user_id === userId ? { ...u, is_active: !currentState } : u
        )
      );
      toast.success(currentState ? "User disabled" : "User enabled");
    } catch {
      toast.error("Failed to update user status");
    }
  };

  // Filtered + sorted + paginated
  const filtered = useMemo(() => {
    let result = [...users];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          `${u.UserProfile.first_name} ${u.UserProfile.last_name}`.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.UserProfile.city?.toLowerCase().includes(q) ||
          u.phone_number?.includes(q)
      );
    }

    if (roleFilter !== "ALL") {
      result = result.filter((u) => u.role === roleFilter);
    }

    if (statusFilter === "active")   result = result.filter((u) => u.is_active);
    if (statusFilter === "inactive") result = result.filter((u) => !u.is_active);

    result.sort((a, b) => {
      let av: string, bv: string;
      if (sortKey === "first_name") {
        av = `${a.UserProfile.first_name} ${a.UserProfile.last_name}`;
        bv = `${b.UserProfile.first_name} ${b.UserProfile.last_name}`;
      } else if (sortKey === "email" || sortKey === "role") {
        av = a[sortKey]; bv = b[sortKey];
      } else {
        av = a.created_at ?? ""; bv = b.created_at ?? "";
      }
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });

    return result;
  }, [users, search, roleFilter, statusFilter, sortKey, sortAsc]);

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const stats = {
    total:    users.length,
    farmers:  users.filter((u) => u.role === "FARMER").length,
    owners:   users.filter((u) => u.role === "HARVESTER_OWNER").length,
    inactive: users.filter((u) => !u.is_active).length,
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((p) => !p);
    else { setSortKey(key); setSortAsc(true); }
  };

  return {
    loading, paginated, filtered, stats, page, totalPages, PAGE_SIZE,
    search, setSearch,
    roleFilter, setRoleFilter,
    statusFilter, setStatusFilter,
    sortKey, sortAsc, toggleSort,
    setPage, fetchUsers, toggleActive,
  };
}