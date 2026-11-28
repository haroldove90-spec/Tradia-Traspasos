import { supabase, sanitizeUrl } from '../lib/supabase';
import {
  BuyerLeadMessage,
  CategoryItem,
  FaqItem,
  FormSubmissionItem,
  FormSubmissionStatus,
  FormSubmissionType,
  GuideItem,
  HeroSlide,
  LeadStatus,
  PublishPlan,
  SiteSettings,
  TestimonialItem,
  TraspasoListing,
  UserProfile,
  UserRole,
  ValuationMultiplier,
} from '../types/traspaso';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_FORMS_CONFIG,
  DEFAULT_GUIDES,
  DEFAULT_PLANS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VALUATION_MULTIPLIERS,
} from '../data/defaultCmsData';
import { INITIAL_LISTINGS } from '../data/mockTraspasos';

export interface AppDataBundle {
  connected: boolean;
  schemaMissing: boolean;
  permissionsMissing: boolean;
  errorMessage?: string;
  settings: SiteSettings;
  categories: CategoryItem[];
  listings: TraspasoListing[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  guides: GuideItem[];
  plans: PublishPlan[];
  valuationMultipliers: ValuationMultiplier[];
}

// ---------- Mappers (DB snake_case <-> TS camelCase) ----------

function mapListingFromDb(row: any): TraspasoListing {
  const images = Array.isArray(row.images)
    ? row.images.map((u: string) => sanitizeUrl(u)).filter(Boolean)
    : [];
  return {
    id: row.id,
    ownerId: row.owner_id ?? null,
    title: row.title,
    slug: row.slug,
    description: row.description,
    category: row.category,
    categoryLabel: row.category_label,
    price: Number(row.price) || 0,
    monthlyRent: Number(row.monthly_rent) || 0,
    monthlySales: Number(row.monthly_sales) || 0,
    estimatedProfit: Number(row.estimated_profit) || 0,
    profitMargin: Number(row.profit_margin) || 0,
    areaSqMeters: Number(row.area_sq_meters) || 0,
    employeesCount: Number(row.employees_count) || 0,
    businessAgeYears: Number(row.business_age_years) || 0,
    roiMonths: Number(row.roi_months) || 0,
    location: {
      state: row.state || 'Ciudad de México',
      cityOrMunicipality: row.city_or_municipality || '',
      neighborhood: row.neighborhood || '',
      lat: Number(row.lat) || 19.4326,
      lng: Number(row.lng) || -99.1332,
      isConfidentialLocation: Boolean(row.is_confidential_location),
    },
    operationStatus: row.operation_status === 'cerrado_equipado' ? 'cerrado_equipado' : 'activa',
    status: row.status || 'activo',
    includedAssets: Array.isArray(row.included_assets) ? row.included_assets : [],
    leaseTerms: {
      yearsRemaining: Number(row.lease_terms?.yearsRemaining ?? 3),
      isRenewable: Boolean(row.lease_terms?.isRenewable ?? true),
      guarantorRequired: String(row.lease_terms?.guarantorRequired ?? 'Aval o póliza jurídica'),
      securityDepositMonths: Number(row.lease_terms?.securityDepositMonths ?? 2),
    },
    licenses: {
      hasLiquorLicense: Boolean(row.licenses?.hasLiquorLicense),
      hasTradeMark: Boolean(row.licenses?.hasTradeMark),
      includesLegalEntity: Boolean(row.licenses?.includesLegalEntity),
      sanitaryPermits: Boolean(row.licenses?.sanitaryPermits ?? true),
    },
    reasonForTransfer: row.reason_for_transfer || '',
    images: images.length > 0 ? images : ['/src/assets/images/biz_cafeteria_artesanal_1794418592963.jpg'],
    verified: Boolean(row.verified),
    featured: Boolean(row.featured),
    opportunityBadge: Boolean(row.opportunity_badge),
    publishedAt: row.published_at || new Date().toISOString().split('T')[0],
    viewsCount: Number(row.views_count) || 0,
    leadsCount: Number(row.leads_count) || 0,
    contactPhone: row.contact_phone || '',
    sellerName: row.seller_name || '',
    sellerType: row.seller_type === 'broker' ? 'broker' : 'propietario',
  };
}

function mapListingToDb(listing: TraspasoListing) {
  return {
    id: listing.id,
    owner_id: listing.ownerId ?? null,
    title: listing.title.trim(),
    slug: listing.slug.trim(),
    description: listing.description.trim(),
    category: listing.category,
    category_label: listing.categoryLabel,
    price: listing.price,
    monthly_rent: listing.monthlyRent,
    monthly_sales: listing.monthlySales,
    estimated_profit: listing.estimatedProfit,
    profit_margin: listing.profitMargin,
    area_sq_meters: listing.areaSqMeters,
    employees_count: listing.employeesCount,
    business_age_years: listing.businessAgeYears,
    roi_months: listing.roiMonths,
    state: listing.location.state,
    city_or_municipality: listing.location.cityOrMunicipality,
    neighborhood: listing.location.neighborhood,
    lat: listing.location.lat,
    lng: listing.location.lng,
    is_confidential_location: Boolean(listing.location.isConfidentialLocation),
    operation_status: listing.operationStatus,
    status: listing.status,
    included_assets: listing.includedAssets,
    lease_terms: listing.leaseTerms,
    licenses: listing.licenses,
    reason_for_transfer: listing.reasonForTransfer,
    images: listing.images.map((u) => sanitizeUrl(u)).filter(Boolean),
    verified: listing.verified,
    featured: listing.featured,
    opportunity_badge: listing.opportunityBadge,
    published_at: listing.publishedAt,
    views_count: listing.viewsCount,
    leads_count: listing.leadsCount,
    contact_phone: listing.contactPhone,
    seller_name: listing.sellerName,
    seller_type: listing.sellerType,
  };
}

function mapSettingsFromDb(row: any): SiteSettings {
  if (!row) return DEFAULT_SITE_SETTINGS;

  const rawSlides: HeroSlide[] =
    Array.isArray(row.hero_slides) && row.hero_slides.length > 0
      ? row.hero_slides.map((s: any, idx: number) => ({
          id: s.id || `slide-${idx + 1}`,
          imageUrl: sanitizeUrl(s.imageUrl, DEFAULT_SITE_SETTINGS.heroImageUrl),
          badge: s.badge || '',
          title: s.title || '',
          subtitle: s.subtitle || '',
          buttonText: s.buttonText || 'Ver más',
          buttonAction: s.buttonAction || 'catalog',
          active: s.active !== false,
        }))
      : DEFAULT_SITE_SETTINGS.heroSlides;

  const vis = row.section_visibility && typeof row.section_visibility === 'object' ? row.section_visibility : {};

  return {
    id: 1,
    brandName: row.brand_name || DEFAULT_SITE_SETTINGS.brandName,
    logoUrl: sanitizeUrl(row.logo_url, DEFAULT_SITE_SETTINGS.logoUrl),
    primaryColor: row.primary_color || DEFAULT_SITE_SETTINGS.primaryColor,
    accentColor: row.accent_color || DEFAULT_SITE_SETTINGS.accentColor,
    contactPhone: row.contact_phone || DEFAULT_SITE_SETTINGS.contactPhone,
    whatsappNumber: row.whatsapp_number || DEFAULT_SITE_SETTINGS.whatsappNumber,
    contactEmail: row.contact_email || DEFAULT_SITE_SETTINGS.contactEmail,
    officeAddress: row.office_address || DEFAULT_SITE_SETTINGS.officeAddress,
    officeHours: row.office_hours || DEFAULT_SITE_SETTINGS.officeHours,
    footerBio: row.footer_bio || DEFAULT_SITE_SETTINGS.footerBio,
    footerDisclaimer: row.footer_disclaimer || DEFAULT_SITE_SETTINGS.footerDisclaimer,
    heroBadge: row.hero_badge || DEFAULT_SITE_SETTINGS.heroBadge,
    heroSubBadge: row.hero_sub_badge || DEFAULT_SITE_SETTINGS.heroSubBadge,
    heroTitleLine1: row.hero_title_line1 || DEFAULT_SITE_SETTINGS.heroTitleLine1,
    heroTitleHighlight: row.hero_title_highlight || DEFAULT_SITE_SETTINGS.heroTitleHighlight,
    heroTitleLine2: row.hero_title_line2 || DEFAULT_SITE_SETTINGS.heroTitleLine2,
    heroSubtitle: row.hero_subtitle || DEFAULT_SITE_SETTINGS.heroSubtitle,
    heroImageUrl: sanitizeUrl(row.hero_image_url, DEFAULT_SITE_SETTINGS.heroImageUrl),
    heroUseSlider: row.hero_use_slider !== undefined ? Boolean(row.hero_use_slider) : DEFAULT_SITE_SETTINGS.heroUseSlider,
    heroSlides: rawSlides,
    heroTrustPoints:
      Array.isArray(row.hero_trust_points) && row.hero_trust_points.length > 0
        ? row.hero_trust_points
        : DEFAULT_SITE_SETTINGS.heroTrustPoints,
    sectionVisibility: {
      ...DEFAULT_SITE_SETTINGS.sectionVisibility,
      ...vis,
    },
    contactPhones:
      Array.isArray(row.contact_phones) && row.contact_phones.length > 0
        ? row.contact_phones
        : DEFAULT_SITE_SETTINGS.contactPhones,
    contactEmails:
      Array.isArray(row.contact_emails) && row.contact_emails.length > 0
        ? row.contact_emails
        : DEFAULT_SITE_SETTINGS.contactEmails,
    contactLinks:
      Array.isArray(row.contact_links) && row.contact_links.length > 0
        ? row.contact_links.map((l: any) => ({ ...l, url: sanitizeUrl(l.url, '#') }))
        : DEFAULT_SITE_SETTINGS.contactLinks,
    socialLinks:
      Array.isArray(row.social_links) && row.social_links.length > 0
        ? row.social_links.map((s: any) => ({ ...s, url: sanitizeUrl(s.url, '#') }))
        : DEFAULT_SITE_SETTINGS.socialLinks,
    whatsappWidget:
      row.whatsapp_widget && typeof row.whatsapp_widget === 'object' && 'phone' in row.whatsapp_widget
        ? {
            enabled: row.whatsapp_widget.enabled !== false,
            phone: String(row.whatsapp_widget.phone || DEFAULT_SITE_SETTINGS.whatsappWidget.phone),
            message: String(row.whatsapp_widget.message || DEFAULT_SITE_SETTINGS.whatsappWidget.message),
            label: String(row.whatsapp_widget.label || DEFAULT_SITE_SETTINGS.whatsappWidget.label),
          }
        : DEFAULT_SITE_SETTINGS.whatsappWidget,
    formsConfig:
      row.forms_config && typeof row.forms_config === 'object' && 'whatsappNumber' in row.forms_config
        ? {
            ...DEFAULT_FORMS_CONFIG,
            ...row.forms_config,
            packages:
              Array.isArray(row.forms_config.packages) && row.forms_config.packages.length > 0
                ? row.forms_config.packages
                : DEFAULT_FORMS_CONFIG.packages,
          }
        : DEFAULT_FORMS_CONFIG,
    howItWorksBadge: row.how_it_works_badge || DEFAULT_SITE_SETTINGS.howItWorksBadge,
    howItWorksTitle: row.how_it_works_title || DEFAULT_SITE_SETTINGS.howItWorksTitle,
    howItWorksSubtitle: row.how_it_works_subtitle || DEFAULT_SITE_SETTINGS.howItWorksSubtitle,
    howItWorksSteps:
      Array.isArray(row.how_it_works_steps) && row.how_it_works_steps.length > 0
        ? row.how_it_works_steps.map((st: any) => ({ ...st, active: st.active !== false }))
        : DEFAULT_SITE_SETTINGS.howItWorksSteps,
    howItWorksBannerTitle: row.how_it_works_banner_title || DEFAULT_SITE_SETTINGS.howItWorksBannerTitle,
    howItWorksBannerDesc: row.how_it_works_banner_desc || DEFAULT_SITE_SETTINGS.howItWorksBannerDesc,
    dualCta: row.dual_cta && row.dual_cta.buyerTitle ? row.dual_cta : DEFAULT_SITE_SETTINGS.dualCta,
    platformMetrics:
      Array.isArray(row.platform_metrics) && row.platform_metrics.length > 0
        ? row.platform_metrics.map((m: any) => ({ ...m, active: m.active !== false }))
        : DEFAULT_SITE_SETTINGS.platformMetrics,
    privacyPolicy: row.privacy_policy || DEFAULT_SITE_SETTINGS.privacyPolicy,
    termsOfService: row.terms_of_service || DEFAULT_SITE_SETTINGS.termsOfService,
  };
}

function mapSettingsToDb(s: SiteSettings) {
  return {
    id: 1,
    brand_name: s.brandName,
    logo_url: sanitizeUrl(s.logoUrl, DEFAULT_SITE_SETTINGS.logoUrl),
    primary_color: s.primaryColor,
    accent_color: s.accentColor,
    contact_phone: s.contactPhone,
    whatsapp_number: s.whatsappNumber,
    contact_email: s.contactEmail,
    office_address: s.officeAddress,
    office_hours: s.officeHours,
    footer_bio: s.footerBio,
    footer_disclaimer: s.footerDisclaimer,
    hero_badge: s.heroBadge,
    hero_sub_badge: s.heroSubBadge,
    hero_title_line1: s.heroTitleLine1,
    hero_title_highlight: s.heroTitleHighlight,
    hero_title_line2: s.heroTitleLine2,
    hero_subtitle: s.heroSubtitle,
    hero_image_url: sanitizeUrl(s.heroImageUrl, DEFAULT_SITE_SETTINGS.heroImageUrl),
    hero_use_slider: s.heroUseSlider,
    hero_slides: s.heroSlides.map((sl) => ({
      ...sl,
      imageUrl: sanitizeUrl(sl.imageUrl, DEFAULT_SITE_SETTINGS.heroImageUrl),
    })),
    hero_trust_points: s.heroTrustPoints,
    section_visibility: s.sectionVisibility,
    contact_phones: s.contactPhones,
    contact_emails: s.contactEmails,
    contact_links: s.contactLinks.map((l) => ({ ...l, url: sanitizeUrl(l.url, '') })),
    social_links: s.socialLinks.map((soc) => ({ ...soc, url: sanitizeUrl(soc.url, '') })),
    whatsapp_widget: s.whatsappWidget,
    forms_config: s.formsConfig,
    how_it_works_badge: s.howItWorksBadge,
    how_it_works_title: s.howItWorksTitle,
    how_it_works_subtitle: s.howItWorksSubtitle,
    how_it_works_steps: s.howItWorksSteps,
    how_it_works_banner_title: s.howItWorksBannerTitle,
    how_it_works_banner_desc: s.howItWorksBannerDesc,
    dual_cta: s.dualCta,
    platform_metrics: s.platformMetrics,
    privacy_policy: s.privacyPolicy,
    terms_of_service: s.termsOfService,
  };
}

// ---------- Initial Public Data Fetch ----------

export async function fetchInitialAppData(): Promise<AppDataBundle> {
  const fallback: AppDataBundle = {
    connected: false,
    schemaMissing: false,
    permissionsMissing: false,
    settings: DEFAULT_SITE_SETTINGS,
    categories: DEFAULT_CATEGORIES,
    listings: INITIAL_LISTINGS,
    testimonials: DEFAULT_TESTIMONIALS,
    faqs: DEFAULT_FAQS,
    guides: DEFAULT_GUIDES,
    plans: DEFAULT_PLANS,
    valuationMultipliers: DEFAULT_VALUATION_MULTIPLIERS,
  };

  if (!supabase) {
    return { ...fallback, errorMessage: 'Variables de entorno de Supabase no configuradas.' };
  }

  try {
    const [
      settingsRes,
      categoriesRes,
      listingsRes,
      testimonialsRes,
      faqsRes,
      guidesRes,
      plansRes,
      multipliersRes,
    ] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('traspasos').select('*').order('created_at', { ascending: false }),
      supabase.from('testimonials').select('*').order('sort_order', { ascending: true }),
      supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
      supabase.from('guides').select('*').order('sort_order', { ascending: true }),
      supabase.from('plans').select('*').order('sort_order', { ascending: true }),
      supabase.from('valuation_multipliers').select('*'),
    ]);

