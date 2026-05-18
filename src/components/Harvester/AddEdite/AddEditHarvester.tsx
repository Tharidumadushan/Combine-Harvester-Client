"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useHarvesterForm } from "./Common/useHarvesterForm";
import { BasicInfoSection } from "./Sections/BasicInfosection";
import { SpecsSection } from "./Sections/SpecsSection";
import { OperationsSection } from "./Sections/OperationsSection";
import { LocationSection } from "./Sections/LocationSection";

interface Props {
  harvesterId?: string;
  isEdit?: boolean;
}

// Step definitions — each maps to a section component and the keys it owns
const STEPS = [
  { label: "Basic info",      id: 0 },
  { label: "Specifications",  id: 1 },
  { label: "Operations",      id: 2 },
  { label: "Location",        id: 3 },
] as const;

export default function AddEditHarvester({ harvesterId, isEdit = false }: Props) {
  const router = useRouter();
  const {form, errors, loading, saving, step,
    setField, toggleCrop, fetchHarvester, handleSubmit, setStep,} = useHarvesterForm(harvesterId, isEdit);

  // Fetch existing data in edit mode
  useEffect(() => { if (isEdit && harvesterId) fetchHarvester(); }, []);

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#3B6D11]" />
      </div>
    );
  }

  const isLastStep = step === STEPS.length - 1;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-5">

      {/* Page header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {isEdit ? "Update harvester" : "Add harvester"}
          </h1>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Manage your harvesting machinery fleet
          </p>
        </div>
      </div>

      {/* Step nav pills — scrollable on mobile */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {STEPS.map(({ label, id }) => (
          <button
            key={id}
            onClick={() => setStep(id)}
            className={`shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full border transition-colors ${
              id === step
                ? "bg-[#3B6D11] text-[#EAF3DE] border-[#3B6D11]"
                : id < step
                  ? "bg-[#EAF3DE] text-[#27500A] border-[#C0DD97]"
                  : "border-gray-200 text-gray-400"
            }`}
          >
            {id < step ? "✓ " : `${id + 1}. `}{label}
          </button>
        ))}
      </div>

      {/* Section panels — only current step is shown */}
      {step === 0 && (
        <BasicInfoSection form={form} errors={errors} onChange={setField} />
      )}
      {step === 1 && (
        <SpecsSection form={form} errors={errors} onChange={setField} />
      )}
      {step === 2 && (
        <OperationsSection
          form={form} errors={errors}
          onChange={setField} onToggleCrop={toggleCrop}
        />
      )}
      {step === 3 && (
        <LocationSection form={form} errors={errors} onChange={setField} />
      )}

      {/* Sticky bottom bar */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 -mx-4 px-4 py-3 flex gap-2">
        <button
          onClick={() => step > 0 ? setStep(step - 1) : router.back()}
          className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          {step === 0 ? "Cancel" : "Back"}
        </button>
        <button
          onClick={isLastStep ? handleSubmit : () => setStep(step + 1)}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] disabled:opacity-50 transition-colors"
        >
          {saving ? (
            <><Loader2 size={14} className="animate-spin" /> Saving…</>
          ) : isLastStep ? (
            <>{isEdit ? "Save changes" : "Register machine"}</>
          ) : (
            <>Continue →</>
          )}
        </button>
      </div>

    </div>
  );
}