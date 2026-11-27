// ==============================================================================
// RRB SALON — CMS & FREELANCER TYPES
// ==============================================================================

// ─── CMS Types ─────────────────────────────────────────────────────────────

export type CMSStatus = 'draft' | 'published' | 'archived';

export interface CMSSite {
  id: string;
  siteName: string;
  salonName?: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  accentColor: string;
  phone: string;
  email: string;
  address: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  twitterUrl: string;
  workingHours: string;
  openingHours?: string;
  mapEmbedUrl: string;
  metaTitle: string;
  metaDescription: string;
  announcementBarText: string;
  announcementBarEnabled: boolean;
  taxRate?: number;
  bookingDepositPercent?: number;
  enableOnlinePayments?: boolean;
  updatedAt: string;
}

export interface CMSHero {
  id: string;
  headline: string;
  subheadline: string;
  ctaPrimaryText: string;
  ctaPrimaryLink: string;
  ctaSecondaryText: string;
  ctaSecondaryLink: string;
  backgroundType: 'image' | 'video' | 'animation';
  backgroundUrl: string;
  status: CMSStatus;
  sortOrder: number;
  updatedAt: string;
}

export interface CMSService {
  id: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  description: string;
  shortDescription: string;
  price: number;
  discountedPrice?: number;
  durationMinutes: number;
  imageUrl: string;
  tags: string[];
  status: CMSStatus;
  sortOrder: number;
  isPopular?: boolean;
  isTrending?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSGalleryItem {
  id: string;
  type: 'before_after' | 'gallery' | 'portfolio';
  title: string;
  description: string;
  imageUrl: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  category: string;
  tags: string[];
  status: CMSStatus;
  sortOrder: number;
  faceShape?: string;
  maintenance?: string;
  stylingTip?: string;
  price?: number;
  serviceTitle?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CMSTestimonial {
  id: string;
  customerName: string;
  customerAvatar: string;
  rating: number;
  review: string;
  serviceReceived: string;
  status: CMSStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CMSBlog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  authorName: string;
  authorAvatar: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  status: CMSStatus;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CMSFAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  status: CMSStatus;
  sortOrder: number;
  updatedAt?: string;
}

export interface CMSStaffProfile {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl: string;
  specializations: string[];
  experience: string;
  rating: number;
  status: CMSStatus;
  sortOrder: number;
  updatedAt?: string;
}

export interface CMSPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  services: string[];
  durationMinutes: number;
  imageUrl: string;
  badge: string;
  status: CMSStatus;
  sortOrder: number;
  updatedAt?: string;
}

export interface CMSOffer {
  id: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  couponCode: string;
  validUntil: string;
  imageUrl: string;
  status: CMSStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CMSMediaItem {
  id: string;
  filename: string;
  url: string;
  type: 'image' | 'video' | 'document';
  size: number;
  alt: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface CMSRevision {
  id: string;
  entityType: string;
  entityId: string;
  data: any;
  changedBy: string;
  createdAt: string;
}

// ─── Freelancer Types ───────────────────────────────────────────────────────

export type FreelancerCategory =
  | 'HAIRSTYLIST'
  | 'BARBER'
  | 'MAKEUP_ARTIST'
  | 'BRIDAL_MAKEUP_ARTIST'
  | 'BEAUTICIAN'
  | 'NAIL_ARTIST'
  | 'HAIR_COLOR_SPECIALIST'
  | 'SKINCARE_PROFESSIONAL'
  | 'GROOMING_SPECIALIST';

export type FreelancerStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'INFO_REQUIRED'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVE'
  | 'SUSPENDED';

export interface FreelancerApplication {
  id: string;
  applicationNumber: string;
  userId: string;        // Links to existing User
  fullName: string;
  email: string;
  phone: string;
  profilePhoto: string;
  city: string;
  serviceLocations: string[];
  category: FreelancerCategory;
  skills: string[];
  experience: string;
  bio: string;
  portfolioImages: string[];
  certificates: string[];
  preferredHours: string;
  expectedPricing: string;
  homeService: boolean;
  salonService: boolean;
  termsAccepted: boolean;
  status: FreelancerStatus;
  adminNotes: string;
  rejectionReason?: string;
  commissionRate: number; // percentage, e.g. 20
  createdAt: string;
  updatedAt: string;
}

export interface FreelancerProfile {
  id: string;
  applicationId: string;
  userId: string;
  name: string;
  bio: string;
  profilePhoto: string;
  category: FreelancerCategory;
  skills: string[];
  experience: string;
  rating: number;
  totalReviews: number;
  portfolioImages: string[];
  city: string;
  serviceLocations: string[];
  homeService: boolean;
  salonService: boolean;
  priceRange: string;
  isActive: boolean;
  commissionRate: number;
  totalEarnings: number;
  pendingPayout: number;
  createdAt: string;
  updatedAt?: string;
}

export interface FreelancerAvailability {
  id: string;
  freelancerId: string;
  date: string;
  blockedSlots: string[];
  isFullyBlocked: boolean;
  note?: string;
  updatedAt?: string;
}

export interface FreelancerPayout {
  id: string;
  payoutNumber: string;
  freelancerId: string;
  amount: number;
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED';
  requestedAt: string;
  processedAt?: string;
  bankDetails: string;
  note?: string;
}

// ─── Unified Dashboard Role ─────────────────────────────────────────────────

export type DashboardRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'MANAGER'
  | 'RECEPTIONIST'
  | 'STAFF'
  | 'FREELANCER'
  | 'CUSTOMER'
  | 'CONTENT_EDITOR'
  | 'FINANCE_MANAGER'
  | 'SUPPORT_EXECUTIVE';

export interface DashboardPermissions {
  canAccessCMS: boolean;
  canManageFreelancers: boolean;
  canManageSalons: boolean;
  canManageUsers: boolean;
  canManageFinance: boolean;
  canManageComplaints: boolean;
  canManageServices: boolean;
  canViewReports: boolean;
  canBookAppointments: boolean;
  canManageInventory: boolean;
}

export const ROLE_PERMISSIONS: Record<string, DashboardPermissions> = {
  SUPER_ADMIN: {
    canAccessCMS: true, canManageFreelancers: true, canManageSalons: true,
    canManageUsers: true, canManageFinance: true, canManageComplaints: true,
    canManageServices: true, canViewReports: true, canBookAppointments: true,
    canManageInventory: true,
  },
  SHOP_ADMIN: {
    canAccessCMS: false, canManageFreelancers: false, canManageSalons: true,
    canManageUsers: false, canManageFinance: false, canManageComplaints: true,
    canManageServices: true, canViewReports: true, canBookAppointments: true,
    canManageInventory: true,
  },
  CUSTOMER: {
    canAccessCMS: false, canManageFreelancers: false, canManageSalons: false,
    canManageUsers: false, canManageFinance: false, canManageComplaints: false,
    canManageServices: false, canViewReports: false, canBookAppointments: true,
    canManageInventory: false,
  },
  FREELANCER: {
    canAccessCMS: false, canManageFreelancers: false, canManageSalons: false,
    canManageUsers: false, canManageFinance: false, canManageComplaints: false,
    canManageServices: true, canViewReports: false, canBookAppointments: false,
    canManageInventory: false,
  },
};