    const firstErr = settingsRes.error || listingsRes.error || categoriesRes.error;

    if (firstErr) {
      const msg = firstErr.message || '';
      const isMissingTable =
        firstErr.code === '42P01' ||
        firstErr.code === 'PGRST205' ||
        msg.toLowerCase().includes('does not exist') ||
        msg.toLowerCase().includes('could not find the table');
      const isPermissionDenied =
        firstErr.code === '42501' ||
        msg.toLowerCase().includes('permission denied');

      return {
        ...fallback,
        connected: !isMissingTable && !isPermissionDenied,
        schemaMissing: isMissingTable,
        permissionsMissing: isPermissionDenied,
        errorMessage: msg,
      };
    }

    return {
      connected: true,
      schemaMissing: false,
      permissionsMissing: false,
      settings: settingsRes.data ? mapSettingsFromDb(settingsRes.data) : DEFAULT_SITE_SETTINGS,
      categories:
        categoriesRes.data && categoriesRes.data.length > 0
          ? categoriesRes.data.map((c: any) => ({
              id: c.id,
              label: c.label,
              icon: c.icon || 'Store',
              sortOrder: Number(c.sort_order) || 0,
              active: Boolean(c.active),
            }))
          : DEFAULT_CATEGORIES,
      listings:
        listingsRes.data && listingsRes.data.length > 0
          ? listingsRes.data.map(mapListingFromDb)
          : INITIAL_LISTINGS,
      testimonials:
        testimonialsRes.data && testimonialsRes.data.length > 0
          ? testimonialsRes.data.map((t: any) => ({
              id: t.id,
              name: t.name,
              role: t.role,
              city: t.city,
              quote: t.quote,
              outcome: t.outcome || '',
              active: Boolean(t.active),
              sortOrder: Number(t.sort_order) || 0,
            }))
          : DEFAULT_TESTIMONIALS,
      faqs:
        faqsRes.data && faqsRes.data.length > 0
          ? faqsRes.data.map((f: any) => ({
              id: f.id,
              question: f.question,
              answer: f.answer,
              sortOrder: Number(f.sort_order) || 0,
              active: Boolean(f.active),
            }))
          : DEFAULT_FAQS,
      guides:
        guidesRes.data && guidesRes.data.length > 0
          ? guidesRes.data.map((g: any) => ({
              id: g.id,
              title: g.title,
              category: g.category,
              readTime: g.read_time || '5 min lectura',
              summary: g.summary,
              content: g.content || '',
              active: Boolean(g.active),
              sortOrder: Number(g.sort_order) || 0,
            }))
          : DEFAULT_GUIDES,
      plans:
        plansRes.data && plansRes.data.length > 0
          ? plansRes.data.map((p: any) => ({
              id: p.id,
              name: p.name,
              priceMxn: Number(p.price_mxn) || 0,
              priceLabel: p.price_label || 'Gratis',
              badge: p.badge || '',
              features: Array.isArray(p.features) ? p.features : [],
              isHighlighted: Boolean(p.is_highlighted),
              sortOrder: Number(p.sort_order) || 0,
              active: Boolean(p.active),
            }))
          : DEFAULT_PLANS,
      valuationMultipliers:
        multipliersRes.data && multipliersRes.data.length > 0
          ? multipliersRes.data.map((m: any) => ({
              categoryId: m.category_id,
              label: m.label,
              baseMultiplierMonths: Number(m.base_multiplier_months) || 16,
              liquorLicenseBonus: Number(m.liquor_license_bonus) || 0,
            }))
          : DEFAULT_VALUATION_MULTIPLIERS,
    };
  } catch (err: any) {
    return {
      ...fallback,
      errorMessage: err?.message || 'Error al conectar con Supabase',
    };
  }
}

