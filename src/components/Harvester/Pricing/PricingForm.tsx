"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save, LayoutGrid, Clock, Info } from "lucide-react";
import api from "@/services/api";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HarvesterPricing, PricingFormData,
  PricingFormErrors, RateType,
} from "@/types/pricing";

interface Props {
  harvesterId: string;
  pricingId?:  string; // undefined = create mode
}

const DEFAULT_FORM: PricingFormData = {
  pricing_name:   "",
  rate_type:      "PER_AREA",
  price_per_unit: "",
  currency:       "LKR",
};

function validateForm(form: PricingFormData): PricingFormErrors {
  const errors: PricingFormErrors = {};
  if (!form.price_per_unit || isNaN(parseFloat(form.price_per_unit))) {
    errors.price_per_unit = "Enter a valid price";
  }
  if (parseFloat(form.price_per_unit) <= 0) {
    errors.price_per_unit = "Price must be greater than zero";
  }
  return errors;
}

function inputClass(hasError: boolean) {
  return `w-full border rounded-xl px-3 py-2.5 text-sm bg-gray-50 outline-none transition-all ${
    hasError
      ? "border-red-300 focus:ring-2 focus:ring-red-100"
      : "border-gray-200 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11]"
  }`;
}

const RATE_OPTIONS: { type: RateType; label: string; sub: string; icon: React.ReactNode }[] = [
  {
    type: "PER_AREA",
    label: "Per area",
    sub: "Charge per acre of paddy harvested",
    icon: <LayoutGrid size={15} />,
  },
  {
    type: "PER_HOUR",
    label: "Per hour",
    sub: "Charge per hour of machine operation",
    icon: <Clock size={15} />,
  },
];

export default function PricingForm({ harvesterId, pricingId }: Props) {
  const router   = useRouter();
  const isEdit   = !!pricingId;

  const [form, setForm]       = useState<PricingFormData>(DEFAULT_FORM);
  const [errors, setErrors]   = useState<PricingFormErrors>({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving]   = useState(false);

  // ── Fetch existing pricing in edit mode ───────────────────────────────────
  useEffect(() => {
    if (!isEdit || !pricingId) return;

    const fetchPricing = async () => {
      try {
        const res = await api.get<HarvesterPricing>(`/pricing/${harvesterId}/${pricingId}`);
        const data = res.data;
        setForm({
          pricing_name:   data.pricing_name ?? "",
          rate_type:      data.rate_type,
          price_per_unit: data.price_per_unit,
          currency:       data.currency,
        });
      } catch {
        toast.error("Failed to load pricing");
        router.back();
      } finally {
        setLoading(false);
      }
    };

    fetchPricing();
  }, [pricingId, harvesterId, isEdit, router]);

  // ── Field setter ──────────────────────────────────────────────────────────
  const setField = <K extends keyof PricingFormData>(
    key: K,
    value: PricingFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const errs = validateForm(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      if (isEdit && pricingId) {
        await api.put(`/pricing/${harvesterId}/${pricingId}`, form);
        toast.success("Pricing updated");
      } else {
        await api.post(`/pricing/${harvesterId}`, form);
        toast.success("Pricing created");
      }
      router.push(`/en/dashboard/harvesters/pricing/${harvesterId}`);
      router.refresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Failed to save pricing");
      } else {
        toast.error("Unexpected error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B6D11]" />
        <p className="mt-3 text-sm text-gray-400">Loading pricing…</p>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-[url('/paddy-bg-soft2.jpeg')] min-h-screen">
      <div className="max-w-2xl mx-auto space-y-5">

        {/* ── Top bar ──────────────────────────────────────────────────── */}
        <div className="px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {isEdit ? "Edit pricing" : "Add pricing"}
              </h1>
              <p className="text-[10px] text-gray-500 mt-0.5">
                {isEdit ? "Update this pricing method" : "Create a new pricing method"}
              </p>
            </div>
          </div>
        </div>

        <div className="px-4 pb-8 space-y-4">

          {/* ── Form card ────────────────────────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

            {/* Section header */}
            <div className="flex items-center gap-2 px-4 py-3 bg-[#3B6D11]">
              <LayoutGrid size={13} className="text-[#EAF3DE]" />
              <p className="text-xs font-medium text-[#EAF3DE]">Pricing details</p>
            </div>

            <div className="p-4 space-y-4">

              {/* Pricing name */}
              <div>
                <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  Pricing name
                  <span className="ml-1 normal-case font-normal text-gray-300">(optional)</span>
                </label>
                <input
                  type="text"
                  value={form.pricing_name}
                  onChange={(e) => setField("pricing_name", e.target.value)}
                  placeholder='e.g. "Peak season rate" or "Standard rate"'
                  className={inputClass(false)}
                />
                <p className="text-[10px] text-gray-400 mt-1.5">
                  A label to help you identify this pricing in the list
                </p>
              </div>

              {/* Rate type selector */}
              <div>
                <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  Rate type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {RATE_OPTIONS.map(({ type, label, sub, icon }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setField("rate_type", type)}
                      className={`flex flex-col items-start gap-1.5 p-3 rounded-xl border text-left transition-colors ${
                        form.rate_type === type
                          ? "bg-[#EAF3DE] border-[#3B6D11]"
                          : "bg-gray-50 border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <span className={form.rate_type === type ? "text-[#3B6D11]" : "text-gray-400"}>
                        {icon}
                      </span>
                      <span className={`text-xs font-medium ${
                        form.rate_type === type ? "text-[#27500A]" : "text-gray-700"
                      }`}>
                        {label}
                      </span>
                      <span className="text-[10px] text-gray-400 leading-tight">{sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price per unit */}
              <div>
                <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  Price per unit <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  {/* Currency prefix */}
                  <div className="bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-500 shrink-0">
                    LKR
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price_per_unit}
                    onChange={(e) => setField("price_per_unit", e.target.value)}
                    placeholder={
                      form.rate_type === "PER_AREA" ? "e.g. 12500" : "e.g. 3200"
                    }
                    className={inputClass(!!errors.price_per_unit)}
                  />
                  <div className="bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-500 shrink-0">
                    {form.rate_type === "PER_AREA" ? "/ acre" : "/ hr"}
                  </div>
                </div>
                {errors.price_per_unit && (
                  <p className="text-[10px] text-red-600 mt-1.5">{errors.price_per_unit}</p>
                )}
              </div>

              {/* Info notice about active state */}
              <div className="flex items-start gap-2.5 bg-[#EAF3DE] border border-[#C0DD97] rounded-xl px-3 py-2.5">
                <Info size={13} className="text-[#3B6D11] shrink-0 mt-0.5" />
                <p className="text-[11px] text-[#27500A] leading-relaxed">
                  {isEdit
                    ? "Saving changes does not change the active state of this pricing."
                    : "New pricings are created as inactive. Activate them from the pricing list after saving."}
                </p>
              </div>

            </div>
          </div>

          {/* ── Submit button ─────────────────────────────────────────────── */}
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] disabled:opacity-50 transition-colors shadow-sm"
          >
            {saving
              ? <><Loader2 size={14} className="animate-spin" /> Saving…</>
              : <><Save size={14} /> {isEdit ? "Save changes" : "Create pricing"}</>}
          </button>

        </div>
      </div>
    </div>
  );
}