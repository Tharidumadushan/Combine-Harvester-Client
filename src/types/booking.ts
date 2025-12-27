export type BookingStatus = 
  | 'REQUESTED' 
  | 'CONFIRMED' 
  | 'REJECTED' 
  | 'CANCELLED_BY_FARMER' 
  | 'COMPLETED'; 

export interface Booking {
  booking_id: string;
  farmer_id: string;
  harvester_id: string;
  field_id: string;
  pricing_id: string;
  booking_status: BookingStatus;
  calculated_cost: string;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
  // Optional relations for UI display
  Harvester?: { model_name: string };
  Field?: { field_name: string };
}