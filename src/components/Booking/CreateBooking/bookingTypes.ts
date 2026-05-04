// bookingTypes.ts
import { Field } from "@/types/field";
import { HarvesterAvailability, RateType } from "@/types/harvester";

export interface BookingSelection {
  slot: HarvesterAvailability | null;
  field: Field | null;
  pricingType: RateType;
}

export interface AdditionalCharge {
  id: string;
  label: string;
  amount: number;
}

export interface CostBreakdown {
  label: string;
  value: string;
  isTotal?: boolean;
}