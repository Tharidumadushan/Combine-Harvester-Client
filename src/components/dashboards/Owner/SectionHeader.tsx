import React from "react";

// Section header with optional "View all" link
const SectionHeader: React.FC<{
  title: string;
  action?: { label: string; onClick: () => void };
}> = ({ title, action }) => (
  <div className="flex items-center justify-between mb-2">
    <p className="text-[14px] font-bold font-medium uppercase tracking-widest">{title}</p>
    {action && (
      <button
        onClick={action.onClick}
        className="text-[10px] font-medium text-[#3B6D11] hover:underline"
      >
        {action.label}
      </button>
    )}
  </div>
);

export default SectionHeader;