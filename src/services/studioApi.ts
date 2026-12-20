import {
  DEFAULT_ARTICLES,
  DEFAULT_EQUIPMENT,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VIRTUAL_TOURS,
} from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ArticleItem,
  EquipmentItem,
  MediaLibraryItem,
  OrderItem,
  OrderReferenceFile,
  OrderStatus,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
  VirtualTourHotspot,
  VirtualTourItem,
  VirtualTourScene,
} from '../types/studio';

const LOCAL_ORDERS_KEY = 'hns_local_orders_v1';
const LAST_SUBMIT_KEY = 'hns_last_order_submission_v1';
const memorySubmissionTimestamps = new Map<string, number>();

export function __resetSubmissionGuardForTests(): void {
  memorySubmissionTimestamps.clear();
}

export const ALLOWED_REFERENCE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];
export const MAX_REFERENCE_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_REFERENCE_FILES = 5;

export interface OrderSubmissionPayload {
  customerName: string;
  customerPhone: string;
  brandName?: string;
  serviceSlug: string;
  serviceTitle: string;
  projectType?: string;
  location?: string;
  areaSqm?: string;
  sceneCount?: string;
  budgetRange?: string;
  targetTimeline?: string;
  description?: string;
  files?: File[];
  source?: 'order_form' | 'virtual_tour_form' | 'service_form' | 'contact_form';
  honeypot?: string;
}

export interface OrderSubmissionResult {
  orderCode: string;
  mode: 'supabase' | 'local-preview';
}

export function normalizeIranianPhone(raw: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  const ascii = raw
    .trim()
    .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)))
    .replace(/[\s\-()]/g, '');
  if (ascii.startsWith('+989') && ascii.length === 13) {
    return '0' + ascii.slice(3);
  }
  if (ascii.startsWith('00989') && ascii.length === 14) {
    return '0' + ascii.slice(4);
  }
  return ascii;
}

export function validateIranianPhone(raw: string): boolean {
  const clean = normalizeIranianPhone(raw);
  return /^09\d{9}$/.test(clean);
}

export function validateReferenceFiles(files: File[]): string | null {
  if (files.length > MAX_REFERENCE_FILES) {
    return `حداکثر ${MAX_REFERENCE_FILES} فایل مرجع قابل بارگذاری است.`;
  }
  for (const file of files) {
    if (!ALLOWED_REFERENCE_MIME_TYPES.includes(file.type)) {
      return `فرمت فایل «${file.name}» مجاز نیست. فقط JPG، PNG، WebP و PDF پشتیبانی می‌شوند.`;
    }
    if (file.size > MAX_REFERENCE_FILE_BYTES) {
      return `حجم فایل «${file.name}» بیشتر از ۱۰ مگابایت است.`;
    }
  }
  return null;
}

function makeFingerprint(phone: string, serviceSlug: string): string {
  return `${phone}::${serviceSlug}`;
}

