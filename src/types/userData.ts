export type UserRole = 'FARMER' | 'HARVESTER_OWNER' | 'SYSTEM_ADMIN';

export interface UserProfile {
  first_name:          string;
  last_name:           string;
  email:               string;
  phone_number:        string;
  business_name:       string;
  language_preference: string;
  address_line1:   string;
  address_line2:   string;
  city:            string;
  state_province:  string;
  postal_code:     string;
  country:         string;
}

export interface UserResponse {
  email: string;
  phone_number: string;
  role: UserRole;
  language_preference: string;
  UserProfile: UserProfile;
}

export interface UserManagementResponse {
  user_id:string;
  email: string;
  phone_number: string;
  role: UserRole;
  language_preference: string;
  UserProfile: UserProfile;
}

export interface AdminUserManagementResponse {
  is_active: boolean;
  created_at: string;
  user_id:string;
  email: string;
  phone_number: string;
  role: UserRole;
  language_preference: string;
  UserProfile: UserProfile;
}

export interface User {
  id: string; // UUID [cite: 84]
  email: string;
  phone_number: string;
  role: UserRole;
  language_preference: 'en' | 'si' | 'ta'; // Supports multi-language [cite: 129, 796]
  UserProfile: UserProfile;
  created_at: string;
}

export interface Address {
  address_line1:string;
  address_line2:string;
  city:string;
  state_province:string;
  postal_code:string;
  country: string
}

export interface RegisterFormData {
  email: string;
  phone_number: string;
  password: string;
  role: UserRole | null;
  first_name: string;
  last_name: string;
  business_name: string;
  address_line1:string;
  address_line2:string;
  city:string;
  state_province:string;
  postal_code:string;
  country: string
}