// ---------- Profile & Users ----------

function mapProfileFromDb(data: any): UserProfile {
  return {
    id: data.id,
    email: data.email,
    username: data.username || '',
    fullName: data.full_name || '',
    phone: data.phone || '',
    avatarUrl: sanitizeUrl(data.avatar_url, ''),
    bio: data.bio || '',
    role: data.role as UserRole,
    createdAt: data.created_at,
  };
}

export interface SupabaseAuthUserLike {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, any>;
}

export function buildProfileFromAuthUser(authUser: SupabaseAuthUserLike): UserProfile {
  const meta = authUser.user_metadata || {};
  const rawRole = typeof meta.role === 'string' ? meta.role.toLowerCase() : '';
  const allowedRoles: UserRole[] = ['admin', 'broker', 'vendedor', 'comprador'];
  const role: UserRole = allowedRoles.includes(rawRole as UserRole)
    ? (rawRole as UserRole)
    : 'comprador';

  const email = authUser.email || '';
  const username =
    typeof meta.username === 'string' && meta.username.trim()
      ? meta.username.trim()
      : email.split('@')[0] || 'usuario';

  return {
    id: authUser.id,
    email,
    username,
    fullName:
      typeof meta.full_name === 'string' && meta.full_name.trim()
        ? meta.full_name.trim()
        : username,
    phone: typeof meta.phone === 'string' ? meta.phone : '',
    avatarUrl: sanitizeUrl(typeof meta.avatar_url === 'string' ? meta.avatar_url : '', ''),
    bio: typeof meta.bio === 'string' ? meta.bio : '',
    role,
    createdAt: authUser.created_at || new Date().toISOString(),
  };
}

