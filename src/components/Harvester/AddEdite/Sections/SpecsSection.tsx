import { HarvesterFormData, FormErrors } from "../Common/harvesterForm";
import { FUEL_TYPES } from "../Common/harvesterOptions";
import { FormField, SectionCard, inputClass } from "../Common/FormPrimitives";
import { Gauge } from "lucide-react";

interface Props {
  form: HarvesterFormData;
  errors: FormErrors;
  onChange: <K extends keyof HarvesterFormData>(key: K) => (v: HarvesterFormData[K]) => void;
}

export const SpecsSection: React.FC<Props> = ({ form, errors, onChange }) => (
  <SectionCard icon={<Gauge size={13} />} title="Technical specifications">

    <div className="grid grid-cols-2 gap-3">
      <FormField label="Engine HP">
        <input type="number" placeholder="85"
          value={form.engine_hp}
          onChange={(e) => onChange("engine_hp")(e.target.value ? Number(e.target.value) : "")}
          className={inputClass(false)}
        />
      </FormField>
      <FormField label="Fuel type">
        <select
          value={form.fuel_type}
          onChange={(e) => onChange("fuel_type")(e.target.value as never)}
          className={inputClass(false) + " appearance-none"}
        >
          <option value="">Select…</option>
          {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
        </select>
      </FormField>
    </div>

    <div className="grid grid-cols-2 gap-3">
      <FormField label="Acres / hour" required error={errors.acres_per_hour}>
        <input type="number" placeholder="1.8" step="0.1" min="0"
          value={form.acres_per_hour}
          onChange={(e) => onChange("acres_per_hour")(e.target.value ? Number(e.target.value) : "")}
          className={inputClass(!!errors.acres_per_hour)}
        />
      </FormField>
      <FormField label="Header width (ft)">
        <input type="number" placeholder="14.5" step="0.1"
          value={form.header_width_feet}
          onChange={(e) => onChange("header_width_feet")(e.target.value ? Number(e.target.value) : "")}
          className={inputClass(false)}
        />
      </FormField>
    </div>

    <div className="grid grid-cols-2 gap-3">
      <FormField label="Grain tank (L)">
        <input type="number" placeholder="3000"
          value={form.grain_tank_capacity_liters}
          onChange={(e) => onChange("grain_tank_capacity_liters")(e.target.value ? Number(e.target.value) : "")}
          className={inputClass(false)}
        />
      </FormField>
      <FormField label="Weight (kg)">
        <input type="number" placeholder="5200"
          value={form.machine_weight_kg}
          onChange={(e) => onChange("machine_weight_kg")(e.target.value ? Number(e.target.value) : "")}
          className={inputClass(false)}
        />
      </FormField>
    </div>

    <FormField label="Engine working hours" hint="Total odometer hours on the engine">
      <input type="number" placeholder="1200"
        value={form.engine_working_hours}
        onChange={(e) => onChange("engine_working_hours")(e.target.value ? Number(e.target.value) : "")}
        className={inputClass(false)}
      />
    </FormField>
  </SectionCard>
);