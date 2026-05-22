// components/Admin/UserManagement/UserList.tsx
"use client";

import { Loader2 } from "lucide-react";
import { useUsers } from "./hooks/useUsers";
import { UserStatCards } from "./UserStatCards";
import { UserFilters }   from "./UserFilters";
import { UserTable }     from "./UserTable";

const AdminUserList: React.FC = () => {
  const {
    loading, paginated, filtered, stats,
    page, totalPages, PAGE_SIZE,
    search, setSearch,
    roleFilter, setRoleFilter,
    statusFilter, setStatusFilter,
    sortKey, sortAsc, toggleSort,
    setPage, toggleActive,
  } = useUsers();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-[#3B6D11]" />
        <p className="mt-4 text-xs text-gray-400">Loading users…</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-4">

      {/* Page heading */}
      <div>
        <h1 className="text-xl font-medium text-gray-900">User management</h1>
        <p className="text-[14px] text-gray-400 mt-0.5">
          View, edit, enable or disable all system users
        </p>
      </div>

      <UserStatCards {...stats} />

      <UserFilters
        search={search}        onSearch={setSearch}
        role={roleFilter}      onRole={setRoleFilter}
        status={statusFilter}  onStatus={setStatusFilter}
        totalShown={filtered.length}
      />

      <UserTable
        users={paginated}
        sortKey={sortKey}      sortAsc={sortAsc}    onSort={toggleSort}
        onToggle={toggleActive}
        page={page}            totalPages={totalPages}
        pageSize={PAGE_SIZE}   totalFiltered={filtered.length}
        onPage={setPage}
      />
    </div>
  );
};

export default AdminUserList;