export async function fetchUserProfile(
  userId: string,
  authUserFallback?: SupabaseAuthUserLike
): Promise<{ profile: UserProfile | null; permissionDenied: boolean }> {
  if (!supabase) {
    return {
      profile: authUserFallback ? buildProfileFromAuthUser(authUserFallback) : null,
      permissionDenied: false,
    };
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    const isPerm =
      error.code === '42501' || (error.message || '').toLowerCase().includes('permission denied');
    return {
      profile: authUserFallback ? buildProfileFromAuthUser(authUserFallback) : null,
      permissionDenied: isPerm,
    };
  }

  if (!data) {
    return {
      profile: authUserFallback ? buildProfileFromAuthUser(authUserFallback) : null,
      permissionDenied: false,
    };
  }

  return { profile: mapProfileFromDb(data), permissionDenied: false };
}

export async function updateOwnProfileDb(
  userId: string,
  updates: {
    fullName: string;
    username?: string;
    phone: string;
    bio?: string;
    avatarUrl?: string;
  }
): Promise<UserProfile> {
  if (!supabase) throw new Error('Supabase no configurado');
  const cleanUsername = updates.username
    ? updates.username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '')
    : null;

  const payload: Record<string, unknown> = {
    full_name: updates.fullName.trim(),
    phone: updates.phone.trim(),
    bio: (updates.bio || '').trim(),
    avatar_url: sanitizeUrl(updates.avatarUrl, ''),
  };
  if (cleanUsername) {
    payload.username = cleanUsername;
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return mapProfileFromDb(data);
}

