export const FUEL_TYPES     = ["Diesel", "Petrol", "Electric"] as const;
export const TERRAIN_TYPES  = [
  "Flat paddy fields", "Hilly terrain", "Wetland / swamp", "Mixed terrain",
] as const;
export const SUPPORTED_CROPS = [
  "Paddy", "Maize", "Wheat", "Soya", "Sunflower", "Barley",
] as const;

export type FuelType    = typeof FUEL_TYPES[number];
export type TerrainType = typeof TERRAIN_TYPES[number];
export type CropType    = typeof SUPPORTED_CROPS[number];