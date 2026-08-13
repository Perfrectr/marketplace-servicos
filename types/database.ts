export type UserRole = 'client' | 'professional';

export type ServiceStatus =
  | 'open'
  | 'quoted'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type QuoteStatus =
  | 'pending'
  | 'accepted'
  | 'rejected';

export interface Profile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  city?: string;
  state?: string;
  bio?: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  description?: string;
}

export interface Professional {
  id: string;
  name: string;
  avatar_url?: string;
  city?: string;
  state?: string;
  bio?: string;
  description?: string;
  experience_years?: number;
  hourly_rate?: number;
  service_radius?: number;
  verified?: boolean;
  rating?: number;
  total_reviews?: number;
  total_services?: number;
  available?: boolean;
}

export interface ServiceRequest {
  id: string;
  client_id: string;
  category_id?: string;
  professional_id?: string;
  title: string;
  description: string;
  city?: string;
  state?: string;
  address?: string;
  preferred_date?: string;
  preferred_time?: string;
  budget?: number;
  status: ServiceStatus;
  created_at: string;
}

export interface Quote {
  id: string;
  service_request_id: string;
  professional_id: string;
  amount: number;
  description?: string;
  estimated_days?: number;
  status: QuoteStatus;
  created_at: string;
}