export async function updateOwnPasswordDb(newPassword: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

export async function fetchAllProfiles(): Promise<UserProfile[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data.map(mapProfileFromDb);
}

export async function updateUserRoleDb(profileId: string, role: UserRole) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('profiles').update({ role }).eq('id', profileId);
  if (error) throw error;
}

// ---------- Traspasos CRUD ----------

export async function upsertListingDb(listing: TraspasoListing) {
  if (!supabase) throw new Error('Supabase no configurado');
  const payload = mapListingToDb(listing);
  const { data, error } = await supabase
    .from('traspasos')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return mapListingFromDb(data);
}

export async function deleteListingDb(id: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('traspasos').delete().eq('id', id);
  if (error) throw error;
}

export async function patchListingFieldsDb(id: string, fields: Record<string, unknown>) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('traspasos').update(fields).eq('id', id);
  if (error) throw error;
}

// ---------- Site Settings CMS ----------

export async function saveSiteSettingsDb(settings: SiteSettings) {
  if (!supabase) throw new Error('Supabase no configurado');
  const payload = mapSettingsToDb(settings);
  const { error } = await supabase
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' });
  if (error) {
    // Graceful fallback if forms_config column has not been added via SQL yet
    if ((error.message || '').toLowerCase().includes('forms_config')) {
      const { forms_config: _ignored, ...legacyPayload } = payload;
      const retry = await supabase
        .from('site_settings')
        .upsert(legacyPayload, { onConflict: 'id' });
      if (retry.error) throw retry.error;
      return;
    }
    throw error;
  }
}

