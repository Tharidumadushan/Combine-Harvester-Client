export type RateType = 'PER_AREA' | 'PER_HOUR'; // Supported pricing models [cite: 215, 743]

export interface HarvesterPricing {
  pricing_id: string;
  harvester_id: string;
  rate_type: RateType;
  price_per_unit: string;
  currency: string; // Default: 'LKR' [cite: 217]
}

export interface HarvesterAvailability {
  availability_id: string;
  harvester_id: string;
  start_time: string;
  end_time: string;
  availability_range: string; // TSTZRANGE format from PostgreSQL [cite: 180, 242]
}

export interface Harvester {
  harvester_id: string;
  owner_id: string;
  model_name: string;
  description: string;
  capacity: string; // e.g., "1.5 acres/hr" [cite: 196]
  is_active: boolean;
  HarvesterPricings?: HarvesterPricing[];
  HarvesterAvailabilities?: HarvesterAvailability[];
}