// Booking Summary
export interface BookingSummaryItem {
  booking_status: string;
  total: string;
}

// Booking Trends
export interface BookingTrendItem {
  date: string;
  total_bookings: string;
}

// Booking Lifecycle
export interface BookingLifecycleItem {
  status: string;
  count: string;
}

// Time-based demand
export interface TimeDemandItem {
  hour: string;
  total_bookings: string;
}

// Revenue total
export interface RevenueReport {
  total_revenue: string;
}

// Revenue trends
export interface RevenueTrendItem {
  date: string;
  daily_revenue: string;
}

// Pricing Analysis
export interface PricingAnalysisItem {
  rate_type: string;
  total_bookings: string;
  total_revenue: string;
}

// Harvester Utilization
export interface HarvesterUtilizationItem {
  harvester_id: string;
  total_bookings: string;
  Harvester: {
    model_name: string;
  };
}

// Harvester Performance
export interface HarvesterPerformanceItem {
  harvester_id: string;
  total_bookings: string;
  total_revenue: string;
  Harvester: {
    model_name: string;
  };
}

// Field Utilization
export interface FieldUtilizationItem {
  field_id: string;
  total_bookings: string;
  total_revenue: string;
  Field: {
    field_name: string;
    calculated_area_acres: string;
  };
}

// Availability vs Bookings
export interface AvailabilityVsBookings {
  total_availability_slots: number;
  total_bookings: number;
}

// Idle Harvesters
export interface IdleHarvesterItem {
  harvester_id: string;
  model_name: string;
  total_bookings: string;
}

// Farmer Activity
export interface FarmerActivityItem {
  farmer_id: string;
  total_bookings: string;
  total_spent: string;
  User: {
    email: string;
  };
}

// User Registration Trend
export interface UserRegistrationTrendItem {
  date: string;
  total_users: string;
}

// Active vs Inactive Users
export interface UserActivityStatusItem {
  is_active: boolean;
  total: string;
}

// Top Customers
export interface TopCustomerItem {
  farmer_id: string;
  total_spent: string;
  User: {
    email: string;
  };
}

// Geographic Report
export interface GeographicItem {
  field_id: string;
  total_bookings: string;
  Field: {
    field_name: string;
  };
}

// Notification Report
export interface NotificationItem {
  status: string;
  total: string;
}

// Dashboard Summary
export interface DashboardSummary {
  total_bookings: number;
  completed_bookings: number;
  total_revenue: number;
  total_users: number;
  total_harvesters: number;
}

