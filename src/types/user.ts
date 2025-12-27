export type UserRole = 'FARMER' | 'HARVESTER_OWNER' | 'SYSTEM_ADMIN';

export interface UserProfile {
  first_name: string;
  last_name: string;
  business_name: string | null;
  address: string;
}

export interface UserResponse {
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