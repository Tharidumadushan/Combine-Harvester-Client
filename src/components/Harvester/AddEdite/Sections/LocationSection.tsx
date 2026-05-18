import { MapPin, Info } from "lucide-react";
import { FormErrors, HarvesterFormData } from "../Common/harvesterForm";
import { FormField, inputClass, SectionCard, Toggle } from "../Common/FormPrimitives";
import { SRI_LANKA_DISTRICTS } from "../Common/sriLankaDistricts";
import { MapPicker } from "./MapPicker";

interface Props {
  form: HarvesterFormData;
  errors: FormErrors;
  onChange: <K extends keyof HarvesterFormData>(key: K) => (v: HarvesterFormData[K]) => void;
}



export const LocationSection: React.FC<Props> = ({ form, errors, onChange }) => (
  <>
    <SectionCard icon={<MapPin size={13} />} title="Location & service area">

      <FormField label="Current district" required error={errors.current_district}>
        <select
          value={form.current_district}
          onChange={(e) => onChange("current_district")(e.target.value as never)}
          className={inputClass(!!errors.current_district) + " appearance-none"}
        >
          <option value="">Select district…</option>
          {SRI_LANKA_DISTRICTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </FormField>

      <FormField label="Service radius (km)" hint="Maximum distance you'll travel for a booking">
        <input
          type="number"
          placeholder="50"
          value={form.service_radius_km}
          onChange={(e) => onChange("service_radius_km")(e.target.value ? Number(e.target.value) : "")}
          className={inputClass(false)}
        />
      </FormField>

      <FormField label="Home location">
        <MapPicker
          label="Tap to set home location"
          sub="Where the machine is based"
          value={form.home_location}
          onChange={onChange("home_location")}
        />
      </FormField>

      <FormField label="Current location">
        <MapPicker
          label="Tap to pin current location"
          sub="Where the machine is right now"
          value={form.current_location}
          onChange={onChange("current_location")}
        />
      </FormField>

      <Toggle
        label="Enable live tracking"
        sub="Farmers can see real-time machine location"
        checked={form.live_tracking_enabled}
        onChange={onChange("live_tracking_enabled")}
      />
    </SectionCard>

    {/* Pricing & availability deferred notice */}
    <div className="bg-[#EAF3DE] border border-[#C0DD97] rounded-xl p-3 flex items-start gap-2.5 mt-3">
      <Info size={15} className="text-[#3B6D11] shrink-0 mt-0.5" />
      <div>
        <p className="text-xs font-medium text-[#27500A]">Pricing &amp; availability</p>
        <p className="text-[11px] text-[#27500A]/80 mt-0.5 leading-relaxed">
          You can set pricing models (per acre / per hour) and define time slot availability
          after saving the harvester from the management page.
        </p>
      </div>
    </div>
  </>
);