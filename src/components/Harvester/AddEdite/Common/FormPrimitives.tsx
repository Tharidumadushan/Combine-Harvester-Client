// Shared low-level UI building blocks used by every section

export function inputClass(hasError: boolean) {
  return `w-full border rounded-xl px-3 py-2.5 text-sm bg-gray-50 outline-none transition-all font-medium ${hasError
      ? "border-red-300 focus:ring-2 focus:ring-red-100"
      : "border-gray-200 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11]"
    }`;
}

export const FormField: React.FC<{
  label: string; required?: boolean;
  hint?: string; error?: string;
  children: React.ReactNode;
}> = ({ label, required, hint, error, children }) => (
  <div>
    <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
      {label}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {!error && hint && <p className="text-[10px] text-gray-400 mt-1.5">{hint}</p>}
    {error && <p className="text-[10px] text-red-600 mt-1.5">{error}</p>}
  </div>
);

export const Toggle: React.FC<{ label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; }> = (
  { label, sub, checked, onChange,disabled = false }) => (
  <div className={`flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 transition-opacity ${disabled ? "opacity-50" : ""
    }`}>
    <div>
      <p className="text-sm font-medium text-gray-900">{label}</p>
      {sub && <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>}
      {disabled && (
        <p className="text-[10px] text-amber-600 mt-0.5">Not available</p>
      )}
    </div>
    <label className={`relative inline-flex items-center ml-3 ${disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}>
      <input
        type="checkbox"
        className="sr-only peer"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <div className="w-10 h-6 bg-gray-200 rounded-full peer
        peer-checked:bg-[#3B6D11] transition-colors
        peer-disabled:bg-gray-100 peer-disabled:peer-checked:bg-gray-300
        after:content-[''] after:absolute after:top-[3px] after:left-[3px]
        after:bg-white after:rounded-full after:w-[18px] after:h-[18px]
        after:transition-all peer-checked:after:translate-x-4" />
    </label>
  </div>
);

export const SectionCard: React.FC<{
  icon: React.ReactNode; title: string; children: React.ReactNode;
}> = ({ icon, title, children }) => (
  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
    <div className="flex items-center gap-2 px-4 py-3 bg-[#3B6D11]">
      <span className="text-[#EAF3DE] opacity-80">{icon}</span>
      <p className="text-xs font-medium text-[#EAF3DE]">{title}</p>
    </div>
    <div className="p-4 flex flex-col gap-4">{children}</div>
  </div>
);