import type { Database as SupabaseDatabase } from '@supabase/supabase-js';

// Extend the Supabase Database type to include all tables from this project
export type Database = SupabaseDatabase;

// Table type definitions (matching Supabase SQL schema)

export type Profile = {
  id: string;
  email: string;
  contact_person: string;
  phone: string | null;
  company_id: string | null;
  role: 'buyer' | 'admin' | 'super_admin';
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  status_note: string | null;
  approved_at: string | null;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Company = {
  id: string;
  name: string;
  country: string;
  business_type: string;
  website: string | null;
  created_at: string;
  updated_at: string;
};

export type CatalogueUpload = {
  id: string;
  uploaded_by: string;
  file_name: string;
  file_type: 'pdf' | 'jpg' | 'jpeg' | 'png' | 'webp' | 'xls' | 'xlsx' | 'csv' | 'zip' | 'mp4';
  file_size_bytes: number | null;
  storage_path: string;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  error_message: string | null;
  created_at: string;
  updated_at: string;
};

export type ProcessingJob = {
  id: string;
  upload_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  stage: string | null;
  progress: number;
  attempts: number;
  products_found: number;
  error_message: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  sku: string | null;
  title: string;
  category: string | null;
  subcategory: string | null;
  short_description: string | null;
  description: string | null;
  fabric: string | null;
  pattern: string | null;
  neckline: string | null;
  sleeve_type: string | null;
  sleeve_length: string | null;
  garment_length: string | null;
  garment_height: string | null;
  measurement_unit: 'cm' | 'in';
  measurements: Record<string, string>;
  features: string[];
  keywords: string[];
  extra_specs: Record<string, unknown>;
  field_meta: Record<string, unknown>;
  status: 'processing' | 'pending_review' | 'draft' | 'published' | 'archived';
  source_upload_id: string | null;
  duplicate_of: string | null;
  view_count: number;
  moq: number | null;
  price_min: number | null;
  price_max: number | null;
  price_currency: 'USD' | 'EUR' | 'GBP' | 'INR' | null;
  published_at: string | null;
  published_by: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProductImage = {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  source_upload_id: string | null;
  source_page: number | null;
  created_at: string;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  colour: string | null;
  size: string | null;
  variant_sku: string | null;
  moq: number | null;
  price: number | null;
  price_currency: 'USD' | 'EUR' | 'GBP' | 'INR' | null;
  stock_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Collection = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_path: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type CollectionProduct = {
  collection_id: string;
  product_id: string;
  sort_order: number;
};

export type BuyerFavorite = {
  buyer_id: string;
  product_id: string;
  created_at: string;
};

export type Enquiry = {
  id: string;
  reference: string;
  buyer_id: string;
  company_id: string | null;
  destination_country: string | null;
  message: string;
  status: 'new' | 'under_review' | 'contacted' | 'quotation_sent' | 'negotiation' | 'converted' | 'closed';
  internal_notes: string | null;
  quoted_total: number | null;
  quote_currency: 'USD' | 'EUR' | 'GBP' | 'INR' | null;
  created_at: string;
  updated_at: string;
};

export type EnquiryItem = {
  id: string;
  enquiry_id: string;
  product_id: string;
  variant_id: string | null;
  colour: string | null;
  size: string | null;
  quantity: number;
  note: string | null;
  created_at: string;
};

export type AdminActivityLog = {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

export type SiteSetting = {
  key: string;
  value: Record<string, unknown>;
  is_public: boolean;
  updated_by: string | null;
  updated_at: string;
};

export type UserRole = 'buyer' | 'admin' | 'super_admin';
export type UserStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type NewProfileInput = {
  id: string;
  email: string;
  contact_person: string;
  phone: string | null;
  company_id: string | null;
  role: UserRole;
  status: UserStatus;
  status_note?: string;
  approved_at?: string;
  approved_by?: string;
};

export type NewCompanyInput = {
  name: string;
  country: string;
  business_type: string;
  website?: string;
};

export type NewEnquiryInput = {
  buyer_id: string;
  company_id?: string;
  destination_country?: string;
  message: string;
  status?: 'new' | 'under_review' | 'contacted' | 'quotation_sent' | 'negotiation' | 'converted' | 'closed';
  internal_notes?: string;
};

export type NewEnquiryItemInput = {
  enquiry_id: string;
  product_id: string;
  variant_id?: string;
  colour?: string;
  size?: string;
  quantity: number;
  note?: string;
};

// API response types for admin operations

export type ApproveBuyerInput = {
  profileId: string;
};

export type RejectBuyerInput = {
  profileId: string;
  reason?: string;
};

export type SuspendBuyerInput = {
  profileId: string;
};

export type UpdateProductInput = {
  id: string;
  title?: string;
  category?: string;
  subcategory?: string;
  fabric?: string;
  pattern?: string;
  neckline?: string;
  sleeve_type?: string;
  sleeve_length?: string;
  garment_length?: string;
  garment_height?: string;
  measurements?: Record<string, string>;
  features?: string[];
  keywords?: string[];
  extra_specs?: Record<string, unknown>;
  field_meta?: Record<string, unknown>;
  status?: Product['status'];
  moq?: number;
  price_min?: number;
  price_max?: number;
  price_currency?: 'USD' | 'EUR' | 'GBP' | 'INR';
  sku?: string;
};

export type UploadProductImageInput = {
  productId: string;
  storagePath: string;
  altText?: string;
  isPrimary?: boolean;
};