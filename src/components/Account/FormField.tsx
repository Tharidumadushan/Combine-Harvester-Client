// Form field with label, input, and inline error message
const FormField: React.FC<{
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}> = ({ label, required, hint, error, children }) => (
  <div className="mb-4">
    <label className="block text-[10px] font-medium text-gray-500 uppercase tracking-widest mb-1.5">
      {label}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {hint && !error && (
      <p className="text-[10px] text-gray-400 mt-1.5">{hint}</p>
    )}
    {error && (
      <p className="text-[10px] text-red-600 mt-1.5">{error}</p>
    )}
  </div>
);

export default FormField;