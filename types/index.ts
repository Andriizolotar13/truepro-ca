export type UserRole = 'client' | 'pro';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  business_name?: string | null;
  city: string;
  province: string;
  bio?: string | null;
  avatar_url?: string | null;
  categories: string[];
  hourly_rate_cad?: number | null;
  service_radius_km: number;
  is_verified: boolean;
  is_founding_pro?: boolean;
  portfolio_urls?: string[];
  created_at: string;
}

export type BudgetType = 'fixed' | 'hourly' | 'quote_needed';
export type JobUrgency = 'asap' | 'this_week' | 'flexible';
export type JobStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

export interface Job {
  id: string;
  client_id: string;
  title: string;
  category: string;
  description: string;
  city: string;
  province: string;
  postal_prefix?: string | null;
  budget_type: BudgetType;
  budget_cad?: number | null;
  urgency: JobUrgency;
  photo_urls?: string[];
  media_urls?: string[];
  status: JobStatus;
  selected_pro_id?: string | null;
  created_at: string;
  client?: Profile;
  selected_pro?: Profile;
}

export type QuoteStatus = 'pending' | 'accepted' | 'rejected';
export type PriceType = 'flat' | 'hourly' | 'estimate';

export interface Quote {
  id: string;
  job_id: string;
  pro_id: string;
  price_cad: number;
  price_type: PriceType;
  available_date: string;
  message: string;
  status: QuoteStatus;
  created_at: string;
  pro?: Profile;
  job?: Job;
}

export interface Review {
  id: string;
  job_id: string;
  client_id: string;
  pro_id: string;
  rating: number;
  comment: string;
  created_at: string;
  client?: Profile;
  pro?: Profile;
}

export type NotificationType = 'new_job' | 'new_quote' | 'quote_accepted' | 'job_completed';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export const CANADIAN_PROVINCES = [
  { code: 'ON', name: 'Ontario' },
  { code: 'BC', name: 'British Columbia' },
  { code: 'AB', name: 'Alberta' },
  { code: 'QC', name: 'Quebec' },
  { code: 'MB', name: 'Manitoba' },
  { code: 'NS', name: 'Nova Scotia' },
];

export const CANADIAN_CITIES_MAP: Record<string, string[]> = {
  ON: [
    'Toronto',
    'Mississauga',
    'Brampton',
    'Markham',
    'Vaughan',
    'Oakville',
    'Richmond Hill',
    'Burlington',
    'Hamilton',
    'Pickering',
    'Ajax',
    'Whitby',
    'Oshawa',
    'Ottawa',
  ],
  BC: ['Vancouver', 'Surrey', 'Burnaby', 'Richmond', 'Victoria'],
  AB: ['Calgary', 'Edmonton', 'Red Deer'],
  QC: ['Montreal', 'Quebec City', 'Laval'],
  MB: ['Winnipeg'],
  NS: ['Halifax'],
};

export const HANDYMAN_CATEGORIES = [
  'General Handyman',
  'Drywall & Painting',
  'Flooring & Tile',
  'Brick & Stone Masonry',
  'Minor Plumbing',
  'Minor Electrical',
  'Furniture Assembly',
  'Exterior & Seasonal',
  'Carpentry & Trim',
  'Doors & Windows',
  'Cleaning',

];
