// components/Admin/HarvesterManagement/AdminHarvesterList.tsx
"use client";

import { Loader2 } from "lucide-react";
import { useAdminHarvesters } from "./hooks/useAdminHarvesters";
import { HarvesterStatCards } from "./HarvesterStatCards";
import { HarvesterFilters }   from "./HarvesterFilters";
import { HarvesterTable }     from "./HarvesterTable";

const AdminHarvesterList: React.FC = () => {
  const {
    loading, paginated, filtered, stats,
    page, totalPages, PAGE_SIZE,
    search, setSearch,
    statusFilter, setStatusFilter,
    sortKey, sortAsc, toggleSort,
    setPage,
  } = useAdminHarvesters();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-[#3B6D11]" />
        <p className="mt-4 text-xs text-gray-400">Loading harvesters…</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-4">

      <div>
        <h1 className="text-xl font-medium text-gray-900">Harvester management</h1>
        <p className="text-[12px] text-gray-400 mt-0.5">
          View and edit all registered harvesters on the platform
        </p>
      </div>

      <HarvesterStatCards {...stats} />

      <HarvesterFilters
        search={search}       onSearch={setSearch}
        status={statusFilter} onStatus={setStatusFilter}
        total={filtered.length}
      />

      <HarvesterTable
        harvesters={paginated}
        sortKey={sortKey}      sortAsc={sortAsc}    onSort={toggleSort}
        page={page}            totalPages={totalPages}
        pageSize={PAGE_SIZE}   totalFiltered={filtered.length}
        onPage={setPage}
      />
    </div>
  );
};

export default AdminHarvesterList;