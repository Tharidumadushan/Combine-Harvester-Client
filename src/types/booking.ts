import { Field } from "./field";
import { Harvester } from "./harvester";

export type BookingStatus = 
  | 'REQUESTED' 
  | 'CONFIRMED' 
  | 'REJECTED' 
  | 'CANCELLED_BY_FARMER'
  | 'CANCELLED_BY_OWNER'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLATION_REQUESTED'
  | 'CANCELLATION_APPROVED'; 

interface BookingTime {
    value: string;
    inclusive: boolean;
}

export interface Booking {
    booking_id: string;
    farmer_id: string;
    harvester_id: string;
    field_id: string;
    availability_id: string;
    booking_time_range: [BookingTime, BookingTime];
    booking_status: BookingStatus;
    calculated_cost: string;
    created_at: string;
}

export interface BookingWidget {
    booking_id: string;
    farmer_id: string;
    harvester_id: string;
    field_id: string;
    availability_id: string;
    booking_time_range: [BookingTime, BookingTime];
    booking_status: BookingStatus;
    calculated_cost: string;
    created_at: string;
    Harvester: Harvester;
    Field:Field;
}