import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import toast from "react-hot-toast";
import { FormErrors, HarvesterFormData, RequiredField } from "./harvesterForm";
import { CropType } from "./harvesterOptions";
// ── Default form state ──────────────────────────────────────────────────────
const DEFAULT_FORM: HarvesterFormData = {
  harvester_name: "", brand: "", model_name: "",
  manufacture_year: "", contact_number: "", description: "",
  is_active: true,
  engine_hp: "", fuel_type: "", acres_per_hour: "",
  header_width_feet: "", grain_tank_capacity_liters: "",
  machine_weight_kg: "", engine_working_hours: "",
  supported_crops: ["Paddy"], // Paddy pre-selected by default
  terrain_type: "", transport_available: false, operator_included: true,
  current_district: "", service_radius_km: "",
  home_location: null, current_location: null, live_tracking_enabled: false,
  HarvesterPricings: [],
  HarvesterAvailabilities: []
};

// ── Validation rules ────────────────────────────────────────────────────────
const REQUIRED_FIELDS: { key: RequiredField; label: string }[] = [
  { key: "harvester_name", label: "Harvester name"  },
  { key: "brand",          label: "Brand"            },
  { key: "model_name",     label: "Model name"       },
  { key: "acres_per_hour", label: "Acres per hour"   },
  { key: "current_district", label: "Current district" },
];

function validateForm(form: HarvesterFormData): FormErrors {
  const errors: FormErrors = {};

  REQUIRED_FIELDS.forEach(({ key, label }) => {
    const val = form[key];
    if (!val && val !== 0) errors[key] = `${label} is required`;
  });

  if (form.supported_crops.length === 0) {
    errors.supported_crops = "Select at least one crop";
  }

  // Phone format — optional but validated if provided
  if (form.contact_number && !/^(\+94|0)?[0-9\s]{9,13}$/.test(form.contact_number.replace(/\s/g, ""))) {
    errors.contact_number = "Enter a valid Sri Lankan phone number";
  }

  return errors;
}

// ── Hook ────────────────────────────────────────────────────────────────────
export function useHarvesterForm(harvesterId?: string, isEdit = false) {
  const router  = useRouter();
  const [form, setForm]       = useState<HarvesterFormData>(DEFAULT_FORM);
  const [errors, setErrors]   = useState<FormErrors>({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving]   = useState(false);
  const [step, setStep]       = useState(0);

  // ── Set a single field ────────────────────────────────────────────────────
  const setField = <K extends keyof HarvesterFormData>(key: K) =>
    (value: HarvesterFormData[K]) => {
      setForm((p) => ({ ...p, [key]: value }));
      if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined }));
    };

  // ── Toggle a crop in/out of the supported_crops array ────────────────────
  const toggleCrop = (crop: CropType) => {
    setForm((p) => ({
      ...p,
      supported_crops: p.supported_crops.includes(crop)
        ? p.supported_crops.filter((c) => c !== crop)
        : [...p.supported_crops, crop],
    }));
  };

  // ── Fetch existing harvester for edit mode ────────────────────────────────
  const fetchHarvester = useCallback(async () => {
    if (!harvesterId) return;
    setLoading(true);
    try {
      const res  = await api.get(`/harvesters/${harvesterId}`);
      const data = res.data[0];
      setForm({
        harvester_name:              data.harvester_name             ?? "",
        brand:                       data.brand                      ?? "",
        model_name:                  data.model_name                 ?? "",
        manufacture_year:            data.manufacture_year           ?? "",
        contact_number:              data.contact_number             ?? "",
        description:                 data.description                ?? "",
        is_active:                   data.is_active                  ?? true,
        engine_hp:                   data.engine_hp                  ?? "",
        fuel_type:                   data.fuel_type                  ?? "",
        acres_per_hour:              data.acres_per_hour             ?? "",
        header_width_feet:           data.header_width_feet          ?? "",
        grain_tank_capacity_liters:  data.grain_tank_capacity_liters ?? "",
        machine_weight_kg:           data.machine_weight_kg          ?? "",
        engine_working_hours:        data.engine_working_hours       ?? "",
        supported_crops:             data.supported_crops            ?? ["Paddy"],
        terrain_type:                data.terrain_type               ?? "",
        transport_available:         data.transport_available        ?? false,
        operator_included:           data.operator_included          ?? true,
        current_district:            data.current_district           ?? "",
        service_radius_km:           data.service_radius_km          ?? "",
        home_location:               data.home_location              ?? null,
        current_location:            data.current_location           ?? null,
        live_tracking_enabled:       data.live_tracking_enabled      ?? false,
        HarvesterAvailabilities: data.HarvesterAvailabilities,
        HarvesterPricings: data.HarvesterPricings
      });
    } catch {
      toast.error("Failed to load machine data");
      router.push("/en/dashboard/harvesters");
    } finally {
      setLoading(false);
    }
  }, [harvesterId, router]);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const errs = validateForm(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      // Jump to the first step that has an error
      const errorKeys = Object.keys(errs) as (keyof HarvesterFormData)[];
      const firstStep0 = ["harvester_name","brand","model_name","manufacture_year","contact_number","description","is_active"];
      const firstStep1 = ["engine_hp","fuel_type","acres_per_hour","header_width_feet","grain_tank_capacity_liters","machine_weight_kg","engine_working_hours"];
      const firstStep2 = ["supported_crops","terrain_type","transport_available","operator_included"];
      if (errorKeys.some((k) => firstStep0.includes(k))) setStep(0);
      else if (errorKeys.some((k) => firstStep1.includes(k))) setStep(1);
      else if (errorKeys.some((k) => firstStep2.includes(k))) setStep(2);
      else setStep(3);
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSaving(true);
    try {
      if (isEdit && harvesterId) {
        await api.put(`/harvesters/${harvesterId}`, form);
        toast.success("Harvester updated successfully");
      } else {
        await api.post("/harvesters", form);
        toast.success("Harvester added to fleet!");
      }
      router.push("/en/dashboard/harvesters");
      router.refresh();
    } catch {
      toast.error("Operation failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return {
    form, errors, loading, saving, step,
    setField, toggleCrop, fetchHarvester, handleSubmit, setStep,
  };
}