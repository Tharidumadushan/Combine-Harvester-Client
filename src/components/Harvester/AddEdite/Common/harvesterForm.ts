import { HarvesterAvailability, HarvesterPricing } from "@/types/harvester";
import { CropType, FuelType, TerrainType } from "./harvesterOptions";
import { SriLankaDistrict } from "./sriLankaDistricts";

// Shape of the form state — mirrors the DB columns
export interface HarvesterFormData {
  // ── Basic info ──────────────────────────────────────────────────────────────
  harvester_name:     string;
  brand:              string;
  model_name:         string;
  manufacture_year:   number | "";
  contact_number:     string;
  description:        string;
  is_active:          boolean;

  // ── Technical specs ─────────────────────────────────────────────────────────
  engine_hp:                number | "";
  fuel_type:                FuelType | "";
  acres_per_hour:           number | "";
  header_width_feet:        number | "";
  grain_tank_capacity_liters: number | "";
  machine_weight_kg:        number | "";
  engine_working_hours:     number | "";

  // ── Operations ──────────────────────────────────────────────────────────────
  supported_crops:      CropType[];
  terrain_type:         TerrainType | "";
  transport_available:  boolean;
  operator_included:    boolean;

  // ── Location ────────────────────────────────────────────────────────────────
  current_district:     SriLankaDistrict | "";
  service_radius_km:    number | "";
  home_location:        { lat: number; lng: number } | null;
  current_location:     { lat: number; lng: number } | null;
  live_tracking_enabled: boolean;

  //--------
  HarvesterPricings: HarvesterPricing[];
  HarvesterAvailabilities: HarvesterAvailability[];
}

// Fields that must pass validation before submitting
export type RequiredField = "harvester_name" | "brand" | "model_name" | "acres_per_hour" | "current_district";
export type FormErrors = Partial<Record<keyof HarvesterFormData, string>>;