// ---------- Categories CRUD ----------

export async function upsertCategoryDb(cat: CategoryItem) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('categories').upsert(
    {
      id: cat.id,
      label: cat.label,
      icon: cat.icon,
      sort_order: cat.sortOrder,
      active: cat.active,
    },
    { onConflict: 'id' }
  );
  if (error) throw error;
}

export async function deleteCategoryDb(id: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Testimonials CRUD ----------

export async function upsertTestimonialDb(item: Omit<TestimonialItem, 'id'> & { id?: string }) {
  if (!supabase) throw new Error('Supabase no configurado');
  const payload: any = {
    name: item.name,
    role: item.role,
    city: item.city,
    quote: item.quote,
    outcome: item.outcome,
    active: item.active,
    sort_order: item.sortOrder,
  };
  if (item.id && /^[0-9a-f-]{36}$/i.test(item.id)) {
    payload.id = item.id;
  }
  const { data, error } = await supabase.from('testimonials').upsert(payload).select().single();
  if (error) throw error;
  return {
    id: data.id,
    name: data.name,
    role: data.role,
    city: data.city,
    quote: data.quote,
    outcome: data.outcome || '',
    active: Boolean(data.active),
    sortOrder: Number(data.sort_order) || 0,
  } as TestimonialItem;
}

export async function deleteTestimonialDb(id: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) throw error;
}

