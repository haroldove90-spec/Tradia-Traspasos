export type BusinessCategory = string;

export type ListingStatus = 'activo' | 'en_revision' | 'pausado' | 'vendido';

export interface LeaseTerms {
  yearsRemaining: number;
  isRenewable: boolean;
  guarantorRequired: string;
  securityDepositMonths: number;
}

export interface BusinessLicenses {
  hasLiquorLicense: boolean;
  hasTradeMark: boolean;
  includesLegalEntity: boolean;
  sanitaryPermits: boolean;
}

export interface TraspasoListing {
  id: string;
  ownerId?: string | null;
  title: string;
  slug: string;
  description: string;
  category: BusinessCategory;
  categoryLabel: string;
  price: number;
  monthlyRent: number;
  monthlySales: number;
  estimatedProfit: number;
  profitMargin: number;
  areaSqMeters: number;
  employeesCount: number;
  businessAgeYears: number;
  roiMonths: number;
  location: {
    state: string;
    cityOrMunicipality: string;
    neighborhood: string;
    lat: number;
    lng: number;
    isConfidentialLocation?: boolean;
  };
  operationStatus: 'activa' | 'cerrado_equipado';
  status: ListingStatus;
  includedAssets: string[];
  leaseTerms: LeaseTerms;
  licenses: BusinessLicenses;
  reasonForTransfer: string;
  images: string[];
  verified: boolean;
  featured: boolean;
  opportunityBadge: boolean;
  publishedAt: string;
  viewsCount: number;
  leadsCount: number;
  contactPhone: string;
  sellerName: string;
  sellerType: 'propietario' | 'broker';
}

export type UserRole = 'comprador' | 'vendedor' | 'broker' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  username?: string;
  fullName: string;
  phone: string;
  avatarUrl?: string;
  bio?: string;
  role: UserRole;
  createdAt?: string;
}

export type LeadStatus = 'nuevo' | 'contactado' | 'en_negociacion' | 'cerrado' | 'descartado';

export interface BuyerLeadMessage {
  id: string;
  listingId: string;
  listingTitle: string;
  buyerUserId?: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  message: string;
  createdAt: string;
  status: LeadStatus;
  internalNotes?: string;
}

export interface CategoryItem {
  id: string;
  label: string;
  icon: string;
  sortOrder: number;
  active: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  outcome: string;
  active: boolean;
  sortOrder: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  active: boolean;
}

export interface GuideItem {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content: string;
  active: boolean;
  sortOrder: number;
}

export interface PublishPlan {
  id: string;
  name: string;
  priceMxn: number;
  priceLabel: string;
  badge: string;
  features: string[];
  isHighlighted: boolean;
  sortOrder: number;
  active: boolean;
}

export interface ValuationMultiplier {
  categoryId: string;
  label: string;
  baseMultiplierMonths: number;
  liquorLicenseBonus: number;
}

export interface HowItWorksStep {
  num: string;
  title: string;
  desc: string;
  active?: boolean;
}

export interface PlatformMetric {
  value: string;
  label: string;
  desc: string;
  active?: boolean;
}

export interface DualCtaContent {
  buyerBadge: string;
  buyerTitle: string;
  buyerDesc: string;
  buyerBullets: string[];
  buyerButton: string;
  sellerBadge: string;
  sellerTitle: string;
  sellerDesc: string;
  sellerBullets: string[];
  sellerButton: string;
}

export interface HeroSlide {
  id: string;
  imageUrl: string;
  badge: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonAction: 'catalog' | 'publish' | 'valuation' | 'how_it_works' | 'contact';
  active: boolean;
}

export interface SectionVisibility {
  showHero: boolean;
  showQuickCategories: boolean;
  showFeaturedListings: boolean;
  showRecentListings: boolean;
  showDualCta: boolean;
  showBuyerCard: boolean;
  showSellerCard: boolean;
  showHowItWorks: boolean;
  showHowItWorksBanner: boolean;
  showMetrics: boolean;
  showTestimonials: boolean;
  showContactSection: boolean;
}

export interface ContactPhoneItem {
  id: string;
  label: string;
  number: string;
  active: boolean;
}

export interface ContactEmailItem {
  id: string;
  label: string;
  email: string;
  active: boolean;
}

export interface ContactLinkItem {
  id: string;
  label: string;
  url: string;
  active: boolean;
}

export type SocialPlatform = 'facebook' | 'instagram' | 'linkedin' | 'twitter' | 'tiktok' | 'youtube' | 'web';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  active: boolean;
}

export interface WhatsappWidgetConfig {
  enabled: boolean;
  phone: string;
  message: string;
  label: string;
}

export interface StorageMediaItem {
  name: string;
  path: string;
  url: string;
  folder: string;
  createdAt?: string;
}

export type FormSubmissionType = 'clasificado' | 'buscador' | 'traspaso';

export type FormSubmissionStatus = 'nuevo' | 'en_seguimiento' | 'cerrado' | 'descartado';

export interface TradiaPackageOption {
  id: string;
  name: string;
  priceMxn: number;
  description: string;
  active: boolean;
}

export interface FormsConfig {
  enabled: boolean;
  whatsappNumber: string;
  whatsappDisplay: string;
  headerTitle: string;
  headerSubtitle: string;
  allianceNote: string;
  enableClasificados: boolean;
  enableBuscador: boolean;
  enableTraspaso: boolean;
  buscadorServicePriceMxn: number;
  extraListingPriceMxn: number;
  packages: TradiaPackageOption[];
}

export interface FormSubmissionItem {
  id: string;
  formType: FormSubmissionType;
  contactName: string;
  whatsapp: string;
  titleOrBusiness: string;
  zoneOrLocation: string;
  packageSelected: string;
  summaryText: string;
  payload: Record<string, unknown>;
  status: FormSubmissionStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface SiteSettings {
  id: number;
  brandName: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  contactPhone: string;
  whatsappNumber: string;
  contactEmail: string;
  officeAddress: string;
  officeHours: string;
  footerBio: string;
  footerDisclaimer: string;
  heroBadge: string;
  heroSubBadge: string;
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroUseSlider: boolean;
  heroSlides: HeroSlide[];
  heroTrustPoints: string[];
  sectionVisibility: SectionVisibility;
  contactPhones: ContactPhoneItem[];
  contactEmails: ContactEmailItem[];
  contactLinks: ContactLinkItem[];
  socialLinks: SocialLinkItem[];
  whatsappWidget: WhatsappWidgetConfig;
  formsConfig: FormsConfig;
  howItWorksBadge: string;
  howItWorksTitle: string;
  howItWorksSubtitle: string;
  howItWorksSteps: HowItWorksStep[];
  howItWorksBannerTitle: string;
  howItWorksBannerDesc: string;
  dualCta: DualCtaContent;
  platformMetrics: PlatformMetric[];
  privacyPolicy: string;
  termsOfService: string;
}

export interface FilterState {
  keyword: string;
  category: string;
  state: string;
  municipality: string;
  minPrice: number | '';
  maxPrice: number | '';
  maxRent: number | '';
  minSales: number | '';
  operationStatus: 'all' | 'activa' | 'cerrado_equipado';
  hasLiquorLicense: boolean;
  hasTradeMark: boolean;
  includesLegalEntity: boolean;
  verifiedOnly: boolean;
  opportunityOnly: boolean;
  sortBy: 'relevance' | 'price_asc' | 'price_desc' | 'sales_desc' | 'recent';
}
