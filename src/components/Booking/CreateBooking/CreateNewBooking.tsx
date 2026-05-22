// CreateNewBooking.tsx — orchestrator
"use client";
import React, { useEffect, useState } from "react";
import api from "@/services/api";
import { Harvester } from "@/types/harvester";
import { Field } from "@/types/field";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { BookingSelection, AdditionalCharge } from "./bookingTypes";
import BookingStepIndicator from "./BookingStepIndicator";
import Step1SelectDetails from "./Step1SelectDetails";
import Step2ReviewConfirm from "./Step2ReviewConfirm";
import Step3Receipt from "./Step3Receipt";

//  Additional charges
const ADDITIONAL_CHARGES: AdditionalCharge[] = [
  { id: "ac1", label: "Transport fee", amount: 1500 },
  { id: "ac2", label: "Operator allowance", amount: 800 },
];

interface Props { HarvesterId: string; }

const CreateNewBooking: React.FC<Props> = ({ HarvesterId }) => {
  const [loading, setLoading] = useState(true);
  const [harvester, setHarvester] = useState<Harvester & { owner_name?: string; current_location?: string; location_updated_at?: string } | null>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [createdAt, setCreatedAt] = useState("");

  const [selection, setSelection] = useState<BookingSelection>({
    slot: null,
    field: null,
    pricingType: "PER_AREA",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hRes, fRes] = await Promise.all([
          api.get(`/harvesters/${HarvesterId}`),
          api.get<Field[]>("/fields"),
        ]);
        setHarvester(hRes.data[0]);
        setFields(fRes.data);
      } catch {
        toast.error("Failed to load booking data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [HarvesterId]);

  const handleConfirm = async () => {
    if (!selection.slot || !selection.field || !harvester) return;
    const pricing = harvester.HarvesterPricings?.find((p) => p.rate_type === selection.pricingType);
    if (!pricing) { toast.error("Pricing not available for selected method"); return; }

    setIsSubmitting(true);
    try {
      const area = Number(selection.field.calculated_area_acres);
      const rate = parseFloat(pricing.price_per_unit);
      const base = selection.pricingType === "PER_AREA"
        ? rate * area
        : rate * (area / (Number(harvester.capacity) || 1));
      const addlTotal = ADDITIONAL_CHARGES.reduce((s, a) => s + a.amount, 0);

      const res = await api.post("/bookings", {
        harvester_id: HarvesterId,
        field_id: selection.field.field_id,
        pricing_id: pricing.pricing_id,
        booking_time_range: selection.slot.availability_range,
        time_slot_id: selection.slot.availability_id,
        calculated_cost: base + addlTotal,
        additional_charges: ADDITIONAL_CHARGES,
      });

      setBookingId(res.data?.booking_id ?? `BK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
      setCreatedAt(new Date().toISOString());
      toast.success("Booking request sent!");
      setStep(3);
    } catch {
      toast.error("Booking failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B6D11]" />
        <p className="mt-3 text-sm text-gray-400">Loading booking data...</p>
      </div>
    );
  }

  if (!harvester) return null;

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <BookingStepIndicator currentStep={step} />

      {step === 1 && (
        <Step1SelectDetails
          harvester={harvester}
          fields={fields}
          selection={selection}
          onSelectionChange={setSelection}
          onNext={() => setStep(2)}
        />
      )}
      {step === 2 && (
        <Step2ReviewConfirm
          harvester={harvester}
          selection={selection}
          additionalCharges={ADDITIONAL_CHARGES}
          onBack={() => setStep(1)}
          onConfirm={handleConfirm}
          isSubmitting={isSubmitting}
        />
      )}
      {step === 3 && (
        <Step3Receipt
          harvester={harvester}
          selection={selection}
          additionalCharges={ADDITIONAL_CHARGES}
          bookingId={bookingId}
          createdAt={createdAt}
        />
      )}
    </div>
  );
};

export default CreateNewBooking;