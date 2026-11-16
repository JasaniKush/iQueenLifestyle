import {
  Product,
  Collection,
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
  initialCompanies,
  initialProfiles,
  initialEnquiries,
  initialSiteSettings,
} from './sample-data';

// Persistent in-memory store across requests in dev mode
class DataStore {
  private products: Product[] = [...initialProducts];
  private collections: Collection[] = [...initialCollections];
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
      details: { message: 'iQueen Lifestyle catalogue platform initialized' },
      created_at: new Date().toISOString(),
    },
  ];

  // =================== PRODUCTS ===================
  async getProducts(params?: {
    status?: ProductStatus | 'all';
    category?: string;
    search?: string;
    collectionSlug?: string;
    featured?: boolean;
  }): Promise<Product[]> {
    let result = [...this.products];

    if (params?.status && params.status !== 'all') {
      result = result.filter((p) => p.status === params.status);
    }
    if (params?.category && params.category !== 'all') {
      result = result.filter(
        (p) => p.category.toLowerCase() === params.category!.toLowerCase()
      );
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
    const product = this.products.find((p) => p.id === id);
    return product ? { ...product } : null;
  }

  async getProductBySku(sku: string): Promise<Product | null> {
    const product = this.products.find((p) => p.sku.toLowerCase() === sku.toLowerCase());
    return product ? { ...product } : null;
  }

  async createProduct(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const newProduct: Product = {
      ...data,
      id: 'prod-' + Math.random().toString(36).substring(2, 9),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      images: data.images || [],
      variants: data.variants || [],
    };
    this.products.unshift(newProduct);
    await this.logAdminActivity('admin-user-1', 'CREATE_PRODUCT', newProduct.sku, { title: newProduct.title });
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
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
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) return false;
    const [deleted] = this.products.splice(index, 1);
    await this.logAdminActivity('admin-user-1', 'DELETE_PRODUCT', deleted.sku, { id });
    return true;
  }

  // =================== COLLECTIONS ===================
  async getCollections(): Promise<Collection[]> {
    return [...this.collections].sort((a, b) => a.display_order - b.display_order);
  }

  async getCollectionBySlug(slug: string): Promise<Collection | null> {
    const col = this.collections.find((c) => c.slug === slug);
    return col ? { ...col } : null;
  }

  async createCollection(data: Omit<Collection, 'id' | 'created_at'>): Promise<Collection> {
    const newCol: Collection = {
      ...data,
      id: 'col-' + Math.random().toString(36).substring(2, 9),
      created_at: new Date().toISOString(),
    };
    this.collections.push(newCol);
    return newCol;
  }

  // =================== PROFILES & BUYERS ===================
  async getProfiles(params?: { role?: string; status?: BuyerStatus }): Promise<Profile[]> {
    let result = [...this.profiles];
    if (params?.role) {
      result = result.filter((p) => p.role === params.role);
    }
    if (params?.status) {
      result = result.filter((p) => p.status === params.status);
    }
    return result;
  }

  async getProfileById(id: string): Promise<Profile | null> {
    const p = this.profiles.find((item) => item.id === id);
    return p ? { ...p } : null;
  }

  async getProfileByEmail(email: string): Promise<Profile | null> {
    const p = this.profiles.find((item) => item.email.toLowerCase() === email.toLowerCase());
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
    const companyId = 'comp-' + Math.random().toString(36).substring(2, 9);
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

    const profileId = 'buyer-' + Math.random().toString(36).substring(2, 9);
    const newProfile: Profile = {
      id: profileId,
      email: data.email,
      full_name: data.fullName,
      role: 'buyer',
      status: 'pending', // Explicit pending requirement!
      company_id: companyId,
      phone: data.phone,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.profiles.push(newProfile);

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
    const index = this.profiles.findIndex((p) => p.id === profileId);
    if (index === -1) return null;

    this.profiles[index].status = status;
    this.profiles[index].updated_at = new Date().toISOString();

    if (this.profiles[index].company_id && adminNotes) {
      const compIndex = this.companies.findIndex(
        (c) => c.id === this.profiles[index].company_id
      );
      if (compIndex !== -1) {
        this.companies[compIndex].verification_notes = adminNotes;
      }
    }

    await this.logAdminActivity('admin-user-1', `BUYER_${status.toUpperCase()}`, profileId, {
      status,
      notes: adminNotes,
    });

    return { ...this.profiles[index] };
  }

  // =================== COMPANIES ===================
  async getCompanies(): Promise<Company[]> {
    return [...this.companies];
  }

  async getCompanyById(id: string): Promise<Company | null> {
    const comp = this.companies.find((c) => c.id === id);
    return comp ? { ...comp } : null;
  }

  // =================== ENQUIRIES (RFQ) ===================
  async getEnquiries(params?: { buyerId?: string; status?: EnquiryStatus }): Promise<Enquiry[]> {
    let result = [...this.enquiries];
    if (params?.buyerId) {
      result = result.filter((e) => e.buyer_id === params.buyerId);
    }
    if (params?.status) {
      result = result.filter((e) => e.status === params.status);
    }

    // Attach buyer & company & items with product data
    return result.map((enq) => {
      const buyer = this.profiles.find((p) => p.id === enq.buyer_id);
      const company = enq.company_id
        ? this.companies.find((c) => c.id === enq.company_id)
        : undefined;
      const items = (enq.items || []).map((item) => ({
        ...item,
        product: this.products.find((p) => p.id === item.product_id),
      }));
      return {
        ...enq,
        buyer,
        company,
        items,
      };
    });
  }

  async getEnquiryById(id: string): Promise<Enquiry | null> {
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
    const enqId = 'enq-' + Math.random().toString(36).substring(2, 9);

    const items = data.items.map((i, idx) => ({
      id: `item-${enqId}-${idx + 1}`,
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

  // =================== FAVORITES / WISHLIST ===================
  async getBuyerFavorites(buyerId: string): Promise<Product[]> {
    const productIds = this.favorites
      .filter((f) => f.buyer_id === buyerId)
      .map((f) => f.product_id);
    return this.products.filter((p) => productIds.includes(p.id));
  }

  async toggleBuyerFavorite(buyerId: string, productId: string): Promise<boolean> {
    const index = this.favorites.findIndex(
      (f) => f.buyer_id === buyerId && f.product_id === productId
    );
    if (index > -1) {
      this.favorites.splice(index, 1);
      return false; // removed
    } else {
      this.favorites.push({
        id: 'fav-' + Math.random().toString(36).substring(2, 9),
        buyer_id: buyerId,
        product_id: productId,
        created_at: new Date().toISOString(),
      });
      return true; // added
    }
  }

  // =================== CATALOGUE UPLOADS & JOBS ===================
  async getUploads(): Promise<CatalogueUpload[]> {
    return [...this.uploads].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async createUpload(data: Omit<CatalogueUpload, 'id' | 'created_at'>): Promise<CatalogueUpload> {
    const upload: CatalogueUpload = {
      ...data,
      id: 'upl-' + Math.random().toString(36).substring(2, 9),
      created_at: new Date().toISOString(),
    };
    this.uploads.unshift(upload);
    return upload;
  }

  async updateUpload(id: string, updates: Partial<CatalogueUpload>): Promise<CatalogueUpload | null> {
    const index = this.uploads.findIndex((u) => u.id === id);
    if (index === -1) return null;
    this.uploads[index] = { ...this.uploads[index], ...updates };
    return { ...this.uploads[index] };
  }

  // =================== SETTINGS & LOGS ===================
  async getSiteSettings(): Promise<SiteSettings> {
    return { ...this.siteSettings };
  }

  async updateSiteSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
    this.siteSettings = { ...this.siteSettings, ...updates };
    return { ...this.siteSettings };
  }

  async getAdminActivityLogs(): Promise<AdminActivityLog[]> {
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
    this.activityLogs.unshift({
      id: 'log-' + Math.random().toString(36).substring(2, 9),
      admin_id: adminId,
      action_type: actionType,
      target_resource: targetResource,
      details,
      created_at: new Date().toISOString(),
    });
  }
}

// Singleton global in memory instance
const globalStore = (global as any).__iqueen_data_store || new DataStore();
if (process.env.NODE_ENV !== 'production') {
  (global as any).__iqueen_data_store = globalStore;
}

export const dataStore = globalStore as DataStore;