// ---------- FAQs CRUD ----------

export async function upsertFaqDb(item: Omit<FaqItem, 'id'> & { id?: string }) {
  if (!supabase) throw new Error('Supabase no configurado');
  const payload: any = {
    question: item.question,
    answer: item.answer,
    active: item.active,
    sort_order: item.sortOrder,
  };
  if (item.id && /^[0-9a-f-]{36}$/i.test(item.id)) {
    payload.id = item.id;
  }
  const { data, error } = await supabase.from('faqs').upsert(payload).select().single();
  if (error) throw error;
  return {
    id: data.id,
    question: data.question,
    answer: data.answer,
    active: Boolean(data.active),
    sortOrder: Number(data.sort_order) || 0,
  } as FaqItem;
}

export async function deleteFaqDb(id: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('faqs').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Guides CRUD ----------

export async function upsertGuideDb(item: Omit<GuideItem, 'id'> & { id?: string }) {
  if (!supabase) throw new Error('Supabase no configurado');
  const payload: any = {
    title: item.title,
    category: item.category,
    read_time: item.readTime,
    summary: item.summary,
    content: item.content,
    active: item.active,
    sort_order: item.sortOrder,
  };
  if (item.id && /^[0-9a-f-]{36}$/i.test(item.id)) {
    payload.id = item.id;
  }
  const { data, error } = await supabase.from('guides').upsert(payload).select().single();
  if (error) throw error;
  return {
    id: data.id,
    title: data.title,
    category: data.category,
    readTime: data.read_time,
    summary: data.summary,
    content: data.content || '',
    active: Boolean(data.active),
    sortOrder: Number(data.sort_order) || 0,
  } as GuideItem;
}

export async function deleteGuideDb(id: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('guides').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Plans & Valuation Multipliers ----------

export async function upsertPlanDb(plan: PublishPlan) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('plans').upsert(
    {
      id: plan.id,
      name: plan.name,
      price_mxn: plan.priceMxn,
      price_label: plan.priceLabel,
      badge: plan.badge,
      features: plan.features,
      is_highlighted: plan.isHighlighted,
      sort_order: plan.sortOrder,
      active: plan.active,
    },
    { onConflict: 'id' }
  );
  if (error) throw error;
}

export async function upsertValuationMultiplierDb(item: ValuationMultiplier) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('valuation_multipliers').upsert(
    {
      category_id: item.categoryId,
      label: item.label,
      base_multiplier_months: item.baseMultiplierMonths,
      liquor_license_bonus: item.liquorLicenseBonus,
    },
    { onConflict: 'category_id' }
  );
  if (error) throw error;
}

// ---------- Leads (CRM) ----------

export async function createLeadDb(lead: {
  listingId: string;
  listingTitle: string;
  buyerUserId?: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  message: string;
}) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('leads').insert({
    listing_id: lead.listingId,
    listing_title: lead.listingTitle,
    buyer_user_id: lead.buyerUserId ?? null,
    buyer_name: lead.buyerName.trim(),
    buyer_email: lead.buyerEmail.trim(),
    buyer_phone: lead.buyerPhone.trim(),
    message: lead.message.trim(),
    status: 'nuevo',
  });
  if (error) throw error;
}