function checkLocalDuplicateSubmission(fingerprint: string): void {
  const tenMinutes = 10 * 60 * 1000;
  const memTs = memorySubmissionTimestamps.get(fingerprint);
  if (memTs && Date.now() - memTs < tenMinutes) {
    throw new Error(
      'درخواست مشابهی در دقایق اخیر ثبت شده است. برای جلوگیری از ثبت تکراری لطفاً چند دقیقه صبر کنید یا مستقیماً تماس بگیرید.',
    );
  }
  try {
    const raw = globalThis.localStorage?.getItem(LAST_SUBMIT_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { fingerprint: string; timestamp: number };
    if (parsed.fingerprint === fingerprint && Date.now() - parsed.timestamp < tenMinutes) {
      throw new Error(
        'درخواست مشابهی در دقایق اخیر ثبت شده است. برای جلوگیری از ثبت تکراری لطفاً چند دقیقه صبر کنید یا مستقیماً تماس بگیرید.',
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('درخواست مشابهی')) {
      throw err;
    }
  }
}

function recordLocalSubmission(fingerprint: string): void {
  memorySubmissionTimestamps.set(fingerprint, Date.now());
  try {
    globalThis.localStorage?.setItem(
      LAST_SUBMIT_KEY,
      JSON.stringify({ fingerprint, timestamp: Date.now() }),
    );
  } catch {
    // ignore storage quota errors
  }
}

// ============================================================================
// PUBLIC READS (Supabase when configured & seeded, otherwise verified fallback)
// ============================================================================

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!supabase) return DEFAULT_SITE_SETTINGS;
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('setting_key', 'default')
      .maybeSingle();
    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return {
      brandNameFa: data.brand_name_fa || DEFAULT_SITE_SETTINGS.brandNameFa,
      brandNameEn: data.brand_name_en || DEFAULT_SITE_SETTINGS.brandNameEn,
      phone: data.phone || DEFAULT_SITE_SETTINGS.phone,
      whatsappNumber: data.whatsapp_number || DEFAULT_SITE_SETTINGS.whatsappNumber,
      instagramHandle: data.instagram_handle || DEFAULT_SITE_SETTINGS.instagramHandle,
      instagramUrl: data.instagram_url || DEFAULT_SITE_SETTINGS.instagramUrl,
      telegramUrl: data.telegram_url || DEFAULT_SITE_SETTINGS.telegramUrl,
      telegramChannelUrl: data.telegram_channel_url || DEFAULT_SITE_SETTINGS.telegramChannelUrl,
      aparatUrl: data.aparat_url || DEFAULT_SITE_SETTINGS.aparatUrl,
      address: data.address || DEFAULT_SITE_SETTINGS.address,
      footerCopyright: data.footer_copyright || DEFAULT_SITE_SETTINGS.footerCopyright,
      seoDefaultTitle: data.seo_default_title || DEFAULT_SITE_SETTINGS.seoDefaultTitle,
      seoDefaultDescription:
        data.seo_default_description || DEFAULT_SITE_SETTINGS.seoDefaultDescription,
      logoUrl: data.logo_url || DEFAULT_SITE_SETTINGS.logoUrl,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function fetchServices(includeUnpublished = false): Promise<ServiceItem[]> {
  if (!supabase) return DEFAULT_SERVICES;
  try {
    let query = supabase.from('services').select('*').order('sort_order', { ascending: true });
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_SERVICES;
    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      englishTitle: row.english_title || '',
      shortDesc: row.short_desc,
      fullDesc: row.full_desc || '',
      iconName: row.icon_name || 'Film',
      coverImage: row.cover_image || 'assets/og-image.png',
      features: Array.isArray(row.features) ? row.features : [],
      deliverables: Array.isArray(row.deliverables) ? row.deliverables : [],
      processSteps: Array.isArray(row.process_steps) ? row.process_steps : [],
      faq: Array.isArray(row.faq) ? row.faq : [],
      seoTitle: row.seo_title || row.title,
      seoDescription: row.seo_description || row.short_desc,
      sortOrder: row.sort_order ?? 0,
      isPublished: Boolean(row.is_published),
    }));
  } catch {
    return DEFAULT_SERVICES;
  }
}

function mapCategoryLabel(slug: string): string {
  const map: Record<string, string> = {
    'video-reels': 'ویدئو و ریلز',
    'commercial-photo': 'عکاسی تبلیغاتی',
    'industrial-photo': 'عکاسی صنعتی',
    'editing-grading': 'تدوین و اصلاح رنگ',
    'gaming-design': 'طراحی گیمینگ',
    'web-design': 'طراحی وب‌سایت',
    'virtual-tour-360': 'تور مجازی ۳۶۰ درجه',
  };
  return map[slug] || 'پروژه استودیو';
}

