export type ServiceSlug =
  | 'filmmaking'
  | 'photography'
  | 'video-editing'
  | 'content-production'
  | 'gaming-design'
  | 'web-design'
  | 'virtual-tour-360';

export type PortfolioCategorySlug =
  | 'all'
  | 'video-reels'
  | 'commercial-photo'
  | 'industrial-photo'
  | 'editing-grading'
  | 'gaming-design'
  | 'web-design'
  | 'virtual-tour-360';

export type OrderStatus =
  | 'New'
  | 'Reviewing'
  | 'Quoted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type HotspotType = 'scene' | 'info' | 'image' | 'link' | 'product';

export interface ServiceItem {
  id: string;
  slug: ServiceSlug | string;
  title: string;
  englishTitle: string;
  shortDesc: string;
  fullDesc: string;
  iconName: string;
  coverImage: string;
  features: string[];
  deliverables: string[];
  processSteps: { title: string; desc: string }[];
  faq: { q: string; a: string }[];
  applications?: string[];
  types?: { title: string; desc: string }[];
  seoTitle: string;
  seoDescription: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface PortfolioMediaItem {
  id: string;
  mediaType: 'image' | 'video' | 'embed';
  url: string;
  caption: string;
  altText: string;
  sortOrder: number;
}

export interface PortfolioItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: Exclude<PortfolioCategorySlug, 'all'>;
  categoryLabel: string;
  clientName: string;
  projectYear: string;
  summary: string;
  challenge: string;
  solution: string;
  servicesUsed: string[];
  coverImage: string;
  videoEmbedUrl?: string;
  externalUrl?: string;
  virtualTourSlug?: string;
  media: PortfolioMediaItem[];
  isFeatured: boolean;
  isDemo: boolean;
  status: 'published' | 'draft';
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
}

export interface VirtualTourHotspot {
  id: string;
  hotspotType: HotspotType;
  pitch: number;
  yaw: number;
  label: string;
  description: string;
  targetSceneKey?: string;
  imageUrl?: string;
  linkUrl?: string;
  productMeta?: {
    title?: string;
    detail?: string;
  };
  sortOrder: number;
}

export interface VirtualTourScene {
  id: string;
  sceneKey: string;
  title: string;
  description: string;
  panoramaUrl: string;
  initialYaw: number;
  initialPitch: number;
  initialHfov: number;
  hotspots: VirtualTourHotspot[];
  sortOrder: number;
}

export interface VirtualTourItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  location: string;
  category: string;
  areaSqm: string;
  coverImage: string;
  defaultSceneKey: string;
  scenes: VirtualTourScene[];
  isDemo: boolean;
  isFeatured: boolean;
  status: 'published' | 'draft';
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
}

export type EquipmentCategorySlug =
  | 'all'
  | 'cameras'
  | 'lenses'
  | 'lighting'
  | 'audio'
  | 'accessories'
  | 'editing-systems'
  | 'tour-360';

export interface EquipmentItem {
  id: string;
  slug: string;
  name: string;
  model: string;
  categorySlug: Exclude<EquipmentCategorySlug, 'all'>;
  categoryLabel: string;
  imageUrl: string;
  specs: string[];
  usageSummary: string;
  description: string;
  isVerified: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export type ArticleCategorySlug =
  | 'all'
  | 'photography-training'
  | 'cinematography'
  | 'editing'
  | 'content-production'
  | 'virtual-tour'
  | 'graphic-design'
  | 'web-design';

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  categorySlug: Exclude<ArticleCategorySlug, 'all'>;
  categoryLabel: string;
  authorName: string;
  coverImage: string;
  readingTimeMin: number;
  seoTitle: string;
  seoDescription: string;
  isDemo: boolean;
  status: 'published' | 'draft';
  publishedAt: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  company: string;
  quote: string;
  rating: number;
  isDemo: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface OrderReferenceFile {
  name: string;
  size: number;
  type: string;
  url: string;
  storagePath?: string;
}

export interface OrderNote {
  id: string;
  orderId: string;
  note: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  brandName: string;
  serviceSlug: string;
  serviceTitle: string;
  projectType: string;
  location: string;
  areaSqm: string;
  sceneCount: string;
  budgetRange: string;
  targetTimeline: string;
  description: string;
  referenceFiles: OrderReferenceFile[];
  status: OrderStatus;
  source: 'order_form' | 'virtual_tour_form' | 'service_form' | 'contact_form';
  createdAt: string;
  updatedAt: string;
  notes?: OrderNote[];
}

export interface MediaLibraryItem {
  id: string;
  fileName: string;
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  folder: string;
  createdAt: string;
}

export interface SiteSettings {
  brandNameFa: string;
  brandNameEn: string;
  phone: string;
  whatsappNumber: string;
  instagramHandle: string;
  instagramUrl: string;
  telegramUrl: string;
  telegramChannelUrl: string;
  aparatUrl: string;
  address: string;
  footerCopyright: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  logoUrl: string;
}
