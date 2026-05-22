export interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: number[][][]; // [Longitude, Latitude] pairs
}

export interface Field {
  field_id: string;
  farmer_id: string;
  field_name: string;
  calculated_area_acres: number; // Stored as string/decimal for precision
  field_polygon: GeoJSONPolygon;
  created_at: string;
  updated_at: string;
  farmer?: FieldFarmer; // included when fetched by admin
}

// Used in Admin Field management
export interface FieldFarmer {
  email:        string;
  phone_number: string;
  role:         string;
  UserProfile: {
    first_name:    string;
    last_name:     string;
    business_name: string | null;
    city:          string | null;
  };
}
