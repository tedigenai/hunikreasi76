export interface ProductService {
  id: string;
  title: string;
  description: string;
  price: string; // Store as string for flexibility (e.g., "Rp 1.000.000")
  image_url?: string; // Changed from imageUrl
  video_url?: string; // Changed from videoUrl
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  icon_name: string; // Lucide icon name (e.g., 'Paintbrush')
  created_at: string;
}

export interface PageContent {
  id: string;
  slug: 'home' | 'services' | 'contact' | 'portfolio';
  title: string;
  content: string; // Main editable text content
  created_at: string;
}

export interface OfficeLocation {
  id: string;
  name: string;
  address: string;
  google_maps_embed_url: string;
  description?: string;
  image_url?: string; // New field for office photo
  created_at: string;
}

export interface AppSetting {
  key: string;
  value: string;
  description: string;
  updated_at: string;
}

export interface NavigationLink {
  id: string: string;
  label: string;
  path: string;
  position: 'header' | 'footer';
  order_index: number;
  is_visible: boolean;
  created_at: string;
}

export type UserRole = 'super_admin' | 'admin' | 'partner' | 'user';

export interface UserProfile {
  id: string; // auth.users ID
  email: string;
  role: UserRole;
  created_at: string;
  last_sign_in_at: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  description: string;
  image_url: string;
  link_path: string;
  order_index: number;
  is_visible: boolean;
  created_at: string;
}

export interface SocialMediaLink {
  id: string;
  platform_name: string;
  url: string;
  icon_name: string;
  order_index: number;
  is_visible: boolean;
  created_at: string;
}