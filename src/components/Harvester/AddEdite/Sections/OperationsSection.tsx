import { HarvesterFormData, FormErrors } from "../Common/harvesterForm";
import { SUPPORTED_CROPS, TERRAIN_TYPES } from "../Common/harvesterOptions";
import { CropType } from "../Common/harvesterOptions";
import { FormField, SectionCard, Toggle, inputClass } from "../Common/FormPrimitives";

interface Props {
  form: HarvesterFormData;
  errors: FormErrors;
  onChange: <K extends keyof HarvesterFormData>(key: K) => (v: HarvesterFormData[K]) => void;
  onToggleCrop: (crop: CropType) => void;
}

export const OperationsSection: React.FC<Props> = ({
  form, errors, onChange, onToggleCrop,
}) => (
  <SectionCard icon={<span>🌾</span>} title="Operations & service">

    <FormField label="Supported crops" required error={errors.supported_crops}>
      <div className="flex flex-wrap gap-2 mt-1">
        {SUPPORTED_CROPS.map((crop) => (
          <button
            key={crop}
            type="button"
            onClick={() => onToggleCrop(crop)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
              form.supported_crops.includes(crop)
                ? "bg-[#EAF3DE] border-[#C0DD97] text-[#27500A]"
                : "border-gray-200 text-gray-500 hover:border-gray-300"
            }`}
          >
            {crop}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-gray-400 mt-1.5">
        Select all crops this machine can harvest
      </p>
    </FormField>

    <FormField label="Terrain type">
      <select
        value={form.terrain_type}
        onChange={(e) => onChange("terrain_type")(e.target.value as never)}
        className={inputClass(false) + " appearance-none"}
      >
        <option value="">Select terrain…</option>
        {TERRAIN_TYPES.map((t) => <option key={t}>{t}</option>)}
      </select>
    </FormField>

    <Toggle
      label="Transport available"
      sub="Machine can be transported to the field"
      checked={form.transport_available}
      onChange={onChange("transport_available")}
    />
    <Toggle
      label="Operator included"
      sub="A trained operator comes with the machine"
      checked={form.operator_included}
      onChange={onChange("operator_included")}
    />
  </SectionCard>
);