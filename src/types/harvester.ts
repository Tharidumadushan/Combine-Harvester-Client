import { Booking } from "./booking";

export type RateType = 'PER_AREA' | 'PER_HOUR'; // Supported pricing models [cite: 215, 743]

export interface HarvesterPricing {
  is_active: unknown;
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
  active: boolean;
  availability_id: string;
  harvester_id: string;
  // Note: PostgreSQL ranges come back as an array of two objects
  availability_range: [AvailabilityPoint, AvailabilityPoint]; 
  created_at?: string;
}

// To ge the booking data of the slots in Available slot module
export interface HarvesterAvailability2 {
  availability_id:    string;
  harvester_id:       string;
  availability_range: [AvailabilityPoint, AvailabilityPoint];
  created_at?:        string;
  active?:            boolean;
  Bookings?:          Booking[]; // ← add this
}


export interface AutoSplitParams {
    is_auto_split?: boolean;
    split_hours?: number;
    day_active_start?: string;
    day_active_end?: string;
}

export interface GeoPoint {
  crs: {
    type: string;
    properties: { name: string };
  };
  type:        "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

export interface Harvester2 {
  home_location:     GeoPoint | null;
  current_location:  GeoPoint | null;
  location_updated_at: string | null; 

  // PRIMARY INFO
  harvester_name: string;
  harvester_id: string;
  owner_id: string;
  model_name: string;
  brand?: string | null;
  manufacture_year?: number | null;
  description?: string | null;

  // PERFORMANCE
  capacity: number;
  engine_hp?: number | null;
  fuel_type?: string | null;

  // PostgreSQL DECIMAL values may come as string
  header_width_feet?: number | string | null;
  acres_per_hour?: number | string | null;
  grain_tank_capacity_liters?: number | string | null;
  machine_weight_kg?: number | string | null;

  // AGRICULTURE SUPPORT
  supported_crops?: string[] | null;
  terrain_type?: string | null;

  // SERVICE / BOOKING
  transport_available?: boolean;
  operator_included?: boolean;
  current_district?: string | null;
  service_radius_km?: number | string | null;

  // MACHINE STATUS
  engine_working_hours?: number | null;
  is_active: boolean;

  // CONTACT / MEDIA
  contact_number?: string | null;
  thumbnail_url?: string | null;

  // TRUST / REVIEWS
  average_rating?: number | string | null;
  completed_jobs?: number | null;

  // TIMESTAMPS
  created_at?: string;
  updated_at?: string;

  // ============================================

  HarvesterPricings?: HarvesterPricing[];
  HarvesterAvailabilities?: HarvesterAvailability[];
}

export interface Harvester {
  // ── Identity ───────────────────────────────────────────────────────────────
  harvester_id:   string;
  owner_id:       string;
  harvester_name: string | null;

  // ── Basic info ─────────────────────────────────────────────────────────────
  model_name:     string;
  brand:          string | null;
  description:    string | null;
  manufacture_year: number | null;
  thumbnail_url:  string | null;
  contact_number: string | null;
  is_active:      boolean;

  // ── Machine specs ──────────────────────────────────────────────────────────
  capacity:                   string | null;  // kept as string — DB is varchar
  engine_hp:                  number | null;
  fuel_type:                  string | null;
  header_width_feet:          string | null;  // numeric comes back as string from pg
  acres_per_hour:             string | null;
  grain_tank_capacity_liters: string | null;
  machine_weight_kg:          string | null;
  engine_working_hours:       number | null;

  // ── Operations ─────────────────────────────────────────────────────────────
  supported_crops:    string[] | null;
  terrain_type:       string | null;
  transport_available: boolean;
  operator_included:  boolean;

  // ── Service area ───────────────────────────────────────────────────────────
  current_district:  string | null;
  service_radius_km: string | null;          // numeric → string from pg

  // ── Location — geography(Point,4326) comes back as GeoJSON ───────────────
  home_location:     GeoPoint | null;
  current_location:  GeoPoint | null;
  location_updated_at: string | null;        // timestamp → ISO string
  live_tracking_enabled: boolean;

  // ── Performance ────────────────────────────────────────────────────────────
  average_rating: string | null;             // numeric → string from pg
  completed_jobs: number;

  // ── Timestamps ─────────────────────────────────────────────────────────────
  created_at: string;
  updated_at: string;

  // ── Related data (included via Sequelize associations) ────────────────────
  HarvesterPricings?:      HarvesterPricing[];
  HarvesterAvailabilities?: HarvesterAvailability[];
}
