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

export interface AdminActivityLog {
  id: string;
  admin_id: string;
  action_type: string;
  target_resource: string;
  details?: Record<string, any>;
  created_at: string;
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