export async function fetchPortfolio(includeDrafts = false): Promise<PortfolioItem[]> {
  if (!supabase) return DEFAULT_PORTFOLIO;
  try {
    let query = supabase
      .from('portfolio')
      .select('*, portfolio_media(*)')
      .order('sort_order', { ascending: true });
    if (!includeDrafts) query = query.eq('status', 'published');
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_PORTFOLIO;
    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle || '',
      categorySlug: row.category_slug,
      categoryLabel: mapCategoryLabel(row.category_slug),
      clientName: row.client_name || '',
      projectYear: row.project_year || '',
      summary: row.summary || '',
      challenge: row.challenge || '',
      solution: row.solution || '',
      servicesUsed: Array.isArray(row.services_used) ? row.services_used : [],
      coverImage: row.cover_image || 'assets/og-image.png',
      videoEmbedUrl: row.video_embed_url || undefined,
      externalUrl: row.external_url || undefined,
      virtualTourSlug: row.virtual_tour_slug || undefined,
      media: Array.isArray(row.portfolio_media)
        ? row.portfolio_media
            .map((m: Record<string, unknown>) => ({
              id: String(m.id),
              mediaType: (m.media_type as 'image' | 'video' | 'embed') || 'image',
              url: String(m.url),
              caption: String(m.caption || ''),
              altText: String(m.alt_text || row.title),
              sortOrder: Number(m.sort_order || 0),
            }))
            .sort((a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder)
        : [],
      isFeatured: Boolean(row.is_featured),
      isDemo: Boolean(row.is_demo),
      status: row.status === 'draft' ? 'draft' : 'published',
      sortOrder: row.sort_order ?? 0,
      seoTitle: row.seo_title || row.title,
      seoDescription: row.seo_description || row.summary || row.subtitle,
    }));
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

export async function fetchVirtualTours(includeDrafts = false): Promise<VirtualTourItem[]> {
  if (!supabase) return DEFAULT_VIRTUAL_TOURS;
  try {
    let query = supabase
      .from('virtual_tours')
      .select('*, virtual_tour_scenes(*, virtual_tour_hotspots(*))')
      .order('sort_order', { ascending: true });
    if (!includeDrafts) query = query.eq('status', 'published');
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_VIRTUAL_TOURS;
    return data.map((tour) => ({
      id: tour.id,
      slug: tour.slug,
      title: tour.title,
      subtitle: tour.subtitle || '',
      description: tour.description || '',
      location: tour.location || '',
      category: tour.category || '',
      areaSqm: tour.area_sqm || '',
      coverImage: tour.cover_image || 'assets/360/scene-1.jpg',
      defaultSceneKey: tour.default_scene_key || 'scene-1',
      isDemo: Boolean(tour.is_demo),
      isFeatured: Boolean(tour.is_featured),
      status: tour.status === 'draft' ? 'draft' : 'published',
      sortOrder: tour.sort_order ?? 0,
      seoTitle: tour.seo_title || tour.title,
      seoDescription: tour.seo_description || tour.description,
      scenes: Array.isArray(tour.virtual_tour_scenes)
        ? tour.virtual_tour_scenes
            .map((sc: Record<string, unknown>): VirtualTourScene => ({
              id: String(sc.id),
              sceneKey: String(sc.scene_key),
              title: String(sc.title),
              description: String(sc.description || ''),
              panoramaUrl: String(sc.panorama_url),
              initialYaw: Number(sc.initial_yaw ?? 0),
              initialPitch: Number(sc.initial_pitch ?? 0),
              initialHfov: Number(sc.initial_hfov ?? 115),
              sortOrder: Number(sc.sort_order ?? 0),
              hotspots: Array.isArray(sc.virtual_tour_hotspots)
                ? sc.virtual_tour_hotspots
                    .map((hs: Record<string, unknown>): VirtualTourHotspot => ({
                      id: String(hs.id),
                      hotspotType: (hs.hotspot_type as VirtualTourHotspot['hotspotType']) || 'scene',
                      pitch: Number(hs.pitch ?? 0),
                      yaw: Number(hs.yaw ?? 0),
                      label: String(hs.label || ''),
                      description: String(hs.description || ''),
                      targetSceneKey: hs.target_scene_key ? String(hs.target_scene_key) : undefined,
                      imageUrl: hs.image_url ? String(hs.image_url) : undefined,
                      linkUrl: hs.link_url ? String(hs.link_url) : undefined,
                      productMeta:
                        (hs.product_meta as VirtualTourHotspot['productMeta']) || undefined,
                      sortOrder: Number(hs.sort_order ?? 0),
                    }))
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                : [],
            }))
            .sort((a: VirtualTourScene, b: VirtualTourScene) => a.sortOrder - b.sortOrder)
        : [],
    }));
  } catch {
    return DEFAULT_VIRTUAL_TOURS;
  }
}