export async function fetchLeadsDb(): Promise<BuyerLeadMessage[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map((row: any) => ({
    id: row.id,
    listingId: row.listing_id,
    listingTitle: row.listing_title,
    buyerUserId: row.buyer_user_id ?? null,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    buyerPhone: row.buyer_phone,
    message: row.message,
    status: row.status as LeadStatus,
    internalNotes: row.internal_notes || '',
    createdAt: row.created_at ? String(row.created_at).split('T')[0] : '',
  }));
}

export async function updateLeadDb(id: string, updates: { status?: LeadStatus; internalNotes?: string }) {
  if (!supabase) throw new Error('Supabase no configurado');
  const payload: Record<string, unknown> = {};
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.internalNotes !== undefined) payload.internal_notes = updates.internalNotes;
  const { error } = await supabase.from('leads').update(payload).eq('id', id);
  if (error) throw error;
}

export async function deleteLeadDb(id: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Favorites ----------

export async function fetchUserFavoritesDb(userId: string): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('favorites')
    .select('listing_id')
    .eq('user_id', userId);
  if (error || !data) return [];
  return data.map((r: any) => r.listing_id);
}

export async function toggleFavoriteDb(userId: string, listingId: string, currentlyFav: boolean) {
  if (!supabase) return;
  if (currentlyFav) {
    await supabase.from('favorites').delete().eq('user_id', userId).eq('listing_id', listingId);
  } else {
    await supabase.from('favorites').upsert({ user_id: userId, listing_id: listingId });
  }
}

// ---------- Form Submissions (Clasificados / Buscador / Traspaso) ----------

function mapFormSubmissionFromDb(row: any): FormSubmissionItem {
  return {
    id: row.id,
    formType: row.form_type as FormSubmissionType,
    contactName: row.contact_name || '',
    whatsapp: row.whatsapp || '',
    titleOrBusiness: row.title_or_business || '',
    zoneOrLocation: row.zone_or_location || '',
    packageSelected: row.package_selected || '',
    summaryText: row.summary_text || '',
    payload: row.payload && typeof row.payload === 'object' ? row.payload : {},
    status: (row.status || 'nuevo') as FormSubmissionStatus,
    internalNotes: row.internal_notes || '',
    createdAt: row.created_at ? String(row.created_at).split('T')[0] : '',
  };
}

export async function createFormSubmissionDb(input: {
  formType: FormSubmissionType;
  contactName: string;
  whatsapp: string;
  titleOrBusiness: string;
  zoneOrLocation: string;
  packageSelected: string;
  summaryText: string;
  payload: Record<string, unknown>;
}): Promise<FormSubmissionItem | null> {
  if (!supabase) return null;
  const { error } = await supabase.from('form_submissions').insert({
    form_type: input.formType,
    contact_name: input.contactName.trim(),
    whatsapp: input.whatsapp.trim(),
    title_or_business: input.titleOrBusiness.trim(),
    zone_or_location: input.zoneOrLocation.trim(),
    package_selected: input.packageSelected.trim(),
    summary_text: input.summaryText,
    payload: input.payload,
    status: 'nuevo',
  });
  if (error) throw error;
  return {
    id: `sub-${Date.now()}`,
    ...input,
    status: 'nuevo',
    internalNotes: '',
    createdAt: new Date().toISOString().split('T')[0],
  };
}

export async function fetchFormSubmissionsDb(): Promise<FormSubmissionItem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('form_submissions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapFormSubmissionFromDb);
}

export async function updateFormSubmissionDb(
  id: string,
  updates: { status?: FormSubmissionStatus; internalNotes?: string }
) {
  if (!supabase) throw new Error('Supabase no configurado');
  const payload: Record<string, unknown> = {};
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.internalNotes !== undefined) payload.internal_notes = updates.internalNotes;
  const { error } = await supabase.from('form_submissions').update(payload).eq('id', id);
  if (error) throw error;
}

export async function deleteFormSubmissionDb(id: string) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { error } = await supabase.from('form_submissions').delete().eq('id', id);
  if (error) throw error;
}

