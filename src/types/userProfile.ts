export type Tab = "info" | "edit" | "security";

export interface ProfileForm {
  // Personal
  first_name:          string;
  last_name:           string;
  email:               string;
  phone_number:        string;
  business_name:       string;
  language_preference: string;

  // Address — now split into proper fields matching the DB
  address_line1:   string;
  address_line2:   string;
  city:            string;
  state_province:  string;
  postal_code:     string;
  country:         string;
}

export interface PasswordForm {
  current: string;
  next: string;
  confirm: string;
}

export type FormErrors<T> = Partial<Record<keyof T, string>>;