export async function fetchEquipment(includeUnpublished = false): Promise<EquipmentItem[]> {
  if (!supabase) return DEFAULT_EQUIPMENT;
  try {
    let query = supabase.from('equipment').select('*').order('sort_order', { ascending: true });
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_EQUIPMENT;
    const catMap: Record<string, string> = {
      cameras: 'دوربین‌ها',
      lenses: 'لنزها',
      lighting: 'نورپردازی',
      audio: 'صدابرداری',
      accessories: 'تجهیزات جانبی',
      'editing-systems': 'سیستم‌های تدوین',
      'tour-360': 'تجهیزات تصویربرداری ۳۶۰ درجه',
    };
    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      model: row.model || '',
      categorySlug: row.category_slug,
      categoryLabel: catMap[row.category_slug] || row.category_slug,
      imageUrl: row.image_url || 'assets/og-image.png',
      specs: Array.isArray(row.specs) ? row.specs : [],
      usageSummary: row.usage_summary || '',
      description: row.description || '',
      isVerified: Boolean(row.is_verified),
      isPublished: Boolean(row.is_published),
      sortOrder: row.sort_order ?? 0,
    }));
  } catch {
    return DEFAULT_EQUIPMENT;
  }
}

export async function fetchArticles(includeDrafts = false): Promise<ArticleItem[]> {
  if (!supabase) return DEFAULT_ARTICLES;
  try {
    let query = supabase.from('articles').select('*').order('published_at', { ascending: false });
    if (!includeDrafts) query = query.eq('status', 'published');
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_ARTICLES;
    const catMap: Record<string, string> = {
      'photography-training': 'آموزش عکاسی',
      cinematography: 'تصویربرداری',
      editing: 'تدوین',
      'content-production': 'تولید محتوا',
      'virtual-tour': 'تور مجازی',
      'graphic-design': 'طراحی گرافیک',
      'web-design': 'طراحی وب',
    };
    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt || '',
      content: row.content || '',
      categorySlug: row.category_slug,
      categoryLabel: catMap[row.category_slug] || row.category_slug,
      authorName: row.author_name || 'حسین نفریه',
      coverImage: row.cover_image || 'assets/og-image.png',
      readingTimeMin: row.reading_time_min ?? 5,
      seoTitle: row.seo_title || row.title,
      seoDescription: row.seo_description || row.excerpt,
      isDemo: Boolean(row.is_demo),
      status: row.status === 'draft' ? 'draft' : 'published',
      publishedAt: row.published_at || row.created_at,
    }));
  } catch {
    return DEFAULT_ARTICLES;
  }
}

