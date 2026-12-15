export type UserRole = 'admin' | 'buyer' | 'staff';
export type BuyerStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type ProductStatus = 'processing' | 'pending_review' | 'draft' | 'published' | 'archived';
export type EnquiryStatus = 'new' | 'under_review' | 'contacted' | 'quotation_sent' | 'negotiation' | 'converted' | 'closed';
export type UploadStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type MeasurementUnit = 'cm' | 'inch';

export interface FieldMetadata {
  value: any;
  confidence: number; // 0.00 to 1.00
  source: 'direct_extraction' | 'vision_detected' | 'ai_generated' | 'manual_entry' | 'missing';
  is_verified: boolean;
  page_number?: number;
  admin_override?: any;
}

export interface ProductAiMetadata {
  overall_confidence: number;
  fields: Record<string, FieldMetadata>;
  warnings: string[];
  suggested_sku?: string;
  duplicate_matches?: {
    product_id: string;
    sku: string;
    title: string;
    similarity_score: number;
  }[];
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: BuyerStatus;
  is_owner?: boolean;
  company_id?: string;
  phone?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  company_name: string;
  business_type: 'Wholesaler' | 'Boutique Chain' | 'Department Store' | 'E-commerce Brand' | 'Distributor' | 'Other';
  country: string;
  business_email: string;
  phone: string;
  website?: string;
  tax_id?: string;
  years_in_business?: number;
  expected_order_volume?: string;
  verification_notes?: string;
  created_at: string;
}

export interface CatalogueUpload {
  id: string;
  admin_id: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  status: UploadStatus;
  total_items_detected: number;
  notes?: string;
  created_at: string;
}

export interface ProcessingJob {
  id: string;
  upload_id: string;
  job_type: 'pdf_parse' | 'vision_extract' | 'excel_import' | 'zip_extract';
  progress_percentage: number;
  current_stage: string;
  error_message?: string;
  started_at: string;
  completed_at?: string;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: string;
  category_id?: string;
  subcategory?: string;
  description: string;
  fabric: string;
  pattern?: string;
  neckline?: string;
  sleeve_type?: string;
  sleeve_length?: string;
  garment_length?: string;
  garment_height?: string;
  fit_type?: string;
  bust_measurements?: string;
  waist_measurements?: string;
  hip_measurements?: string;
  other_measurements?: string;
  measurement_unit: MeasurementUnit;
  wholesale_price?: string;
  price_currency?: string;
  show_price?: boolean;
  status: ProductStatus;
  is_featured: boolean;
  ai_metadata?: ProductAiMetadata;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  // Joins
  images?: ProductImage[];
  variants?: ProductVariant[];
  collections?: Collection[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  storage_path?: string;
  is_primary: boolean;
  display_order: number;
  alt_text?: string;
  source_upload_id?: string;
  page_number?: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  color_name: string;
  color_hex?: string;
  size: string;
  sku_variant?: string;
  moq?: number;
  in_stock: boolean;
  created_at: string;
}

export interface Collection {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image_url: string;
  display_order: number;
  is_published: boolean;
  season_year?: string;
  created_at?: string;
  products_count?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active: boolean;
  display_order: number;
  product_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CollectionProduct {
  id: string;
  collection_id: string;
  product_id: string;
  display_order: number;
}

export interface BuyerFavorite {
  id: string;
  buyer_id: string;
  product_id: string;
  created_at: string;
  product?: Product;
}

export interface EnquiryItem {
  id: string;
  enquiry_id: string;
  product_id: string;
  variant_id?: string;
  requested_color: string;
  requested_size: string;
  requested_quantity: number;
  target_price_note?: string;
  created_at: string;
  product?: Product;
}

export interface Enquiry {
  id: string;
  reference_number: string;
  buyer_id: string;
  company_id?: string;
  destination_country: string;
  message?: string;
  preferred_shipping_method?: string;
  status: EnquiryStatus;
  internal_notes?: string;
  quotation_file_url?: string;
  created_at: string;
  updated_at: string;
  buyer?: Profile;
  company?: Company;
  items?: EnquiryItem[];
}

export type NotificationDeliveryStatus = 'pending' | 'sent' | 'failed' | 'skipped';
export type AdminSessionStatus = 'active' | 'ended' | 'expired';
export type AdminLogoutType = 'explicit_logout' | 'session_expiry' | 'forced_logout';

export interface FieldChangeDiff {
  field: string;
  label: string;
  previousValue: string;
  updatedValue: string;
}

export interface AdminActivityLog {
  id: string;
  admin_id: string;
  admin_name?: string;
  admin_email?: string;
  session_id?: string;
  action_type: string;
  activity_description?: string;
  entity_type?: string;
  entity_id?: string;
  entity_name?: string;
  target_resource: string;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  metadata?: Record<string, any>;
  details?: Record<string, any>;
  event_key?: string;
  status?: 'success' | 'failed';
  notification_status?: NotificationDeliveryStatus;
  notification_provider?: string;
  notification_message_id?: string;
  notification_error?: string;
  notification_attempts?: number;
  notification_sent_at?: string;
  created_at: string;
}

export interface AdminSession {
  id: string;
  admin_id: string;
  admin_name: string;
  admin_email: string;
  login_at: string;
  logout_at?: string;
  last_activity_at: string;
  expires_at: string;
  session_duration_seconds?: number;
  logout_type?: AdminLogoutType;
  session_status: AdminSessionStatus;
  device_information?: string;
  browser_information?: string;
  ip_address?: string;
  created_at: string;
}

export interface AdminNotificationSettings {
  id: string;
  notification_email: string;
  notify_on_login: boolean;
  notify_on_logout: boolean;
  notify_on_product_changes: boolean;
  notify_on_catalogue_changes: boolean;
  notify_on_buyer_changes: boolean;
  notify_on_order_changes: boolean;
  notify_on_security_changes: boolean;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  company_name: string;
  brand_tagline: string;
  contact_email: string;
  contact_phone: string;
  whatsapp_number: string;
  export_address: string;
  min_order_quantity_default: number;
  supported_currencies: string[];
}

export interface HeroSlide {
  id: string;
  image_url: string;
  mobile_image_url?: string;
  heading: string;
  subtitle: string;
  cta_text: string;
  cta_url: string;
  secondary_cta_text?: string;
  secondary_cta_url?: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface HeroSliderSettings {
  id: string;
  autoplay_interval_seconds: number;
  updated_at: string;
}
