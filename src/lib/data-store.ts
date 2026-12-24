import {
  Product,
  Collection,
  Category,
  HeroSlide,
  HeroSliderSettings,
  Profile,
  Company,
  Enquiry,
  SiteSettings,
  CatalogueUpload,
  AdminActivityLog,
  BuyerFavorite,
  BuyerStatus,
  ProductStatus,
  EnquiryStatus,
} from '@/types/database';
import {
  initialProducts,
  initialCollections,
  initialCategories,
  initialHeroSlides,
  initialHeroSliderSettings,
  initialCompanies,
  initialProfiles,
  initialEnquiries,
  initialSiteSettings,
} from './sample-data';
import fs from 'fs';
import path from 'path';
import { isSupabaseConfigured, getServiceSupabase } from './supabase';

class HybridDataStore {
  // In-memory fallback / cache
  private products: Product[] = [...initialProducts];
  private collections: Collection[] = [...initialCollections];
  private categories: Category[] = [...initialCategories];
  private heroSlides: HeroSlide[] = [...initialHeroSlides];
  private heroSliderSettings: HeroSliderSettings = { ...initialHeroSliderSettings };
  private companies: Company[] = [...initialCompanies];
  private profiles: Profile[] = [...initialProfiles];
  private enquiries: Enquiry[] = [...initialEnquiries];
  private siteSettings: SiteSettings = { ...initialSiteSettings };
  private uploads: CatalogueUpload[] = [];
  private favorites: BuyerFavorite[] = [];
  private activityLogs: AdminActivityLog[] = [
    {
      id: 'log-1',
      admin_id: 'admin-user-1',
      action_type: 'SYSTEM_INIT',
      target_resource: 'DATABASE',
      details: { message: 'iQueen Lifestyle database layer initialized' },
      created_at: new Date().toISOString(),
    },
  ];

  // Short-TTL read cache (30s) to avoid repeated Supabase roundtrips across page navigations
  private productsCache = new Map<string, { data: Product[]; expiresAt: number }>();
  private readonly PRODUCTS_CACHE_TTL_MS = 30_000;

  private invalidateProductsCache() {
    this.productsCache.clear();
  }

  private normalizeCategoryName(raw?: string): string {
    const trimmed = String(raw || '').trim();
    const lower = trimmed.toLowerCase();
    if (lower === 'tops & blouses' || lower === 'tops and blouses') return 'Tops';
    if (lower === 'tops & shirts' || lower === 'tops and shirts') return 'Shirts';
    return trimmed;
  }

  private slugifyCategory(name: string): string {
    return (
      name
        .toLowerCase()
        .trim()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `category-${Date.now()}`
    );
  }

  private isMissingCategoryTableError(err: any): boolean {
    const code = String(err?.code || '');
    const msg = String(err?.message || '').toLowerCase();
    return (
      code === '42P01' ||
      code === 'PGRST205' ||
      (msg.includes('categories') && (msg.includes('does not exist') || msg.includes('schema cache')))
    );
  }

  private isMissingColumnError(err: any): boolean {
    const code = String(err?.code || '');
    const msg = String(err?.message || '').toLowerCase();
    return (
      code === '42703' ||
      code === 'PGRST204' ||
      msg.includes('column') && msg.includes('does not exist') ||
      msg.includes('schema cache')
    );
  }