export async function fetchTestimonials(): Promise<TestimonialItem[]> {
  if (!supabase) return DEFAULT_TESTIMONIALS;
  try {
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_TESTIMONIALS;
    return data.map((row) => ({
      id: row.id,
      authorName: row.author_name,
      authorRole: row.author_role || '',
      company: row.company || '',
      quote: row.quote,
      rating: row.rating ?? 5,
      isDemo: Boolean(row.is_demo),
      isPublished: Boolean(row.is_published),
      sortOrder: row.sort_order ?? 0,
    }));
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}

// ============================================================================
// ORDER SUBMISSION (Public, Anti-Spam, Validated)
// ============================================================================

export async function submitOrder(payload: OrderSubmissionPayload): Promise<OrderSubmissionResult> {
  // Honeypot anti-spam check
  if (payload.honeypot && payload.honeypot.trim() !== '') {
    throw new Error('ارسال نامعتبر تشخیص داده شد.');
  }

  const cleanName = payload.customerName.trim();
  const cleanPhone = normalizeIranianPhone(payload.customerPhone);

  if (cleanName.length < 2) {
    throw new Error('لطفاً نام و نام خانوادگی معتبر وارد کنید.');
  }
  if (!validateIranianPhone(cleanPhone)) {
    throw new Error('لطفاً شماره موبایل معتبر ایرانی (مثال: 09192627119) وارد کنید.');
  }

  const files = payload.files || [];
  const fileError = validateReferenceFiles(files);
  if (fileError) {
    throw new Error(fileError);
  }

  const fingerprint = makeFingerprint(cleanPhone, payload.serviceSlug);
  checkLocalDuplicateSubmission(fingerprint);

  const uploadedRefs: OrderReferenceFile[] = [];

  if (supabase && isSupabaseConfigured) {
    for (const file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
      const safePath = `orders/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('order-references')
        .upload(safePath, file, {
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) {
        throw new Error(`خطا در آپلود فایل «${file.name}»: ${uploadError.message}`);
      }
      uploadedRefs.push({
        name: file.name,
        size: file.size,
        type: file.type,
        url: safePath,
        storagePath: safePath,
      });
    }

    const { data: orderCode, error } = await supabase.rpc('submit_studio_order', {
      p_customer_name: cleanName,
      p_customer_phone: cleanPhone,
      p_brand_name: payload.brandName?.trim() || '',
      p_service_slug: payload.serviceSlug,
      p_service_title: payload.serviceTitle,
      p_project_type: payload.projectType?.trim() || '',
      p_location: payload.location?.trim() || '',
      p_area_sqm: payload.areaSqm?.trim() || '',
      p_scene_count: payload.sceneCount?.trim() || '',
      p_budget_range: payload.budgetRange?.trim() || '',
      p_target_timeline: payload.targetTimeline?.trim() || '',
      p_description: payload.description?.trim() || '',
      p_reference_files: uploadedRefs,
      p_source: payload.source || 'order_form',
      p_fingerprint: fingerprint,
    });

    if (error) {
      throw new Error(error.message || 'خطا در ثبت سفارش در پایگاه داده.');
    }

    recordLocalSubmission(fingerprint);
    return {
      orderCode: String(orderCode),
      mode: 'supabase',
    };
  }

  // Fallback local preview mode when Supabase keys are not yet configured
  const orderCode = `HNS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  const localItem: OrderItem = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    orderCode,
    customerName: cleanName,
    customerPhone: cleanPhone,
    brandName: payload.brandName?.trim() || '',
    serviceSlug: payload.serviceSlug,
    serviceTitle: payload.serviceTitle,
    projectType: payload.projectType?.trim() || '',
    location: payload.location?.trim() || '',
    areaSqm: payload.areaSqm?.trim() || '',
    sceneCount: payload.sceneCount?.trim() || '',
    budgetRange: payload.budgetRange?.trim() || '',
    targetTimeline: payload.targetTimeline?.trim() || '',
    description: payload.description?.trim() || '',
    referenceFiles: files.map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type,
      url: f.name,
    })),
    status: 'New',
    source: payload.source || 'order_form',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const existingRaw = localStorage.getItem(LOCAL_ORDERS_KEY);
    const existing: OrderItem[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.unshift(localItem);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(existing.slice(0, 50)));
  } catch {
    // ignore storage errors
  }

  recordLocalSubmission(fingerprint);
  return {
    orderCode,
    mode: 'local-preview',
  };
}

// ============================================================================
// ADMIN AUTHENTICATION & PROTECTED OPERATIONS (Supabase Auth + RLS)
// ============================================================================

export async function getAdminSession(): Promise<{
  isAdmin: boolean;
  email: string | null;
  userId: string | null;
}> {
  if (!supabase) return { isAdmin: false, email: null, userId: null };
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return { isAdmin: false, email: null, userId: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  return {
    isAdmin: profile?.role === 'admin',
    email: user.email || null,
    userId: user.id,
  };
}

export async function signInAdmin(email: string, password: string): Promise<{
  isAdmin: boolean;
  email: string | null;
}> {
  if (!supabase) {
    throw new Error('اتصال Supabase در تنظیمات محیطی (.env) پیکربندی نشده است.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    throw new Error(error?.message || 'ایمیل یا رمز عبور نادرست است.');
  }
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    await supabase.auth.signOut();
    throw new Error('حساب کاربری شما دسترسی مدیر (admin) ندارد.');
  }
  return { isAdmin: true, email: data.user.email || null };
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchOrdersAdmin(): Promise<OrderItem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_notes(*)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map((row) => ({
    id: row.id,
    orderCode: row.order_code,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    brandName: row.brand_name || '',
    serviceSlug: row.service_slug,
    serviceTitle: row.service_title || '',
    projectType: row.project_type || '',
    location: row.location || '',
    areaSqm: row.area_sqm || '',
    sceneCount: row.scene_count || '',
    budgetRange: row.budget_range || '',
    targetTimeline: row.target_timeline || '',
    description: row.description || '',
    referenceFiles: Array.isArray(row.reference_files) ? row.reference_files : [],
    status: row.status as OrderStatus,
    source: row.source,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    notes: Array.isArray(row.order_notes)
      ? row.order_notes.map((n: Record<string, unknown>) => ({
          id: String(n.id),
          orderId: String(n.order_id),
          note: String(n.note),
          createdAt: String(n.created_at),
        }))
      : [],
  }));
}

export async function updateOrderStatusAdmin(orderId: string, status: OrderStatus): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
  if (error) throw new Error(error.message);
}

