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
}