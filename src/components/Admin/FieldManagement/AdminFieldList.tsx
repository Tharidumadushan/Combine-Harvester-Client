"use client";

import { Loader2 } from "lucide-react";
import { useAdminFields }   from "./hooks/useAdminFields";
import { FieldStatCards }   from "./FieldStatCards";
import { FieldFilters }     from "./FieldFilters";
import { FieldTable }       from "./FieldTable";

const AdminFieldList: React.FC = () => {
  const {
    loading, paginated, filtered, stats,
    page, totalPages, PAGE_SIZE,
    search, setSearch,
    sortKey, sortAsc, toggleSort,
    setPage, handleDelete,
  } = useAdminFields();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-[#3B6D11]" />
        <p className="mt-4 text-xs text-gray-400">Loading field directory…</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-4">

      <div>
        <h1 className="text-xl font-medium text-gray-900">Field directory</h1>
        <p className="text-[11px] text-gray-400 mt-0.5">
          View and manage all registered paddy fields on the platform
        </p>
      </div>

      <FieldStatCards {...stats} />

      <FieldFilters
        search={search}
        onSearch={setSearch}
        total={filtered.length}
      />

      <FieldTable
        fields={paginated}
        sortKey={sortKey}      sortAsc={sortAsc}    onSort={toggleSort}
        onDelete={handleDelete}
        page={page}            totalPages={totalPages}
        pageSize={PAGE_SIZE}   totalFiltered={filtered.length}
        onPage={setPage}
      />
    </div>
  );
};

export default AdminFieldList;