export async function addOrderNoteAdmin(orderId: string, note: string): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { data: userData } = await supabase.auth.getUser();
  const { error } = await supabase.from('order_notes').insert({
    order_id: orderId,
    author_id: userData.user?.id || null,
    note,
  });
  if (error) throw new Error(error.message);
}

export async function getOrderReferenceSignedUrl(storagePath: string): Promise<string> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { data, error } = await supabase.storage
    .from('order-references')
    .createSignedUrl(storagePath, 300);
  if (error || !data?.signedUrl) throw new Error(error?.message || 'خطا در ایجاد لینک امن فایل.');
  return data.signedUrl;
}

export function exportOrdersCsv(orders: OrderItem[]): void {
  const headers = [
    'کد سفارش',
    'نام مشتری',
    'شماره تماس',
    'نام برند',
    'خدمت',
    'وضعیت',
    'بودجه',
    'زمان‌بندی',
    'موقعیت',
    'توضیحات',
    'تاریخ ثبت',
  ];
  const escape = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
  const rows = orders.map((o) =>
    [
      o.orderCode,
      o.customerName,
      o.customerPhone,
      o.brandName,
      o.serviceTitle || o.serviceSlug,
      o.status,
      o.budgetRange,
      o.targetTimeline,
      o.location,
      o.description,
      new Date(o.createdAt).toLocaleString('fa-IR'),
    ]
      .map(escape)
      .join(','),
  );
  const csv = '\uFEFF' + [headers.map(escape).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hns-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// Media Library
export async function fetchMediaLibraryAdmin(): Promise<MediaLibraryItem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('media_library')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map((row) => ({
    id: row.id,
    fileName: row.file_name,
    storagePath: row.storage_path,
    publicUrl: row.public_url,
    mimeType: row.mime_type,
    sizeBytes: Number(row.size_bytes || 0),
    altText: row.alt_text || '',
    folder: row.folder || 'general',
    createdAt: row.created_at,
  }));
}

export async function uploadStudioMediaAdmin(
  file: File,
  folder = 'general',
  altText = '',
): Promise<MediaLibraryItem> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const storagePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from('studio-media')
    .upload(storagePath, file, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error(uploadError.message);

  const { data: pub } = supabase.storage.from('studio-media').getPublicUrl(storagePath);
  const { data: userData } = await supabase.auth.getUser();
  const { data: inserted, error: dbErr } = await supabase
    .from('media_library')
    .insert({
      file_name: file.name,
      storage_path: storagePath,
      public_url: pub.publicUrl,
      mime_type: file.type,
      size_bytes: file.size,
      alt_text: altText || file.name,
      folder,
      uploaded_by: userData.user?.id || null,
    })
    .select()
    .single();
  if (dbErr) throw new Error(dbErr.message);

  return {
    id: inserted.id,
    fileName: inserted.file_name,
    storagePath: inserted.storage_path,
    publicUrl: inserted.public_url,
    mimeType: inserted.mime_type,
    sizeBytes: Number(inserted.size_bytes || 0),
    altText: inserted.alt_text || '',
    folder: inserted.folder,
    createdAt: inserted.created_at,
  };
}

export async function deleteMediaAdmin(id: string, storagePath: string): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  await supabase.storage.from('studio-media').remove([storagePath]);
  const { error } = await supabase.from('media_library').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Portfolio Admin CRUD
export async function upsertPortfolioAdmin(item: Partial<PortfolioItem> & { id?: string }): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const payload = {
    slug: item.slug,
    title: item.title,
    subtitle: item.subtitle || '',
    category_slug: item.categorySlug || 'video-reels',
    client_name: item.clientName || '',
    project_year: item.projectYear || '',
    summary: item.summary || '',
    challenge: item.challenge || '',
    solution: item.solution || '',
    services_used: item.servicesUsed || [],
    cover_image: item.coverImage || '',
    video_embed_url: item.videoEmbedUrl || '',
    external_url: item.externalUrl || '',
    virtual_tour_slug: item.virtualTourSlug || '',
    is_featured: Boolean(item.isFeatured),
    is_demo: Boolean(item.isDemo),
    status: item.status || 'published',
    sort_order: item.sortOrder ?? 0,
    seo_title: item.seoTitle || item.title || '',
    seo_description: item.seoDescription || item.summary || '',
  };

  let portfolioId = item.id;
  if (portfolioId && !portfolioId.startsWith('pf-')) {
    const { error } = await supabase.from('portfolio').update(payload).eq('id', portfolioId);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from('portfolio')
      .upsert(payload, { onConflict: 'slug' })
      .select('id')
      .single();
    if (error) throw new Error(error.message);
    portfolioId = data?.id;
  }

  if (portfolioId && Array.isArray(item.media)) {
    await supabase.from('portfolio_media').delete().eq('portfolio_id', portfolioId);
    if (item.media.length > 0) {
      const mediaRows = item.media.map((m, idx) => ({
        portfolio_id: portfolioId,
        media_type: m.mediaType,
        url: m.url,
        caption: m.caption || '',
        alt_text: m.altText || item.title || '',
        sort_order: idx + 1,
      }));
      const { error: mediaErr } = await supabase.from('portfolio_media').insert(mediaRows);
      if (mediaErr) throw new Error(mediaErr.message);
    }
  }
}

