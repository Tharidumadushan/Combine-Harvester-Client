export type RateType = 'PER_AREA' | 'PER_HOUR'; // Supported pricing models [cite: 215, 743]

export interface HarvesterPricing {
  pricing_id: string;
  harvester_id: string;
  rate_type: RateType;
  price_per_unit: string;
  currency: string; // Default: 'LKR' [cite: 217]
}

export interface AvailabilityPoint {
  value: string; // The ISO date string
  inclusive: boolean;
}

export interface HarvesterAvailability {
  availability_id: string;
  harvester_id: string;
  // Note: PostgreSQL ranges come back as an array of two objects
  availability_range: [AvailabilityPoint, AvailabilityPoint]; 
  created_at?: string;
}

export interface Harvester {
  harvester_id: string;
  owner_id: string;
  model_name: string;
  description: string;
  capacity: number; // e.g., "1.5 acres/hr"
  is_active: boolean;
  HarvesterPricings?: HarvesterPricing[];
  HarvesterAvailabilities?: HarvesterAvailability[];
}

export interface AutoSplitParams {
    is_auto_split?: boolean;
    split_hours?: number;
    day_active_start?: string;
    day_active_end?: string;
}