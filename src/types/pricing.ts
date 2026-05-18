export type RateType = "PER_AREA" | "PER_HOUR";
export type Currency = "LKR";

export interface HarvesterPricing {
  pricing_id:     string;
  harvester_id:   string;
  rate_type:      RateType;
  price_per_unit: string;
  currency:       Currency;
  pricing_name:   string | null;
  is_active:      boolean;
}

export interface PricingFormData {
  pricing_name:   string;
  rate_type:      RateType;
  price_per_unit: string;
  currency:       Currency;
}

export type PricingFormErrors = Partial<Record<keyof PricingFormData, string>>;

// What the activate endpoint returns when there are conflicts
export interface ActivateConflict {
  conflicting_pricing_id:   string;
  conflicting_pricing_name: string | null;
  rate_type:                RateType;
}