export async function deletePortfolioAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { error } = await supabase.from('portfolio').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Services Admin CRUD
export async function upsertServiceAdmin(item: Partial<ServiceItem> & { id?: string }): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const payload = {
    slug: item.slug,
    title: item.title,
    english_title: item.englishTitle || '',
    short_desc: item.shortDesc || '',
    full_desc: item.fullDesc || '',
    icon_name: item.iconName || 'Film',
    cover_image: item.coverImage || '',
    features: item.features || [],
    deliverables: item.deliverables || [],
    process_steps: item.processSteps || [],
    faq: item.faq || [],
    seo_title: item.seoTitle || item.title || '',
    seo_description: item.seoDescription || item.shortDesc || '',
    sort_order: item.sortOrder ?? 0,
    is_published: item.isPublished ?? true,
  };
  if (item.id && !item.id.startsWith('srv-')) {
    const { error } = await supabase.from('services').update(payload).eq('id', item.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('services').upsert(payload, { onConflict: 'slug' });
    if (error) throw new Error(error.message);
  }
}

export async function deleteServiceAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Equipment Admin CRUD
export async function upsertEquipmentAdmin(item: Partial<EquipmentItem> & { id?: string }): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const payload = {
    slug: item.slug,
    name: item.name,
    model: item.model || '',
    category_slug: item.categorySlug || 'cameras',
    image_url: item.imageUrl || '',
    specs: item.specs || [],
    usage_summary: item.usageSummary || '',
    description: item.description || '',
    is_verified: item.isVerified ?? true,
    is_published: item.isPublished ?? true,
    sort_order: item.sortOrder ?? 0,
  };
  if (item.id && !item.id.startsWith('eq-')) {
    const { error } = await supabase.from('equipment').update(payload).eq('id', item.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('equipment').upsert(payload, { onConflict: 'slug' });
    if (error) throw new Error(error.message);
  }
}

export async function deleteEquipmentAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { error } = await supabase.from('equipment').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Articles Admin CRUD
export async function upsertArticleAdmin(item: Partial<ArticleItem> & { id?: string }): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const payload = {
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt || '',
    content: item.content || '',
    category_slug: item.categorySlug || 'cinematography',
    author_name: item.authorName || 'حسین نفریه',
    cover_image: item.coverImage || '',
    reading_time_min: item.readingTimeMin ?? 5,
    seo_title: item.seoTitle || item.title || '',
    seo_description: item.seoDescription || item.excerpt || '',
    is_demo: Boolean(item.isDemo),
    status: item.status || 'published',
    published_at: item.publishedAt || new Date().toISOString(),
  };
  if (item.id && !item.id.startsWith('art-')) {
    const { error } = await supabase.from('articles').update(payload).eq('id', item.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('articles').upsert(payload, { onConflict: 'slug' });
    if (error) throw new Error(error.message);
  }
}