  // =================== PRODUCTS ===================
  async getProducts(params?: {
    status?: ProductStatus | 'all';
    category?: string;
    search?: string;
    collectionSlug?: string;
    featured?: boolean;
  }): Promise<Product[]> {
    const cacheKey = JSON.stringify(params || {});
    const cached = this.productsCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        let query = client.from('products').select(`
          *,
          images:product_images(*)
        `);

        if (params?.status && params.status !== 'all') {
          query = query.or(`status.eq.${params.status},publishing_status.eq.${params.status},review_status.eq.${params.status}`);
        }
        if (params?.category && params.category !== 'all') {
          if (params.category.toLowerCase() === 'tops') {
            query = query.or('category.ilike.Tops,category.ilike.Tops & Blouses');
          } else if (params.category.toLowerCase() === 'shirts') {
            query = query.or('category.ilike.Shirts,category.ilike.Tops & Shirts');
          } else {
            query = query.ilike('category', params.category);
          }
        }
        if (params?.featured) {
          query = query.eq('is_featured', true);
        }
        if (params?.search) {
          query = query.or(
            `title.ilike.%${params.search}%,sku.ilike.%${params.search}%,fabric.ilike.%${params.search}%,description.ilike.%${params.search}%`
          );
        }

        const { data, error } = await query
          .order('created_at', { ascending: false })
          .limit(5000);
        if (!error && Array.isArray(data)) {
          const mapped = data.map((p: any) => ({
            id: p.id,
            sku: p.product_code || p.sku,
            title: p.product_name || p.title,
            category: this.normalizeCategoryName(p.category),
            category_id: p.category_id || undefined,
            subcategory: p.subcategory,
            description: p.description,
            fabric: p.fabric,
            pattern: p.pattern,
            neckline: p.neckline,
            sleeve_type: p.sleeve_type,
            sleeve_length: p.sleeve_length,
            garment_length: p.garment_length,
            garment_height: p.garment_height,
            fit_type: p.fit_type,
            bust_measurements: p.bust_measurements,
            waist_measurements: p.waist_measurements,
            hip_measurements: p.hip_measurements,
            other_measurements: p.other_measurements,
            measurement_unit: p.measurement_unit || 'cm',
            wholesale_price: p.wholesale_price ?? p.ai_metadata?.wholesale_price ?? undefined,
            price_currency: p.price_currency ?? p.ai_metadata?.price_currency ?? 'INR',
            show_price: Boolean(p.show_price ?? p.ai_metadata?.show_price ?? false),
            status: p.status || p.publishing_status || 'draft',
            is_featured: p.is_featured,
            ai_metadata: p.ai_metadata,
            admin_notes: p.admin_notes,
            created_at: p.created_at,
            updated_at: p.updated_at,
            images: (p.images || [])
              .map((img: any) => ({
                id: img.id,
                product_id: img.product_id,
                image_url: img.image_url || img.storage_path,
                storage_path: img.storage_path,
                is_primary: img.is_primary,
                display_order: img.display_order ?? 1,
                alt_text: img.alt_text,
                source_upload_id: img.original_catalogue_id || img.source_upload_id,
                page_number: img.source_page_number || img.page_number,
              }))
              .sort((a: any, b: any) => (a.display_order ?? 999) - (b.display_order ?? 999)),
            variants: (p.ai_metadata?.variants && Array.isArray(p.ai_metadata.variants))
              ? p.ai_metadata.variants
              : (p.available_sizes || ['S', 'M', 'L']).map((s: string, sIdx: number) => ({
                id: `var-${p.id}-${sIdx}`,
                product_id: p.id,
                color_name: p.colour || 'Standard',
                size: s,
                sku_variant: `${p.product_code || p.sku}-${s}`,
                moq: 50,
                in_stock: true,
                created_at: p.created_at,
              })),
          }));
          this.productsCache.set(cacheKey, {
            data: mapped,
            expiresAt: Date.now() + this.PRODUCTS_CACHE_TTL_MS,
          });
          return mapped;
        }
      } catch (err) {
        console.warn('[DataStore] Supabase query fallback to in-memory cache:', err);
      }
    }

    // In-memory fallback
    let result = [...this.products];
    if (params?.status && params.status !== 'all') {
      result = result.filter((p) => p.status === params.status);
    }
    if (params?.category && params.category !== 'all') {
      const catLower = params.category.toLowerCase();
      result = result.filter((p) => {
        const pCat = p.category.toLowerCase();
        if (catLower === 'tops') return pCat === 'tops' || pCat === 'tops & blouses';
        if (catLower === 'shirts') return pCat === 'shirts' || pCat === 'tops & shirts';
        return pCat === catLower;
      });
    }
    if (params?.featured) {
      result = result.filter((p) => p.is_featured);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.pattern && p.pattern.toLowerCase().includes(q))
      );
    }

    return result.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async getProductById(id: string): Promise<Product | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('products')
          .select(`
            *,
            images:product_images(*)
          `)
          .eq('id', id)
          .single();

        if (!error && data) {
          return {
            ...data,
            sku: data.product_code || data.sku,
            title: data.product_name || data.title,
            category:
              data.category === 'Tops & Blouses'
                ? 'Tops'
                : data.category === 'Tops & Shirts'
                ? 'Shirts'
                : data.category,
            wholesale_price: data.wholesale_price ?? data.ai_metadata?.wholesale_price ?? undefined,
            price_currency: data.price_currency ?? data.ai_metadata?.price_currency ?? 'INR',
            show_price: Boolean(data.show_price ?? data.ai_metadata?.show_price ?? false),
            status: data.status || data.publishing_status,
            images: (data.images || [])
              .map((img: any) => ({
                id: img.id,
                product_id: img.product_id,
                image_url: img.image_url || img.storage_path,
                storage_path: img.storage_path,
                is_primary: img.is_primary,
                display_order: img.display_order ?? 1,
              }))
              .sort((a: any, b: any) => (a.display_order ?? 999) - (b.display_order ?? 999)),
            variants: (data.ai_metadata?.variants && Array.isArray(data.ai_metadata.variants))
              ? data.ai_metadata.variants
              : [],
          };
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getProductById fallback:', err);
      }
    }

    const product = this.products.find((p) => p.id === id);
    return product ? { ...product } : null;
  }

  async getProductBySku(sku: string): Promise<Product | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('products')
          .select(`*, images:product_images(*)`)
          .or(`product_code.ilike.${sku},sku.ilike.${sku}`)
          .single();

        if (!error && data) {
          return {
            ...data,
            sku: data.product_code || data.sku,
            title: data.product_name || data.title,
            category:
              data.category === 'Tops & Blouses'
                ? 'Tops'
                : data.category === 'Tops & Shirts'
                ? 'Shirts'
                : data.category,
            wholesale_price: data.wholesale_price ?? data.ai_metadata?.wholesale_price ?? undefined,
            price_currency: data.price_currency ?? data.ai_metadata?.price_currency ?? 'INR',
            show_price: Boolean(data.show_price ?? data.ai_metadata?.show_price ?? false),
            status: data.status || data.publishing_status,
          };
        }
      } catch (err) {
        // Fallback
      }
    }

    const product = this.products.find((p) => p.sku.toLowerCase() === sku.toLowerCase());
    return product ? { ...product } : null;
  }

  async createProduct(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'prod-' + Math.random().toString(36).substring(2, 9);
    const normalizedCategory = this.normalizeCategoryName(data.category) || 'Tops';
    let resolvedCategoryId = data.category_id;
    if (!resolvedCategoryId) {
      const cats = await this.getCategories({ includeCounts: false });
      const matched = cats.find(
        (c) => c.name.trim().toLowerCase() === normalizedCategory.toLowerCase()
      );
      if (matched) resolvedCategoryId = matched.id;
    }

    const newProduct: Product = {
      ...data,
      category: normalizedCategory,
      category_id: resolvedCategoryId,
      show_price: Boolean(data.show_price ?? false),
      id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      images: data.images || [],
      variants: data.variants || [],
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const pubStatus = newProduct.status === 'published' ? 'published' : (newProduct.status === 'archived' ? 'archived' : 'draft');
        const revStatus = newProduct.status === 'published' ? 'reviewed' : 'pending_review';

        const insertPayload: Record<string, any> = {
          id: newProduct.id,
          product_code: newProduct.sku,
          sku: newProduct.sku,
          product_name: newProduct.title,
          title: newProduct.title,
          category: newProduct.category || 'Tops',
          ...(newProduct.category_id ? { category_id: newProduct.category_id } : {}),
          subcategory: newProduct.subcategory,
          description: newProduct.description,
          fabric: newProduct.fabric || 'Knitting',
          pattern: newProduct.pattern,
          neckline: newProduct.neckline,
          sleeve_type: newProduct.sleeve_type,
          sleeve_length: newProduct.sleeve_length,
          garment_length: newProduct.garment_length,
          garment_height: newProduct.garment_height,
          fit_type: newProduct.fit_type,
          bust_measurements: newProduct.bust_measurements,
          waist_measurements: newProduct.waist_measurements,
          hip_measurements: newProduct.hip_measurements,
          measurement_unit: newProduct.measurement_unit || 'cm',
          status: newProduct.status,
          publishing_status: pubStatus,
          review_status: revStatus,
          is_featured: newProduct.is_featured,
          ai_metadata: {
            ...(newProduct.ai_metadata || {}),
            variants: newProduct.variants || [],
            wholesale_price: newProduct.wholesale_price
              ? String(newProduct.wholesale_price).trim()
              : undefined,
            price_currency: newProduct.price_currency || 'INR',
            show_price: Boolean(newProduct.show_price ?? false),
          },
          admin_notes: newProduct.admin_notes,
        };

        let { error } = await client.from('products').insert(insertPayload);
        if (error && insertPayload.category_id && this.isMissingColumnError(error)) {
          delete insertPayload.category_id;
          const retryRes = await client.from('products').insert(insertPayload);
          error = retryRes.error;
        }

        if (!error && newProduct.images && newProduct.images.length > 0) {
          await client.from('product_images').insert(
            newProduct.images.map((img) => ({
              product_id: newProduct.id,
              storage_path: img.image_url,
              image_url: img.image_url,
              is_primary: img.is_primary,
              display_order: img.display_order,
              alt_text: img.alt_text,
            }))
          );
        }
      } catch (err) {
        console.warn('[DataStore] Supabase insert failed, keeping in memory:', err);
      }
    }

    this.products.unshift(newProduct);
    this.invalidateProductsCache();
    await this.logAdminActivity('admin-user-1', 'CREATE_PRODUCT', newProduct.sku, { title: newProduct.title });
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const payload: Record<string, any> = { ...updates, updated_at: new Date().toISOString() };
        if (updates.sku) payload.product_code = updates.sku;
        if (updates.title) payload.product_name = updates.title;
        if (updates.category !== undefined) {
          const normalized = this.normalizeCategoryName(updates.category);
          payload.category = normalized;
          if (!updates.category_id) {
            const cats = await this.getCategories({ includeCounts: false });
            const matched = cats.find(
              (c) => c.name.trim().toLowerCase() === normalized.toLowerCase()
            );
            if (matched) payload.category_id = matched.id;
          }
        }
        if (updates.status) {
          payload.status = updates.status;
          payload.publishing_status = updates.status === 'published' ? 'published' : (updates.status === 'archived' ? 'archived' : 'draft');
          payload.review_status = updates.status === 'published' ? 'reviewed' : 'pending_review';
        }

        const existingProduct = await this.getProductById(id);
        const mergedAiMetadata: Record<string, any> = {
          ...(existingProduct?.ai_metadata || {}),
          ...(updates.ai_metadata || {}),
        };
        if (updates.variants) {
          mergedAiMetadata.variants = updates.variants;
          const uniqueSizes = Array.from(new Set(updates.variants.map((v) => v.size).filter(Boolean)));
          const uniqueColors = Array.from(new Set(updates.variants.map((v) => v.color_name).filter(Boolean)));
          if (uniqueSizes.length > 0) payload.available_sizes = uniqueSizes;
          if (uniqueColors.length > 0) payload.colour = uniqueColors.join(', ');
        }
        if (updates.wholesale_price !== undefined) {
          const cleaned = String(updates.wholesale_price).trim();
          mergedAiMetadata.wholesale_price = cleaned || undefined;
        }
        if (updates.price_currency !== undefined) {
          mergedAiMetadata.price_currency = String(updates.price_currency).trim() || 'INR';
        }
        if (updates.show_price !== undefined) {
          mergedAiMetadata.show_price = Boolean(updates.show_price);
        }
        if (Object.keys(mergedAiMetadata).length > 0) {
          payload.ai_metadata = mergedAiMetadata;
        }

        // Strip non-column objects
        delete payload.images;
        delete payload.variants;
        delete payload.id;
        delete payload.wholesale_price;
        delete payload.price_currency;
        delete payload.show_price;

        let { error: updErr } = await client.from('products').update(payload).eq('id', id);
        if (updErr && payload.category_id !== undefined && this.isMissingColumnError(updErr)) {
          delete payload.category_id;
          const retryRes = await client.from('products').update(payload).eq('id', id);
          updErr = retryRes.error;
        }
        if (updErr) {
          console.warn('[DataStore] Supabase updateProduct error:', updErr);
        }

        if (updates.images) {
          await client.from('product_images').delete().eq('product_id', id);
          if (updates.images.length > 0) {
            await client.from('product_images').insert(
              updates.images.map((img) => ({
                product_id: id,
                storage_path: img.image_url,
                image_url: img.image_url,
                is_primary: img.is_primary,
                display_order: img.display_order,
              }))
            );
          }
        }

        await this.logAdminActivity('admin-user-1', 'UPDATE_PRODUCT', updates.sku || id, updates);
        this.invalidateProductsCache();
        const updated = await this.getProductById(id);
        if (updated) return updated;
      } catch (err) {
        console.warn('[DataStore] Supabase updateProduct fallback:', err);
      }
    }

    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    this.products[index] = {
      ...this.products[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    await this.logAdminActivity('admin-user-1', 'UPDATE_PRODUCT', this.products[index].sku, updates);
    return { ...this.products[index] };
  }

  async deleteProduct(id: string): Promise<boolean> {
    let deletedInSupabase = false;
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        await client.from('product_images').delete().eq('product_id', id);
        const { error } = await client.from('products').delete().eq('id', id);
        if (!error) {
          deletedInSupabase = true;
        }
      } catch (err) {
        console.warn('[DataStore] Supabase deleteProduct fallback:', err);
      }
    }

    const index = this.products.findIndex((p) => p.id === id);
    if (index !== -1) {
      this.products.splice(index, 1);
    }

    this.invalidateProductsCache();
    if (deletedInSupabase || index !== -1) {
      await this.logAdminActivity('admin-user-1', 'DELETE_PRODUCT', id, { id });
      return true;
    }
    return false;
  }

  async bulkDeleteProducts(ids: string[]): Promise<{ deletedCount: number }> {
    const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
    if (uniqueIds.length === 0) return { deletedCount: 0 };

    let deletedCount = 0;

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const dbIds = uniqueIds.filter((id) => uuidRegex.test(id));
        const chunkSize = 100;

        for (let i = 0; i < dbIds.length; i += chunkSize) {
          const chunk = dbIds.slice(i, i + chunkSize);
          await client.from('product_images').delete().in('product_id', chunk);
          const { error, count } = await client
            .from('products')
            .delete({ count: 'exact' })
            .in('id', chunk);
          if (!error) {
            deletedCount += count ?? chunk.length;
          } else {
            console.warn('[DataStore] Supabase bulkDeleteProducts chunk error:', error);
          }
        }
      } catch (err) {
        console.warn('[DataStore] Supabase bulkDeleteProducts fallback:', err);
      }
    }

    const idSet = new Set(uniqueIds);
    const beforeMem = this.products.length;
    this.products = this.products.filter((p) => !idSet.has(p.id));
    const memDeleted = beforeMem - this.products.length;

    this.invalidateProductsCache();
    const totalDeleted = Math.max(deletedCount, memDeleted);
    await this.logAdminActivity('admin-user-1', 'BULK_DELETE_PRODUCTS', `${totalDeleted} styles`, {
      requested: uniqueIds.length,
      deleted: totalDeleted,
    });

    return { deletedCount: totalDeleted };
  }

  async bulkUpdateProductStatus(
    ids: string[],
    status: ProductStatus
  ): Promise<{ updatedCount: number }> {
    const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
    if (uniqueIds.length === 0) return { updatedCount: 0 };

    let updatedCount = 0;
    const pubStatus = status === 'published' ? 'published' : status === 'archived' ? 'archived' : 'draft';
    const revStatus = status === 'published' ? 'reviewed' : 'pending_review';
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const dbIds = uniqueIds.filter((id) => uuidRegex.test(id));
        const chunkSize = 100;

        for (let i = 0; i < dbIds.length; i += chunkSize) {
          const chunk = dbIds.slice(i, i + chunkSize);
          const { error, count } = await client
            .from('products')
            .update(
              {
                status,
                publishing_status: pubStatus,
                review_status: revStatus,
                updated_at: now,
              },
              { count: 'exact' }
            )
            .in('id', chunk);
          if (!error) {
            updatedCount += count ?? chunk.length;
          }
        }
      } catch (err) {
        console.warn('[DataStore] Supabase bulkUpdateProductStatus fallback:', err);
      }
    }

    const idSet = new Set(uniqueIds);
    let memUpdated = 0;
    this.products = this.products.map((p) => {
      if (idSet.has(p.id)) {
        memUpdated++;
        return { ...p, status, updated_at: now };
      }
      return p;
    });

    this.invalidateProductsCache();
    const totalUpdated = Math.max(updatedCount, memUpdated);
    await this.logAdminActivity('admin-user-1', 'BULK_UPDATE_STATUS', status, {
      requested: uniqueIds.length,
      updated: totalUpdated,
    });

    return { updatedCount: totalUpdated };
  }

  // =================== CATEGORIES ===================
  async getCategories(params?: {
    activeOnly?: boolean;
    status?: 'all' | 'active' | 'inactive';
    search?: string;
    includeCounts?: boolean;
  }): Promise<Category[]> {
    let rows: Category[] = [];
    let loadedFromDb = false;

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('categories')
          .select('*')
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: true });

        if (!error && Array.isArray(data)) {
          rows = data.map((c: any) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description || '',
            image_url: c.image_url || '',
            is_active: c.is_active !== false,
            display_order: typeof c.display_order === 'number' ? c.display_order : 0,
            created_at: c.created_at || new Date().toISOString(),
            updated_at: c.updated_at || c.created_at || new Date().toISOString(),
          }));
          loadedFromDb = true;
          this.categories = [...rows];
        } else if (error && !this.isMissingCategoryTableError(error)) {
          console.warn('[DataStore] Supabase getCategories error:', error);
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getCategories fallback:', err);
      }
    }

    if (!loadedFromDb) {
      rows = [...this.categories];
    }

    if (params?.includeCounts !== false) {
      try {
        const allProducts = await this.getProducts({ status: 'all' });
        const countsById = new Map<string, number>();
        const countsByName = new Map<string, number>();

        for (const p of allProducts) {
          if (p.category_id) {
            countsById.set(p.category_id, (countsById.get(p.category_id) || 0) + 1);
          }
          const normName = this.normalizeCategoryName(p.category).toLowerCase();
          if (normName) {
            countsByName.set(normName, (countsByName.get(normName) || 0) + 1);
          }
        }

        rows = rows.map((cat) => {
          const nameKey = cat.name.trim().toLowerCase();
          // Avoid double-counting: count unique products matching either id or normalized name
          const count = allProducts.filter(
            (p) =>
              p.category_id === cat.id ||
              this.normalizeCategoryName(p.category).toLowerCase() === nameKey
          ).length;
          return {
            ...cat,
            product_count: count,
          };
        });
      } catch {
        rows = rows.map((cat) => ({ ...cat, product_count: 0 }));
      }
    }

    rows.sort((a, b) => {
      if (a.display_order !== b.display_order) return a.display_order - b.display_order;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });

    if (params?.activeOnly || params?.status === 'active') {
      rows = rows.filter((c) => c.is_active);
    } else if (params?.status === 'inactive') {
      rows = rows.filter((c) => !c.is_active);
    }

    if (params?.search) {
      const q = params.search.trim().toLowerCase();
      if (q) {
        rows = rows.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.description && c.description.toLowerCase().includes(q)) ||
            c.slug.toLowerCase().includes(q)
        );
      }
    }

    return rows;
  }

  async getCategoryById(id: string): Promise<Category | null> {
    const all = await this.getCategories({ includeCounts: true });
    return all.find((c) => c.id === id) || null;
  }

  async createCategory(input: {
    name: string;
    description?: string;
    image_url?: string;
    is_active?: boolean;
    display_order?: number;
  }): Promise<Category> {
    const name = String(input.name || '').trim();
    if (!name) {
      throw new Error('Category name is required.');
    }

    const existingAll = await this.getCategories({ includeCounts: false });
    const dup = existingAll.find(
      (c) => c.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (dup) {
      throw new Error(`Category "${dup.name}" already exists.`);
    }

    const baseSlug = this.slugifyCategory(name);
    let slug = baseSlug;
    let suffix = 2;
    const slugSet = new Set(existingAll.map((c) => c.slug.toLowerCase()));
    while (slugSet.has(slug.toLowerCase())) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const maxOrder = existingAll.reduce(
      (max, c) => (c.display_order > max ? c.display_order : max),
      0
    );
    const displayOrder =
      typeof input.display_order === 'number' && !Number.isNaN(input.display_order)
        ? Math.max(0, Math.floor(input.display_order))
        : maxOrder + 1;

    const now = new Date().toISOString();
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : 'cat-' + Math.random().toString(36).substring(2, 10);

    const newCategory: Category = {
      id,
      name,
      slug,
      description: String(input.description || '').trim(),
      image_url: String(input.image_url || '').trim(),
      is_active: input.is_active !== false,
      display_order: displayOrder,
      product_count: 0,
      created_at: now,
      updated_at: now,
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data: inserted, error } = await client
          .from('categories')
          .insert({
            id: newCategory.id,
            name: newCategory.name,
            slug: newCategory.slug,
            description: newCategory.description,
            image_url: newCategory.image_url,
            is_active: newCategory.is_active,
            display_order: newCategory.display_order,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();

        if (!error && inserted) {
          const mapped: Category = {
            ...newCategory,
            ...(inserted as any),
            product_count: 0,
          };
          this.categories.push(mapped);
          return mapped;
        }

        if (error && !this.isMissingCategoryTableError(error)) {
          throw new Error(error.message || 'Failed to create category in database.');
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingCategoryTableError(err)) {
          throw err;
        }
      }
    }

    this.categories.push(newCategory);
    return newCategory;
  }

  async updateCategory(
    id: string,
    updates: {
      name?: string;
      description?: string;
      image_url?: string;
      is_active?: boolean;
      display_order?: number;
    }
  ): Promise<{ category: Category; previousName: string; renamedProductsCount: number } | null> {
    const existingAll = await this.getCategories({ includeCounts: true });
    const existing = existingAll.find((c) => c.id === id);
    if (!existing) return null;

    const previousName = existing.name;
    let nextName = existing.name;
    let nextSlug = existing.slug;

    if (updates.name !== undefined) {
      const cleaned = String(updates.name).trim();
      if (!cleaned) {
        throw new Error('Category name cannot be empty.');
      }
      const dup = existingAll.find(
        (c) => c.id !== id && c.name.trim().toLowerCase() === cleaned.toLowerCase()
      );
      if (dup) {
        throw new Error(`Category "${dup.name}" already exists.`);
      }
      nextName = cleaned;
      if (cleaned.toLowerCase() !== previousName.toLowerCase()) {
        const baseSlug = this.slugifyCategory(cleaned);
        let candidate = baseSlug;
        let suffix = 2;
        const slugSet = new Set(
          existingAll.filter((c) => c.id !== id).map((c) => c.slug.toLowerCase())
        );
        while (slugSet.has(candidate.toLowerCase())) {
          candidate = `${baseSlug}-${suffix++}`;
        }
        nextSlug = candidate;
      }
    }

    const now = new Date().toISOString();
    const nextCategory: Category = {
      ...existing,
      name: nextName,
      slug: nextSlug,
      description:
        updates.description !== undefined ? String(updates.description).trim() : existing.description || '',
      image_url:
        updates.image_url !== undefined ? String(updates.image_url).trim() : existing.image_url || '',
      is_active:
        updates.is_active !== undefined ? Boolean(updates.is_active) : existing.is_active,
      display_order:
        updates.display_order !== undefined && !Number.isNaN(Number(updates.display_order))
          ? Math.max(0, Math.floor(Number(updates.display_order)))
          : existing.display_order,
      updated_at: now,
    };

    const nameChanged = nextName !== previousName;
    let renamedProductsCount = 0;

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data: updatedRow, error } = await client
          .from('categories')
          .update({
            name: nextCategory.name,
            slug: nextCategory.slug,
            description: nextCategory.description,
            image_url: nextCategory.image_url,
            is_active: nextCategory.is_active,
            display_order: nextCategory.display_order,
            updated_at: now,
          })
          .eq('id', id)
          .select()
          .maybeSingle();

        if (error && !this.isMissingCategoryTableError(error)) {
          throw new Error(error.message || 'Failed to update category.');
        }

        if (!error && updatedRow && nameChanged) {
          // Propagate category rename to existing products (match by category_id or old category name)
          const allProducts = await this.getProducts({ status: 'all' });
          const matchingIds = allProducts
            .filter(
              (p) =>
                p.category_id === id ||
                this.normalizeCategoryName(p.category).toLowerCase() ===
                  previousName.trim().toLowerCase()
            )
            .map((p) => p.id);

          if (matchingIds.length > 0) {
            const { error: prodUpdErr } = await client
              .from('products')
              .update({ category: nextName, category_id: id, updated_at: now })
              .in('id', matchingIds);

            if (prodUpdErr && this.isMissingColumnError(prodUpdErr)) {
              await client
                .from('products')
                .update({ category: nextName, updated_at: now })
                .in('id', matchingIds);
            }
            renamedProductsCount = matchingIds.length;
          }
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingCategoryTableError(err)) {
          throw err;
        }
      }
    }

    // Always sync in-memory state + product associations
    const memIdx = this.categories.findIndex((c) => c.id === id);
    if (memIdx !== -1) {
      this.categories[memIdx] = nextCategory;
    } else {
      this.categories.push(nextCategory);
    }

    if (nameChanged) {
      let memRenamed = 0;
      this.products = this.products.map((p) => {
        if (
          p.category_id === id ||
          this.normalizeCategoryName(p.category).toLowerCase() === previousName.trim().toLowerCase()
        ) {
          memRenamed++;
          return { ...p, category: nextName, category_id: id, updated_at: now };
        }
        return p;
      });
      if (renamedProductsCount === 0) renamedProductsCount = memRenamed;
      this.invalidateProductsCache();
    }

    return {
      category: nextCategory,
      previousName,
      renamedProductsCount,
    };
  }

  async deleteCategory(
    id: string,
    reassignToCategoryId?: string
  ): Promise<{
    deletedCategory: Category;
    reassignedCount: number;
    reassignedTo?: string;
  }> {
    const existingAll = await this.getCategories({ includeCounts: true });
    const existing = existingAll.find((c) => c.id === id);
    if (!existing) {
      throw new Error('Category not found.');
    }

    const allProducts = await this.getProducts({ status: 'all' });
    const associatedProducts = allProducts.filter(
      (p) =>
        p.category_id === id ||
        this.normalizeCategoryName(p.category).toLowerCase() ===
          existing.name.trim().toLowerCase()
    );

    let targetCategory: Category | undefined;
    if (associatedProducts.length > 0) {
      if (!reassignToCategoryId) {
        throw new Error(
          `Cannot delete "${existing.name}" because ${associatedProducts.length} product(s) belong to it. Please select another category to reassign them first.`
        );
      }
      if (reassignToCategoryId === id) {
        throw new Error('Reassignment target category must be different from the category being deleted.');
      }
      targetCategory = existingAll.find((c) => c.id === reassignToCategoryId);
      if (!targetCategory) {
        throw new Error('Selected reassignment category does not exist.');
      }
    }

    const now = new Date().toISOString();

    if (targetCategory && associatedProducts.length > 0) {
      const targetIds = associatedProducts.map((p) => p.id);
      if (isSupabaseConfigured()) {
        try {
          const client = getServiceSupabase();
          const { error: reassignErr } = await client
            .from('products')
            .update({
              category: targetCategory.name,
              category_id: targetCategory.id,
              updated_at: now,
            })
            .in('id', targetIds);

          if (reassignErr && this.isMissingColumnError(reassignErr)) {
            const { error: fallbackErr } = await client
              .from('products')
              .update({
                category: targetCategory.name,
                updated_at: now,
              })
              .in('id', targetIds);
            if (fallbackErr) {
              throw new Error(fallbackErr.message || 'Failed to reassign products before deletion.');
            }
          } else if (reassignErr) {
            throw new Error(reassignErr.message || 'Failed to reassign products before deletion.');
          }
        } catch (err: any) {
          if (err?.message) throw err;
        }
      }

      const idSet = new Set(targetIds);
      this.products = this.products.map((p) =>
        idSet.has(p.id)
          ? {
              ...p,
              category: targetCategory!.name,
              category_id: targetCategory!.id,
              updated_at: now,
            }
          : p
      );
      this.invalidateProductsCache();
    }

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { error } = await client.from('categories').delete().eq('id', id);
        if (error && !this.isMissingCategoryTableError(error)) {
          throw new Error(error.message || 'Failed to delete category.');
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingCategoryTableError(err)) {
          throw err;
        }
      }
    }

    this.categories = this.categories.filter((c) => c.id !== id);

    return {
      deletedCategory: existing,
      reassignedCount: associatedProducts.length,
      reassignedTo: targetCategory?.name,
    };
  }

  // =================== COLLECTIONS ===================
  async getCollections(): Promise<Collection[]> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('collections')
          .select('*')
          .order('display_order', { ascending: true });
        if (!error && data && data.length > 0) {
          return data as Collection[];
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getCollections fallback:', err);
      }
    }
    return [...this.collections].sort((a, b) => a.display_order - b.display_order);
  }

  async getCollectionBySlug(slug: string): Promise<Collection | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('collections')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();
        if (!error && data) {
          return data as Collection;
        }
      } catch (err) {
        // Fallback
      }
    }
    const col = this.collections.find((c) => c.slug === slug);
    return col ? { ...col } : null;
  }

  async createCollection(data: Omit<Collection, 'id' | 'created_at'>): Promise<Collection> {
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : 'col-' + Math.random().toString(36).substring(2, 9);
    const newCol: Collection = {
      ...data,
      id,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data: inserted, error } = await client
          .from('collections')
          .insert({
            id: newCol.id,
            title: newCol.title,
            slug: newCol.slug,
            description: newCol.description || '',
            cover_image_url: newCol.cover_image_url,
            display_order: newCol.display_order ?? 0,
            is_published: newCol.is_published ?? true,
            season_year: newCol.season_year,
          })
          .select()
          .single();
        if (!error && inserted) {
          this.collections.push(inserted as Collection);
          return inserted as Collection;
        }
      } catch (err) {
        console.warn('[DataStore] Supabase createCollection fallback:', err);
      }
    }

    this.collections.push(newCol);
    return newCol;
  }

  async updateCollection(id: string, updates: Partial<Collection>): Promise<Collection | null> {
    const now = new Date().toISOString();
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const payload: Record<string, any> = {
          updated_at: now,
        };
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.slug !== undefined) payload.slug = updates.slug;
        if (updates.description !== undefined) payload.description = updates.description;
        if (updates.cover_image_url !== undefined) payload.cover_image_url = updates.cover_image_url;
        if (updates.display_order !== undefined) payload.display_order = updates.display_order;
        if (updates.is_published !== undefined) payload.is_published = updates.is_published;
        if (updates.season_year !== undefined) payload.season_year = updates.season_year;

        if (uuidRegex.test(id)) {
          const { data, error } = await client
            .from('collections')
            .update(payload)
            .eq('id', id)
            .select()
            .maybeSingle();
          if (!error && data) {
            const idx = this.collections.findIndex((c) => c.id === id);
            if (idx !== -1) this.collections[idx] = data as Collection;
            return data as Collection;
          }
        }
      } catch (err) {
        console.warn('[DataStore] Supabase updateCollection fallback:', err);
      }
    }

    const index = this.collections.findIndex((c) => c.id === id);
    if (index === -1) return null;
    this.collections[index] = {
      ...this.collections[index],
      ...updates,
    };
    return { ...this.collections[index] };
  }

  async deleteCollection(id: string): Promise<boolean> {
    let deletedInSupabase = false;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (isSupabaseConfigured() && uuidRegex.test(id)) {
      try {
        const client = getServiceSupabase();
        const { error } = await client.from('collections').delete().eq('id', id);
        if (!error) deletedInSupabase = true;
      } catch (err) {
        console.warn('[DataStore] Supabase deleteCollection fallback:', err);
      }
    }

    const index = this.collections.findIndex((c) => c.id === id);
    if (index !== -1) {
      this.collections.splice(index, 1);
    }

    return deletedInSupabase || index !== -1;
  }

  // =================== PROFILES & BUYERS ===================
  async getProfiles(params?: { role?: string; status?: BuyerStatus }): Promise<Profile[]> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        let query = client.from('profiles').select('*').order('created_at', { ascending: false });
        if (params?.role) query = query.eq('role', params.role);
        const { data, error } = await query;

        const profileMap = new Map<string, Profile>();
        if (!error && Array.isArray(data)) {
          for (const p of data as any[]) {
            const resolvedStatus = (p.status || p.buyer_status || 'pending') as BuyerStatus;
            profileMap.set(String(p.email || p.id).toLowerCase(), {
              ...p,
              status: resolvedStatus,
            });
          }
        }

        // Also merge buyer_applications in case a registration only landed in buyer_applications
        if (!params?.role || params.role === 'buyer') {
          const { data: apps, error: appErr } = await client
            .from('buyer_applications')
            .select('*')
            .order('created_at', { ascending: false });
          if (!appErr && Array.isArray(apps)) {
            for (const app of apps as any[]) {
              const emailKey = String(app.business_email || '').trim().toLowerCase();
              if (!emailKey) continue;
              const appStatus = (app.application_status || 'pending') as BuyerStatus;
              if (!profileMap.has(emailKey)) {
                profileMap.set(emailKey, {
                  id: app.user_id || app.id,
                  email: app.business_email,
                  full_name: app.full_name || app.company_name || app.business_email,
                  role: 'buyer',
                  status: appStatus,
                  company_id: app.id,
                  phone: app.phone || '',
                  created_at: app.created_at || new Date().toISOString(),
                  updated_at: app.reviewed_at || app.created_at || new Date().toISOString(),
                });
              } else {
                const existing = profileMap.get(emailKey)!;
                if (!existing.company_id) {
                  existing.company_id = app.id;
                }
              }
            }
          }
        }

        if (profileMap.size > 0) {
          let combined = Array.from(profileMap.values());
          if (params?.status) {
            combined = combined.filter((p) => p.status === params.status);
          }
          return combined;
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getProfiles fallback:', err);
      }
    }

    let result = [...this.profiles];
    if (params?.role) result = result.filter((p) => p.role === params.role);
    if (params?.status) result = result.filter((p) => p.status === params.status);
    return result;
  }

  async getProfileById(id: string): Promise<Profile | null> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (isSupabaseConfigured() && uuidRegex.test(id)) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client.from('profiles').select('*').eq('id', id).maybeSingle();
        if (!error && data) {
          return { ...data, status: data.status || data.buyer_status || 'pending' };
        }
        const { data: app } = await client
          .from('buyer_applications')
          .select('*')
          .or(`user_id.eq.${id},id.eq.${id}`)
          .maybeSingle();
        if (app) {
          return {
            id: app.user_id || app.id,
            email: app.business_email,
            full_name: app.full_name || app.company_name || app.business_email,
            role: 'buyer',
            status: (app.application_status || 'pending') as BuyerStatus,
            company_id: app.id,
            phone: app.phone || '',
            created_at: app.created_at || new Date().toISOString(),
            updated_at: app.reviewed_at || app.created_at || new Date().toISOString(),
          };
        }
      } catch {
        // Fallback
      }
    }
    const p = this.profiles.find((item) => item.id === id);
    return p ? { ...p } : null;
  }

  async getProfileByEmail(email: string): Promise<Profile | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .ilike('email', email)
          .maybeSingle();
        if (!error && data) {
          return { ...data, status: data.status || data.buyer_status || 'pending' };
        }
        const { data: app } = await client
          .from('buyer_applications')
          .select('*')
          .ilike('business_email', email)
          .maybeSingle();
        if (app) {
          return {
            id: app.user_id || app.id,
            email: app.business_email,
            full_name: app.full_name || app.company_name || app.business_email,
            role: 'buyer',
            status: (app.application_status || 'pending') as BuyerStatus,
            company_id: app.id,
            phone: app.phone || '',
            created_at: app.created_at || new Date().toISOString(),
            updated_at: app.reviewed_at || app.created_at || new Date().toISOString(),
          };
        }
      } catch {
        // Fallback
      }
    }
    const p = this.profiles.find((item) => item.email.toLowerCase() === email.toLowerCase());
    return p ? { ...p } : null;
  }

  /** Look up a profile by phone number (digits-only match, last 10 digits). Used for admin login. */
  async getProfileByPhone(phone: string): Promise<Profile | null> {
    const digits = phone.replace(/[^0-9]/g, '');
    if (!digits) return null;
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const last10 = digits.slice(-10);
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .ilike('phone', `%${last10}%`)
          .single();
        if (!error && data) {
          return { ...data, status: data.buyer_status || data.status };
        }
      } catch {
        // Fallback to in-memory
      }
    }
    const p = this.profiles.find((item) => {
      const stored = (item.phone || '').replace(/[^0-9]/g, '');
      return stored.endsWith(digits.slice(-10)) || digits.endsWith(stored.slice(-10));
    });
    return p ? { ...p } : null;
  }

  async createBuyerRegistration(data: {
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    businessType: Company['business_type'];
    country: string;
    website?: string;
    yearsInBusiness?: number;
    expectedOrderVolume?: string;
  }): Promise<{ profile: Profile; company: Company }> {
    const companyId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'comp-' + Math.random().toString(36).substring(2, 9);
    const newCompany: Company = {
      id: companyId,
      company_name: data.companyName,
      business_type: data.businessType,
      country: data.country,
      business_email: data.email,
      phone: data.phone,
      website: data.website,
      years_in_business: data.yearsInBusiness || 1,
      expected_order_volume: data.expectedOrderVolume || 'Under 1,000 units',
      created_at: new Date().toISOString(),
    };
    this.companies.push(newCompany);

    const profileId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'buyer-' + Math.random().toString(36).substring(2, 9);
    const newProfile: Profile = {
      id: profileId,
      email: data.email,
      full_name: data.fullName,
      role: 'buyer',
      status: 'pending',
      company_id: companyId,
      phone: data.phone,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.profiles.push(newProfile);

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        let actualProfileId = profileId;

        // 1. Insert company record cleanly (ignore if companies table schema differs)
        const { error: compErr } = await client.from('companies').insert({
          id: companyId,
          company_name: data.companyName,
          business_type: data.businessType,
          country: data.country,
          business_email: data.email,
          phone: data.phone,
          website: data.website,
          years_in_business: data.yearsInBusiness || 1,
          expected_order_volume: data.expectedOrderVolume || 'Under 1,000 units',
        });

        // 2. Insert into profiles table (try rich columns first, then base schema, creating auth user if FK requires)
        const baseProfileRow: Record<string, any> = {
          id: actualProfileId,
          email: data.email,
          full_name: data.fullName,
          role: 'buyer',
          status: 'pending',
          ...(compErr ? {} : { company_id: companyId }),
          phone: data.phone,
        };

        let { data: insertedProfile, error: profErr } = await client
          .from('profiles')
          .insert({
            ...baseProfileRow,
            company_name: data.companyName,
            country: data.country,
            business_type: data.businessType,
            buyer_status: 'pending',
          })
          .select()
          .maybeSingle();

        if (profErr && this.isMissingColumnError(profErr)) {
          const retryBase = await client
            .from('profiles')
            .insert(baseProfileRow)
            .select()
            .maybeSingle();
          insertedProfile = retryBase.data;
          profErr = retryBase.error;
        }

        // If profiles.id references auth.users(id), create an auth user via Admin API and retry profile insert
        if (profErr && String(profErr.code) === '23503') {
          const { data: authCreated } = await client.auth.admin.createUser({
            email: data.email,
            email_confirm: true,
            user_metadata: { full_name: data.fullName, role: 'buyer' },
          });
          if (authCreated?.user?.id) {
            actualProfileId = authCreated.user.id;
            newProfile.id = actualProfileId;
            const retryWithAuth = await client
              .from('profiles')
              .insert({ ...baseProfileRow, id: actualProfileId })
              .select()
              .maybeSingle();
            insertedProfile = retryWithAuth.data;
          }
        }

        if (insertedProfile?.id) {
          actualProfileId = insertedProfile.id;
          newProfile.id = actualProfileId;
        }

        // 3. Insert into buyer_applications table
        await client.from('buyer_applications').insert({
          user_id: actualProfileId,
          company_name: data.companyName,
          country: data.country,
          business_email: data.email,
          phone: data.phone,
          business_type: data.businessType,
          website: data.website,
          years_in_business: data.yearsInBusiness || 1,
          expected_order_volume: data.expectedOrderVolume || 'Under 1,000 units',
          application_status: 'pending',
        });
      } catch (err) {
        console.warn('[DataStore] Supabase buyer registration fallback:', err);
      }
    }

    await this.logAdminActivity('SYSTEM', 'NEW_BUYER_REGISTRATION', profileId, {
      company: data.companyName,
      country: data.country,
    });

    return { profile: newProfile, company: newCompany };
  }

  async updateBuyerStatus(
    profileId: string,
    status: BuyerStatus,
    adminNotes?: string
  ): Promise<Profile | null> {
    const now = new Date().toISOString();
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isUuid = uuidRegex.test(profileId);

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const existingProfile = await this.getProfileById(profileId);

        // 1. Update profiles safely (retry without buyer_status if that column doesn't exist)
        let profileQuery = client
          .from('profiles')
          .update({ status, buyer_status: status, updated_at: now });
        profileQuery = isUuid
          ? profileQuery.eq('id', profileId)
          : profileQuery.ilike('email', profileId);

        let { error: profUpdErr } = await profileQuery;
        if (profUpdErr && this.isMissingColumnError(profUpdErr)) {
          let retryQuery = client
            .from('profiles')
            .update({ status, updated_at: now });
          retryQuery = isUuid
            ? retryQuery.eq('id', profileId)
            : retryQuery.ilike('email', profileId);
          const retryRes = await retryQuery;
          profUpdErr = retryRes.error;
        }

        // 2. Also update buyer_applications (preserve 'suspended' instead of resetting to 'pending')
        const appUpdatePayload: Record<string, any> = {
          application_status: status,
          reviewed_at: now,
        };
        if (adminNotes !== undefined) {
          appUpdatePayload.admin_notes = adminNotes;
        }

        if (isUuid) {
          await client
            .from('buyer_applications')
            .update(appUpdatePayload)
            .or(`user_id.eq.${profileId},id.eq.${profileId}`);
        }
        if (existingProfile?.email) {
          await client
            .from('buyer_applications')
            .update(appUpdatePayload)
            .ilike('business_email', existingProfile.email);
        }

        const updatedProfile =
          (await this.getProfileById(profileId)) ||
          (existingProfile?.email ? await this.getProfileByEmail(existingProfile.email) : null);

        if (updatedProfile) {
          const idx = this.profiles.findIndex(
            (p) =>
              p.id === updatedProfile.id ||
              p.email.toLowerCase() === updatedProfile.email.toLowerCase()
          );
          if (idx !== -1) {
            this.profiles[idx] = { ...this.profiles[idx], status, updated_at: now };
          }
          await this.logAdminActivity('admin-user-1', `BUYER_${status.toUpperCase()}`, profileId, {
            status,
            notes: adminNotes,
          });
          return { ...updatedProfile, status };
        }
      } catch (err) {
        console.warn('[DataStore] Supabase updateBuyerStatus fallback:', err);
      }
    }

    const index = this.profiles.findIndex(
      (p) => p.id === profileId || p.email.toLowerCase() === profileId.toLowerCase()
    );
    if (index === -1) return null;

    this.profiles[index].status = status;
    this.profiles[index].updated_at = now;

    await this.logAdminActivity('admin-user-1', `BUYER_${status.toUpperCase()}`, profileId, {
      status,
      notes: adminNotes,
    });

    return { ...this.profiles[index] };
  }

  async deleteBuyer(profileId: string): Promise<{ deleted: boolean; buyer?: Profile }> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isUuid = uuidRegex.test(profileId);
    const existing = await this.getProfileById(profileId);

    let deletedAny = false;

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();

        if (isUuid) {
          const { error: appIdErr } = await client
            .from('buyer_applications')
            .delete()
            .or(`user_id.eq.${profileId},id.eq.${profileId}`);
          if (!appIdErr) deletedAny = true;
        }
        if (existing?.email) {
          const { error: appEmailErr } = await client
            .from('buyer_applications')
            .delete()
            .ilike('business_email', existing.email);
          if (!appEmailErr) deletedAny = true;
        }

        const profDelQuery = isUuid
          ? client.from('profiles').delete().eq('id', profileId)
          : client.from('profiles').delete().ilike('email', profileId);
        const { error: profErr } = await profDelQuery;
        if (!profErr) deletedAny = true;
      } catch (err) {
        console.warn('[DataStore] Supabase deleteBuyer fallback:', err);
      }
    }

    const beforeLen = this.profiles.length;
    this.profiles = this.profiles.filter(
      (p) =>
        p.id !== profileId &&
        (!existing?.email || p.email.toLowerCase() !== existing.email.toLowerCase())
    );
    if (this.profiles.length < beforeLen) {
      deletedAny = true;
    }

    if (deletedAny || existing) {
      await this.logAdminActivity('admin-user-1', 'BUYER_DELETED', profileId, {
        email: existing?.email,
      });
      return { deleted: true, buyer: existing || undefined };
    }

    return { deleted: false };
  }

  async getCompanies(): Promise<Company[]> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const [{ data: apps }, { data: comps }] = await Promise.all([
          client.from('buyer_applications').select('*'),
          client.from('companies').select('*'),
        ]);

        const combined: Company[] = [];
        const seenEmails = new Set<string>();

        if (Array.isArray(comps)) {
          for (const c of comps as any[]) {
            combined.push({
              id: c.id,
              company_name: c.company_name,
              business_type: c.business_type,
              country: c.country,
              business_email: c.business_email,
              phone: c.phone,
              website: c.website,
              years_in_business: c.years_in_business || 1,
              expected_order_volume: c.expected_order_volume || 'Under 1,000 units',
              created_at: c.created_at,
            });
            if (c.business_email) seenEmails.add(String(c.business_email).toLowerCase());
          }
        }

        if (Array.isArray(apps)) {
          for (const app of apps as any[]) {
            const emailKey = String(app.business_email || '').toLowerCase();
            if (emailKey && seenEmails.has(emailKey)) continue;
            combined.push({
              id: app.id,
              company_name: app.company_name,
              business_type: app.business_type,
              country: app.country,
              business_email: app.business_email,
              phone: app.phone,
              website: app.website,
              years_in_business: app.years_in_business || 1,
              expected_order_volume: app.expected_order_volume || 'Under 1,000 units',
              created_at: app.created_at,
            });
          }
        }

        if (combined.length > 0) return combined;
      } catch (err) {
        console.warn('[DataStore] Supabase getCompanies fallback:', err);
      }
    }
    return [...this.companies];
  }

  async getCompanyById(id: string): Promise<Company | null> {
    const companies = await this.getCompanies();
    const comp = companies.find((c) => c.id === id);
    return comp ? { ...comp } : null;
  }

  // =================== ENQUIRIES (RFQ) ===================
  async getEnquiries(params?: { buyerId?: string; status?: EnquiryStatus }): Promise<Enquiry[]> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        let query = client
          .from('enquiries')
          .select(`
            *,
            buyer:profiles(*),
            items:enquiry_items(
              *,
              product:products(*)
            )
          `)
          .order('created_at', { ascending: false });

        if (params?.buyerId) {
          query = query.eq('buyer_id', params.buyerId);
        }
        if (params?.status) {
          query = query.eq('enquiry_status', params.status);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data.map((e: any) => ({
            id: e.id,
            reference_number: e.reference_number,
            buyer_id: e.buyer_id,
            company_id: e.buyer?.company_name,
            destination_country: e.destination_country,
            message: e.message,
            preferred_shipping_method: e.preferred_shipping_method,
            status: e.enquiry_status,
            internal_notes: e.internal_notes,
            quotation_file_url: e.quotation_file_url,
            created_at: e.created_at,
            updated_at: e.updated_at,
            buyer: e.buyer ? { ...e.buyer, status: e.buyer.buyer_status || e.buyer.status } : undefined,
            items: (e.items || []).map((it: any) => ({
              id: it.id,
              enquiry_id: it.enquiry_id,
              product_id: it.product_id,
              requested_color: it.requested_color,
              requested_size: it.requested_size,
              requested_quantity: it.quantity,
              target_price_note: it.target_price_note,
              product: it.product ? {
                ...it.product,
                sku: it.product.product_code || it.product.sku,
                title: it.product.product_name || it.product.title,
              } : undefined,
            })),
          }));
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getEnquiries fallback:', err);
      }
    }

    let result = [...this.enquiries];
    if (params?.buyerId) {
      result = result.filter((e) => e.buyer_id === params.buyerId);
    }
    if (params?.status) {
      result = result.filter((e) => e.status === params.status);
    }

    return result.map((enq) => {
      const buyer = this.profiles.find((p) => p.id === enq.buyer_id);
      const company = enq.company_id
        ? this.companies.find((c) => c.id === enq.company_id)
        : undefined;
      const items = (enq.items || []).map((item) => ({
        ...item,
        product: this.products.find((p) => p.id === item.product_id),
      }));
      return { ...enq, buyer, company, items };
    });
  }

  async getEnquiryById(id: string): Promise<Enquiry | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        let query = client
          .from('enquiries')
          .select(`
            *,
            buyer:profiles(*),
            items:enquiry_items(
              *,
              product:products(*)
            )
          `);

        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
        if (isUuid) {
          query = query.eq('id', id);
        } else {
          query = query.eq('reference_number', id);
        }

        const { data, error } = await query.maybeSingle();

        if (!error && data) {
          return {
            id: data.id,
            reference_number: data.reference_number,
            buyer_id: data.buyer_id,
            company_id: data.buyer?.company_name,
            destination_country: data.destination_country,
            message: data.message,
            preferred_shipping_method: data.preferred_shipping_method,
            status: data.enquiry_status,
            internal_notes: data.internal_notes,
            quotation_file_url: data.quotation_file_url,
            created_at: data.created_at,
            updated_at: data.updated_at,
            buyer: data.buyer ? { ...data.buyer, status: data.buyer.buyer_status || data.buyer.status } : undefined,
            items: (data.items || []).map((it: any) => ({
              id: it.id,
              enquiry_id: it.enquiry_id,
              product_id: it.product_id,
              requested_color: it.requested_color || it.colour,
              requested_size: it.requested_size || it.size,
              requested_quantity: it.quantity || it.requested_quantity || 50,
              target_price_note: it.target_price_note,
              product: it.product ? {
                ...it.product,
                sku: it.product.product_code || it.product.sku,
                title: it.product.product_name || it.product.title,
                images: it.product.images || [],
              } : undefined,
            })),
          };
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getEnquiryById fallback:', err);
      }
    }

    const enq = this.enquiries.find((e) => e.id === id || e.reference_number === id);
    if (!enq) return null;
    const buyer = this.profiles.find((p) => p.id === enq.buyer_id);
    const company = enq.company_id
      ? this.companies.find((c) => c.id === enq.company_id)
      : undefined;
    const items = (enq.items || []).map((item) => ({
      ...item,
      product: this.products.find((p) => p.id === item.product_id),
    }));
    return { ...enq, buyer, company, items };
  }

  async createEnquiry(data: {
    buyerId: string;
    companyId?: string;
    destinationCountry: string;
    message?: string;
    preferredShippingMethod?: string;
    items: {
      productId: string;
      requestedColor: string;
      requestedSize: string;
      requestedQuantity: number;
      targetPriceNote?: string;
    }[];
  }): Promise<Enquiry> {
    const count = this.enquiries.length + 1;
    const refNum = `RFQ-${new Date().getFullYear()}-${count.toString().padStart(4, '0')}`;
    const enqId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'enq-' + Math.random().toString(36).substring(2, 9);

    const items = data.items.map((i, idx) => ({
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `item-${enqId}-${idx + 1}`,
      enquiry_id: enqId,
      product_id: i.productId,
      requested_color: i.requestedColor,
      requested_size: i.requestedSize,
      requested_quantity: i.requestedQuantity,
      target_price_note: i.targetPriceNote,
      created_at: new Date().toISOString(),
    }));

    const newEnquiry: Enquiry = {
      id: enqId,
      reference_number: refNum,
      buyer_id: data.buyerId,
      company_id: data.companyId,
      destination_country: data.destinationCountry,
      message: data.message,
      preferred_shipping_method: data.preferredShippingMethod || 'Standard Export Air/Sea',
      status: 'new',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items,
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        await client.from('enquiries').insert({
          id: newEnquiry.id,
          reference_number: newEnquiry.reference_number,
          buyer_id: newEnquiry.buyer_id,
          destination_country: newEnquiry.destination_country,
          message: newEnquiry.message,
          preferred_shipping_method: newEnquiry.preferred_shipping_method,
          enquiry_status: 'new',
        });

        await client.from('enquiry_items').insert(
          items.map((it) => ({
            enquiry_id: newEnquiry.id,
            product_id: it.product_id,
            requested_color: it.requested_color,
            requested_size: it.requested_size,
            quantity: it.requested_quantity,
            target_price_note: it.target_price_note,
          }))
        );

        // Also record in RFQs table
        await client.from('rfqs').insert({
          buyer_id: newEnquiry.buyer_id,
          enquiry_id: newEnquiry.id,
          rfq_number: refNum,
          request_status: 'submitted',
        });
      } catch (err) {
        console.warn('[DataStore] Supabase createEnquiry fallback:', err);
      }
    }

    this.enquiries.unshift(newEnquiry);
    await this.logAdminActivity(data.buyerId, 'SUBMIT_ENQUIRY', refNum, {
      items_count: items.length,
      destination: data.destinationCountry,
    });

    return newEnquiry;
  }

  async updateEnquiryStatus(
    id: string,
    status: EnquiryStatus,
    internalNotes?: string,
    quotationFileUrl?: string
  ): Promise<Enquiry | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const payload: Record<string, any> = {
          enquiry_status: status,
          updated_at: new Date().toISOString(),
        };
        if (internalNotes) payload.internal_notes = internalNotes;
        if (quotationFileUrl) payload.quotation_file_url = quotationFileUrl;

        await client
          .from('enquiries')
          .update(payload)
          .or(`id.eq.${id},reference_number.eq.${id}`);

        const updated = await this.getEnquiryById(id);
        if (updated) {
          await this.logAdminActivity('admin-user-1', 'UPDATE_ENQUIRY_STATUS', updated.reference_number, {
            status,
            notes: internalNotes,
          });
          return updated;
        }
      } catch (err) {
        console.warn('[DataStore] Supabase updateEnquiryStatus fallback:', err);
      }
    }

    const index = this.enquiries.findIndex((e) => e.id === id);
    if (index === -1) return null;

    this.enquiries[index].status = status;
    if (internalNotes) this.enquiries[index].internal_notes = internalNotes;
    if (quotationFileUrl) this.enquiries[index].quotation_file_url = quotationFileUrl;
    this.enquiries[index].updated_at = new Date().toISOString();

    await this.logAdminActivity('admin-user-1', 'UPDATE_ENQUIRY_STATUS', this.enquiries[index].reference_number, {
      status,
      notes: internalNotes,
    });

    return { ...this.enquiries[index] };
  }

  // =================== CATALOGUE UPLOADS & JOBS ===================
  async getUploads(): Promise<CatalogueUpload[]> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('catalogues')
          .select(`
            *,
            jobs:catalogue_jobs(*)
          `)
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((c: any) => ({
            id: c.id,
            admin_id: c.uploaded_by || 'admin-user-1',
            original_filename: c.title,
            file_type: 'application/pdf',
            file_size: Number(c.file_size || 0),
            storage_path: c.original_file_path,
            status: c.processing_status,
            total_items_detected: c.total_pages || 0,
            notes: c.notes,
            created_at: c.created_at,
          }));
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getUploads fallback:', err);
      }
    }

    return [...this.uploads].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async createUpload(data: Omit<CatalogueUpload, 'id' | 'created_at'>): Promise<CatalogueUpload> {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'upl-' + Math.random().toString(36).substring(2, 9);
    const upload: CatalogueUpload = {
      ...data,
      id,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        await client.from('catalogues').insert({
          id,
          title: data.original_filename,
          original_file_path: data.storage_path,
          file_size: data.file_size,
          processing_status: data.status,
          notes: data.notes,
        });
        await client.from('catalogue_jobs').insert({
          catalogue_id: id,
          job_status: data.status === 'processing' ? 'running' : data.status,
          progress: data.status === 'completed' ? 100 : 10,
        });
      } catch (err) {
        console.warn('[DataStore] Supabase createUpload fallback:', err);
      }
    }

    this.uploads.unshift(upload);
    return upload;
  }

  async updateUpload(id: string, updates: Partial<CatalogueUpload>): Promise<CatalogueUpload | null> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const payload: Record<string, any> = {};
        if (updates.status) payload.processing_status = updates.status;
        if (updates.storage_path) payload.original_file_path = updates.storage_path;
        if (updates.total_items_detected !== undefined) payload.total_pages = updates.total_items_detected;

        if (Object.keys(payload).length > 0) {
          await client.from('catalogues').update(payload).eq('id', id);
        }

        if (updates.status) {
          await client.from('catalogue_jobs').update({
            job_status: updates.status === 'processing' ? 'running' : updates.status,
            progress: updates.status === 'completed' ? 100 : updates.status === 'failed' ? 0 : 50,
            completed_at: updates.status === 'completed' || updates.status === 'failed' ? new Date().toISOString() : null,
          }).eq('catalogue_id', id);
        }
      } catch (err) {
        console.warn('[DataStore] Supabase updateUpload fallback:', err);
      }
    }

    const index = this.uploads.findIndex((u) => u.id === id);
    if (index === -1) return null;
    this.uploads[index] = { ...this.uploads[index], ...updates };
    return { ...this.uploads[index] };
  }

  // =================== SETTINGS & LOGS ===================
  async getSiteSettings(): Promise<SiteSettings> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('site_settings')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          this.siteSettings = {
            ...this.siteSettings,
            id: data.id || this.siteSettings.id,
            company_name: data.company_name || this.siteSettings.company_name,
            brand_tagline: data.brand_tagline || this.siteSettings.brand_tagline,
            contact_email: data.contact_email || this.siteSettings.contact_email,
            contact_phone: data.contact_phone || this.siteSettings.contact_phone,
            whatsapp_number: data.whatsapp_number || this.siteSettings.whatsapp_number,
            export_address: data.export_address || this.siteSettings.export_address,
            min_order_quantity_default:
              typeof data.min_order_quantity_default === 'number'
                ? data.min_order_quantity_default
                : this.siteSettings.min_order_quantity_default,
            supported_currencies: Array.isArray(data.supported_currencies)
              ? data.supported_currencies
              : this.siteSettings.supported_currencies,
          };
          return { ...this.siteSettings };
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getSiteSettings fallback:', err);
      }
    }
    return { ...this.siteSettings };
  }

  async updateSiteSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
    const current = await this.getSiteSettings();
    const merged: SiteSettings = { ...current, ...updates };
    this.siteSettings = merged;

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data: existingRow } = await client
          .from('site_settings')
          .select('id')
          .limit(1)
          .maybeSingle();

        const dbPayload: Record<string, any> = {
          company_name: merged.company_name,
          brand_tagline: merged.brand_tagline,
          contact_email: merged.contact_email,
          contact_phone: merged.contact_phone,
          whatsapp_number: merged.whatsapp_number,
          export_address: merged.export_address,
          min_order_quantity_default: merged.min_order_quantity_default,
          supported_currencies: merged.supported_currencies,
          updated_at: new Date().toISOString(),
        };

        if (existingRow?.id) {
          await client.from('site_settings').update(dbPayload).eq('id', existingRow.id);
        } else {
          await client.from('site_settings').insert(dbPayload);
        }
      } catch (err) {
        console.warn('[DataStore] Supabase updateSiteSettings fallback:', err);
      }
    }

    return { ...this.siteSettings };
  }

  async getAdminActivityLogs(): Promise<AdminActivityLog[]> {
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('admin_activity_logs')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((l: any) => ({
            id: l.id,
            admin_id: l.admin_id || 'system',
            action_type: l.action,
            target_resource: `${l.entity_type}:${l.entity_id}`,
            details: l.details,
            created_at: l.created_at,
          }));
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getAdminActivityLogs fallback:', err);
      }
    }

    return [...this.activityLogs].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async logAdminActivity(
    adminId: string,
    actionType: string,
    targetResource: string,
    details?: Record<string, any>
  ): Promise<void> {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'log-' + Math.random().toString(36).substring(2, 9);
    // Verified API routes persist full audit logs via recordAdminAuditEvent().
    // Keep only a lightweight in-memory trace here so unauthenticated/legacy callers don't insert dummy DB rows.
    this.activityLogs.unshift({
      id,
      admin_id: adminId,
      action_type: actionType,
      target_resource: targetResource,
      details,
      created_at: new Date().toISOString(),
    });
  }

  // =================== HERO SLIDER ===================
  private isValidHeroImageUrl(url?: string): boolean {
    const trimmed = String(url || '').trim();
    if (!trimmed) return false;
    return (
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      (trimmed.startsWith('/') && trimmed.length > 1)
    );
  }

  private isValidHeroCtaUrl(url?: string): boolean {
    const trimmed = String(url || '').trim();
    if (!trimmed) return true;
    return (
      trimmed.startsWith('/') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://')
    );
  }

  private isMissingHeroTableError(err: any): boolean {
    const code = String(err?.code || '');
    const msg = String(err?.message || '').toLowerCase();
    return (
      code === '42P01' ||
      code === 'PGRST205' ||
      ((msg.includes('hero_slides') || msg.includes('hero_slider_settings')) &&
        (msg.includes('does not exist') || msg.includes('schema cache')))
    );
  }

  private getHeroFallbackFilePath(): string {
    return path.join(process.cwd(), '.data', 'hero-slider.json');
  }

  private readHeroFallbackFromDisk(): {
    slides?: HeroSlide[];
    settings?: HeroSliderSettings;
  } | null {
    try {
      const filePath = this.getHeroFallbackFilePath();
      if (!fs.existsSync(filePath)) return null;
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  private writeHeroFallbackToDisk(): void {
    try {
      const filePath = this.getHeroFallbackFilePath();
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(
        filePath,
        JSON.stringify(
          {
            slides: this.heroSlides,
            settings: this.heroSliderSettings,
          },
          null,
          2
        ),
        'utf8'
      );
    } catch {
      // Ignore write errors on read-only filesystems
    }
  }

  async getHeroSliderConfig(params?: { activeOnly?: boolean }): Promise<{
    slides: HeroSlide[];
    settings: HeroSliderSettings;
  }> {
    let slides: HeroSlide[] = [];
    let settings: HeroSliderSettings = { ...this.heroSliderSettings };
    let loadedSlidesFromDb = false;

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const [{ data: slidesData, error: slidesErr }, { data: settingsData, error: settingsErr }] =
          await Promise.all([
            client
              .from('hero_slides')
              .select('*')
              .order('display_order', { ascending: true })
              .order('created_at', { ascending: true }),
            client.from('hero_slider_settings').select('*').eq('id', 'default').maybeSingle(),
          ]);

        if (!slidesErr && Array.isArray(slidesData)) {
          slides = slidesData.map((s: any) => ({
            id: s.id,
            image_url: s.image_url,
            mobile_image_url: s.mobile_image_url || '',
            heading: s.heading || '',
            subtitle: s.subtitle || '',
            cta_text: s.cta_text || '',
            cta_url: s.cta_url || '',
            secondary_cta_text: s.secondary_cta_text || '',
            secondary_cta_url: s.secondary_cta_url || '',
            is_active: s.is_active !== false,
            display_order: typeof s.display_order === 'number' ? s.display_order : 1,
            created_at: s.created_at || new Date().toISOString(),
            updated_at: s.updated_at || s.created_at || new Date().toISOString(),
          }));
          loadedSlidesFromDb = true;
          if (slides.length > 0) {
            this.heroSlides = [...slides];
          }
        } else if (slidesErr && !this.isMissingHeroTableError(slidesErr)) {
          console.warn('[DataStore] Supabase getHeroSliderConfig slides error:', slidesErr);
        }

        if (!settingsErr && settingsData) {
          settings = {
            id: settingsData.id,
            autoplay_interval_seconds:
              typeof settingsData.autoplay_interval_seconds === 'number'
                ? settingsData.autoplay_interval_seconds
                : 5,
            updated_at: settingsData.updated_at || new Date().toISOString(),
          };
          this.heroSliderSettings = { ...settings };
        }
      } catch (err) {
        console.warn('[DataStore] Supabase getHeroSliderConfig fallback:', err);
      }
    }

    if (!loadedSlidesFromDb || slides.length === 0) {
      const diskFallback = this.readHeroFallbackFromDisk();
      if (diskFallback?.slides && Array.isArray(diskFallback.slides) && diskFallback.slides.length > 0) {
        this.heroSlides = diskFallback.slides;
        slides = [...diskFallback.slides];
      } else {
        slides = [...this.heroSlides];
      }
      if (diskFallback?.settings) {
        this.heroSliderSettings = diskFallback.settings;
        settings = { ...diskFallback.settings };
      }
    }

    slides.sort((a, b) => {
      if (a.display_order !== b.display_order) return a.display_order - b.display_order;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });

    if (params?.activeOnly) {
      const active = slides.filter((s) => s.is_active && this.isValidHeroImageUrl(s.image_url));
      return {
        slides: active.length > 0 ? active : [...initialHeroSlides],
        settings,
      };
    }

    return { slides, settings };
  }

  async createHeroSlide(input: {
    image_url: string;
    mobile_image_url?: string;
    heading?: string;
    subtitle?: string;
    cta_text?: string;
    cta_url?: string;
    secondary_cta_text?: string;
    secondary_cta_url?: string;
    is_active?: boolean;
    display_order?: number;
  }): Promise<HeroSlide> {
    const imageUrl = String(input.image_url || '').trim();
    if (!this.isValidHeroImageUrl(imageUrl)) {
      throw new Error('A valid hero image URL or uploaded image is required.');
    }
    const mobileImageUrl = String(input.mobile_image_url || '').trim();
    if (mobileImageUrl && !this.isValidHeroImageUrl(mobileImageUrl)) {
      throw new Error('Mobile hero image URL is invalid.');
    }
    const ctaUrl = String(input.cta_url || '').trim();
    const secondaryCtaUrl = String(input.secondary_cta_url || '').trim();
    if (!this.isValidHeroCtaUrl(ctaUrl) || !this.isValidHeroCtaUrl(secondaryCtaUrl)) {
      throw new Error('CTA destination must be a valid website route (e.g. /catalogue) or https:// URL.');
    }

    const { slides } = await this.getHeroSliderConfig({ activeOnly: false });
    const maxOrder = slides.reduce((max, s) => (s.display_order > max ? s.display_order : max), 0);
    const displayOrder =
      typeof input.display_order === 'number' && !Number.isNaN(input.display_order)
        ? Math.max(1, Math.floor(input.display_order))
        : maxOrder + 1;

    const now = new Date().toISOString();
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : 'slide-' + Math.random().toString(36).substring(2, 10);

    const newSlide: HeroSlide = {
      id,
      image_url: imageUrl,
      mobile_image_url: mobileImageUrl,
      heading: String(input.heading || '').trim(),
      subtitle: String(input.subtitle || '').trim(),
      cta_text: String(input.cta_text || '').trim(),
      cta_url: ctaUrl,
      secondary_cta_text: String(input.secondary_cta_text || '').trim(),
      secondary_cta_url: secondaryCtaUrl,
      is_active: input.is_active !== false,
      display_order: displayOrder,
      created_at: now,
      updated_at: now,
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data: inserted, error } = await client
          .from('hero_slides')
          .insert({
            id: newSlide.id,
            image_url: newSlide.image_url,
            mobile_image_url: newSlide.mobile_image_url,
            heading: newSlide.heading,
            subtitle: newSlide.subtitle,
            cta_text: newSlide.cta_text,
            cta_url: newSlide.cta_url,
            secondary_cta_text: newSlide.secondary_cta_text,
            secondary_cta_url: newSlide.secondary_cta_url,
            is_active: newSlide.is_active,
            display_order: newSlide.display_order,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();

        if (!error && inserted) {
          const mapped = inserted as HeroSlide;
          this.heroSlides.push(mapped);
          return mapped;
        }
        if (error && !this.isMissingHeroTableError(error)) {
          throw new Error(error.message || 'Failed to save hero slide.');
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingHeroTableError(err)) {
          throw err;
        }
      }
    }

    this.heroSlides.push(newSlide);
    this.writeHeroFallbackToDisk();
    return newSlide;
  }

  async updateHeroSlide(
    id: string,
    updates: Partial<Omit<HeroSlide, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<HeroSlide | null> {
    const { slides } = await this.getHeroSliderConfig({ activeOnly: false });
    const existing = slides.find((s) => s.id === id);
    if (!existing) return null;

    const nextImageUrl =
      updates.image_url !== undefined ? String(updates.image_url).trim() : existing.image_url;
    if (!this.isValidHeroImageUrl(nextImageUrl)) {
      throw new Error('A valid hero image URL or uploaded image is required.');
    }

    const nextMobileUrl =
      updates.mobile_image_url !== undefined
        ? String(updates.mobile_image_url).trim()
        : existing.mobile_image_url || '';
    if (nextMobileUrl && !this.isValidHeroImageUrl(nextMobileUrl)) {
      throw new Error('Mobile hero image URL is invalid.');
    }

    const nextCtaUrl =
      updates.cta_url !== undefined ? String(updates.cta_url).trim() : existing.cta_url;
    const nextSecUrl =
      updates.secondary_cta_url !== undefined
        ? String(updates.secondary_cta_url).trim()
        : existing.secondary_cta_url || '';
    if (!this.isValidHeroCtaUrl(nextCtaUrl) || !this.isValidHeroCtaUrl(nextSecUrl)) {
      throw new Error('CTA destination must be a valid website route (e.g. /catalogue) or https:// URL.');
    }

    const nextIsActive =
      updates.is_active !== undefined ? Boolean(updates.is_active) : existing.is_active;

    // STRICT VALIDATION: At least ONE valid active hero image must always exist
    if (!nextIsActive) {
      const otherActiveValid = slides.filter(
        (s) => s.id !== id && s.is_active && this.isValidHeroImageUrl(s.image_url)
      );
      if (otherActiveValid.length === 0) {
        throw new Error(
          'At least one active hero slide with a valid image must remain enabled. Add or activate another slide before disabling this one.'
        );
      }
    }

    const now = new Date().toISOString();
    const updatedSlide: HeroSlide = {
      ...existing,
      image_url: nextImageUrl,
      mobile_image_url: nextMobileUrl,
      heading: updates.heading !== undefined ? String(updates.heading).trim() : existing.heading,
      subtitle: updates.subtitle !== undefined ? String(updates.subtitle).trim() : existing.subtitle,
      cta_text: updates.cta_text !== undefined ? String(updates.cta_text).trim() : existing.cta_text,
      cta_url: nextCtaUrl,
      secondary_cta_text:
        updates.secondary_cta_text !== undefined
          ? String(updates.secondary_cta_text).trim()
          : existing.secondary_cta_text || '',
      secondary_cta_url: nextSecUrl,
      is_active: nextIsActive,
      display_order:
        updates.display_order !== undefined && !Number.isNaN(Number(updates.display_order))
          ? Math.max(1, Math.floor(Number(updates.display_order)))
          : existing.display_order,
      updated_at: now,
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data, error } = await client
          .from('hero_slides')
          .update({
            image_url: updatedSlide.image_url,
            mobile_image_url: updatedSlide.mobile_image_url,
            heading: updatedSlide.heading,
            subtitle: updatedSlide.subtitle,
            cta_text: updatedSlide.cta_text,
            cta_url: updatedSlide.cta_url,
            secondary_cta_text: updatedSlide.secondary_cta_text,
            secondary_cta_url: updatedSlide.secondary_cta_url,
            is_active: updatedSlide.is_active,
            display_order: updatedSlide.display_order,
            updated_at: now,
          })
          .eq('id', id)
          .select()
          .maybeSingle();

        if (error && !this.isMissingHeroTableError(error)) {
          throw new Error(error.message || 'Failed to update hero slide.');
        }
        if (!error && data) {
          const idx = this.heroSlides.findIndex((s) => s.id === id);
          if (idx !== -1) this.heroSlides[idx] = data as HeroSlide;
          else this.heroSlides.push(data as HeroSlide);
          return data as HeroSlide;
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingHeroTableError(err)) {
          throw err;
        }
      }
    }

    const memIdx = this.heroSlides.findIndex((s) => s.id === id);
    if (memIdx !== -1) this.heroSlides[memIdx] = updatedSlide;
    else this.heroSlides.push(updatedSlide);
    this.writeHeroFallbackToDisk();
    return updatedSlide;
  }

  async deleteHeroSlide(id: string): Promise<{ deletedSlide: HeroSlide }> {
    const { slides } = await this.getHeroSliderConfig({ activeOnly: false });
    const target = slides.find((s) => s.id === id);
    if (!target) {
      throw new Error('Hero slide not found.');
    }

    // STRICT VALIDATION: Never leave zero active valid hero images
    const remainingActiveValid = slides.filter(
      (s) => s.id !== id && s.is_active && this.isValidHeroImageUrl(s.image_url)
    );
    if (remainingActiveValid.length === 0) {
      throw new Error(
        'Cannot delete the final active hero image. At least one active hero slide must always remain on the homepage.'
      );
    }

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { error } = await client.from('hero_slides').delete().eq('id', id);
        if (error && !this.isMissingHeroTableError(error)) {
          throw new Error(error.message || 'Failed to delete hero slide.');
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingHeroTableError(err)) {
          throw err;
        }
      }
    }

    this.heroSlides = this.heroSlides.filter((s) => s.id !== id);
    this.writeHeroFallbackToDisk();
    return { deletedSlide: target };
  }

  async reorderHeroSlides(orderedIds: string[]): Promise<HeroSlide[]> {
    const { slides } = await this.getHeroSliderConfig({ activeOnly: false });
    const byId = new Map(slides.map((s) => [s.id, s]));
    const now = new Date().toISOString();
    const updated: HeroSlide[] = [];

    let order = 1;
    for (const id of orderedIds) {
      const slide = byId.get(id);
      if (slide) {
        updated.push({ ...slide, display_order: order++, updated_at: now });
        byId.delete(id);
      }
    }
    for (const leftover of Array.from(byId.values())) {
      updated.push({ ...leftover, display_order: order++, updated_at: now });
    }

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        for (const s of updated) {
          const { error } = await client
            .from('hero_slides')
            .update({ display_order: s.display_order, updated_at: now })
            .eq('id', s.id);
          if (error && !this.isMissingHeroTableError(error)) {
            throw new Error(error.message || 'Failed to reorder hero slides.');
          }
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingHeroTableError(err)) {
          throw err;
        }
      }
    }

    this.heroSlides = updated;
    this.writeHeroFallbackToDisk();
    return updated;
  }

  async updateHeroSliderSettings(autoplayIntervalSeconds: number): Promise<HeroSliderSettings> {
    const num = Number(autoplayIntervalSeconds);
    if (Number.isNaN(num) || num < 2 || num > 30) {
      throw new Error('Autoplay interval must be between 2 and 30 seconds.');
    }

    const seconds = Math.round(num);
    const now = new Date().toISOString();
    const nextSettings: HeroSliderSettings = {
      id: 'default',
      autoplay_interval_seconds: seconds,
      updated_at: now,
    };

    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { error } = await client
          .from('hero_slider_settings')
          .upsert({
            id: 'default',
            autoplay_interval_seconds: seconds,
            updated_at: now,
          });
        if (error && !this.isMissingHeroTableError(error)) {
          throw new Error(error.message || 'Failed to update hero slider settings.');
        }
      } catch (err: any) {
        if (err?.message && !this.isMissingHeroTableError(err)) {
          throw err;
        }
      }
    }

    this.heroSliderSettings = nextSettings;
    this.writeHeroFallbackToDisk();
    return nextSettings;
  }
}

const globalStore = (global as any).__iqueen_data_store || new HybridDataStore();
(global as any).__iqueen_data_store = globalStore;

export const dataStore = globalStore as HybridDataStore;
