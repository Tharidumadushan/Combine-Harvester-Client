
import { Info } from "lucide-react";
import { FormErrors, HarvesterFormData } from "../Common/harvesterForm";
import { FormField, inputClass, SectionCard, Toggle } from "../Common/FormPrimitives";

interface Props {
  form: HarvesterFormData;
  errors: FormErrors;
  onChange: <K extends keyof HarvesterFormData>(key: K) => (v: HarvesterFormData[K]) => void;
}

export const BasicInfoSection: React.FC<Props> = ({ form, errors, onChange }) => {
  const hasPricing = (form.HarvesterPricings?.length ?? 0) > 0;
  const hasAvailability = (form.HarvesterAvailabilities?.length ?? 0) > 0;
  const canActivate = hasPricing && hasAvailability;
  console.log(form)

  return (
    <SectionCard icon={<Info size={13} />} title="Basic information">

      <FormField label="Harvester name" required error={errors.harvester_name}>
        <input
          type="text"
          placeholder="e.g. Kamal's KUBOTA"
          value={form.harvester_name}
          onChange={(e) => onChange("harvester_name")(e.target.value)}
          className={inputClass(!!errors.harvester_name)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Brand" required error={errors.brand}>
          <input
            type="text"
            placeholder="e.g. KUBOTA"
            value={form.brand}
            onChange={(e) => onChange("brand")(e.target.value)}
            className={inputClass(!!errors.brand)}
          />
        </FormField>
        <FormField label="Model name" required error={errors.model_name}>
          <input
            type="text"
            placeholder="e.g. DC-70"
            value={form.model_name}
            onChange={(e) => onChange("model_name")(e.target.value)}
            className={inputClass(!!errors.model_name)}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Manufacture year">
          <input
            type="number"
            placeholder="2019"
            min={1990} max={new Date().getFullYear()}
            value={form.manufacture_year}
            onChange={(e) => onChange("manufacture_year")(e.target.value ? Number(e.target.value) : "")}
            className={inputClass(false)}
          />
        </FormField>
        <FormField label="Contact number" error={errors.contact_number} hint="+94 7X XXX XXXX">
          <input
            type="tel"
            placeholder="+94 77 000 0000"
            value={form.contact_number}
            onChange={(e) => onChange("contact_number")(e.target.value)}
            className={inputClass(!!errors.contact_number)}
          />
        </FormField>
      </div>

      <FormField label="Description & condition">
        <textarea
          rows={4}
          placeholder="Describe the machine's age, condition, and any special features…"
          value={form.description}
          onChange={(e) => onChange("description")(e.target.value)}
          className={inputClass(false) + " resize-none"}
        />
      </FormField>

      <Toggle
        label="Active listing"
        sub={
          canActivate
            ? "Visible to farmers for booking"
            : "Add pricing and availability to activate"
        }
        checked={canActivate ? form.is_active : false}
        onChange={onChange("is_active")}
        disabled={!canActivate}
      />

      {!canActivate && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5 flex items-start gap-2.5">
          <svg className="shrink-0 mt-0.5 text-amber-600" width="14" height="14"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round"
          >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <div>
            <p className="text-[11px] font-medium text-amber-700">Required before activating</p>
            <ul className="mt-1 space-y-0.5">
              <li className="text-[10px] text-amber-600 flex items-center gap-1.5">
                {hasPricing
                  ? <span className="text-[#3B6D11]">✓</span>
                  : <span className="text-amber-400">○</span>}
                Pricing method (per area or per hour)
              </li>
              <li className="text-[10px] text-amber-600 flex items-center gap-1.5">
                {hasAvailability
                  ? <span className="text-[#3B6D11]">✓</span>
                  : <span className="text-amber-400">○</span>}
                At least one availability slot
              </li>
            </ul>
          </div>
        </div>
      )}
    </SectionCard>)
};