export async function deleteArticleAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { error } = await supabase.from('articles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Virtual Tour + Scenes + Hotspots Admin CRUD
export async function upsertVirtualTourAdmin(tour: VirtualTourItem): Promise<string> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const tourPayload = {
    slug: tour.slug,
    title: tour.title,
    subtitle: tour.subtitle,
    description: tour.description,
    location: tour.location,
    category: tour.category,
    area_sqm: tour.areaSqm,
    cover_image: tour.coverImage,
    default_scene_key: tour.defaultSceneKey,
    is_demo: tour.isDemo,
    is_featured: tour.isFeatured,
    status: tour.status,
    sort_order: tour.sortOrder,
    seo_title: tour.seoTitle || tour.title,
    seo_description: tour.seoDescription || tour.description,
  };

  let tourId = tour.id;
  if (tourId && !tourId.startsWith('vt-')) {
    const { error } = await supabase.from('virtual_tours').update(tourPayload).eq('id', tourId);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from('virtual_tours')
      .upsert(tourPayload, { onConflict: 'slug' })
      .select('id')
      .single();
    if (error || !data) throw new Error(error?.message || 'خطا در ذخیره تور مجازی');
    tourId = data.id;
  }

  // Sync scenes cleanly
  await supabase.from('virtual_tour_scenes').delete().eq('tour_id', tourId);

  for (let i = 0; i < tour.scenes.length; i++) {
    const sc = tour.scenes[i];
    const { data: insertedScene, error: scErr } = await supabase
      .from('virtual_tour_scenes')
      .insert({
        tour_id: tourId,
        scene_key: sc.sceneKey,
        title: sc.title,
        description: sc.description,
        panorama_url: sc.panoramaUrl,
        initial_yaw: sc.initialYaw,
        initial_pitch: sc.initialPitch,
        initial_hfov: sc.initialHfov,
        sort_order: i + 1,
      })
      .select('id')
      .single();
    if (scErr || !insertedScene) throw new Error(scErr?.message || 'خطا در ذخیره صحنه');

    if (sc.hotspots.length > 0) {
      const hsRows = sc.hotspots.map((hs, idx) => ({
        scene_id: insertedScene.id,
        hotspot_type: hs.hotspotType,
        pitch: hs.pitch,
        yaw: hs.yaw,
        label: hs.label,
        description: hs.description,
        target_scene_key: hs.targetSceneKey || null,
        image_url: hs.imageUrl || null,
        link_url: hs.linkUrl || null,
        product_meta: hs.productMeta || null,
        sort_order: idx + 1,
      }));
      const { error: hsErr } = await supabase.from('virtual_tour_hotspots').insert(hsRows);
      if (hsErr) throw new Error(hsErr.message);
    }
  }

  return tourId;
}

export async function deleteVirtualTourAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { error } = await supabase.from('virtual_tours').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Site Settings Admin Update
export async function updateSiteSettingsAdmin(settings: SiteSettings): Promise<void> {
  if (!supabase) throw new Error('Supabase متصل نیست.');
  const { error } = await supabase.from('site_settings').upsert(
    {
      setting_key: 'default',
      brand_name_fa: settings.brandNameFa,
      brand_name_en: settings.brandNameEn,
      phone: settings.phone,
      whatsapp_number: settings.whatsappNumber,
      instagram_handle: settings.instagramHandle,
      instagram_url: settings.instagramUrl,
      telegram_url: settings.telegramUrl,
      telegram_channel_url: settings.telegramChannelUrl,
      aparat_url: settings.aparatUrl,
      address: settings.address,
      footer_copyright: settings.footerCopyright,
      seo_default_title: settings.seoDefaultTitle,
      seo_default_description: settings.seoDefaultDescription,
      logo_url: settings.logoUrl,
    },
    { onConflict: 'setting_key' },
  );
  if (error) throw new Error(error.message);
}
