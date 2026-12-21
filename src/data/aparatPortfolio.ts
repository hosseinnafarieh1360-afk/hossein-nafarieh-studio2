import type { PortfolioCategorySlug, PortfolioItem } from '../types/studio';

interface AparatPortfolioSpec {
  hash: string;
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: Exclude<PortfolioCategorySlug, 'all'>;
  clientName: string;
  projectYear: string;
  duration: string;
  summary: string;
  challenge: string;
  solution: string;
  servicesUsed: string[];
  sortOrder: number;
  isFeatured?: boolean;
  coverImage?: string;
}

const CATEGORY_LABELS: Record<Exclude<PortfolioCategorySlug, 'all'>, string> = {
  'video-reels': 'ویدئو و ریلز',
  'commercial-photo': 'عکاسی تبلیغاتی',
  'industrial-photo': 'عکاسی صنعتی',
  'editing-grading': 'تدوین و اصلاح رنگ',
  'gaming-design': 'طراحی گیمینگ',
  'web-design': 'طراحی وب‌سایت',
  'virtual-tour-360': 'تور مجازی ۳۶۰ درجه',
};

function createAparatPortfolioItem(spec: AparatPortfolioSpec): PortfolioItem {
  const embedUrl = `https://www.aparat.com/video/video/embed/videohash/${spec.hash}/vt/frame`;
  const categoryLabel = CATEGORY_LABELS[spec.categorySlug];

  return {
    id: `pf-aparat-${spec.hash}`,
    slug: spec.slug,
    title: spec.title,
    subtitle: `${spec.subtitle} (${spec.duration})`,
    categorySlug: spec.categorySlug,
    categoryLabel,
    clientName: spec.clientName,
    projectYear: spec.projectYear,
    summary: spec.summary,
    challenge: spec.challenge,
    solution: spec.solution,
    servicesUsed: spec.servicesUsed,
    coverImage: spec.coverImage ?? `assets/portfolio/aparat/${spec.hash}.webp`,
    videoEmbedUrl: embedUrl,
    media: [
      {
        id: `pm-aparat-${spec.hash}-1`,
        mediaType: 'embed',
        url: embedUrl,
        caption: `پخش آنلاین: ${spec.title}`,
        altText: `${spec.title} | استودیو حسین نفریه`,
        sortOrder: 1,
      },
    ],
    isFeatured: Boolean(spec.isFeatured),
    isDemo: false,
    status: 'published',
    sortOrder: spec.sortOrder,
    seoTitle: `${spec.title} | استودیو حسین نفریه`,
    seoDescription: `${spec.summary} تصویربرداری و تدوین تخصصی در استودیو حسین نفریه.`,
  };
}

interface DivarVillaSpec {
  hash: string;
  code: number;
  duration: string;
  projectYear: string;
  sortOrder: number;
  variantNote: string;
  coverImage?: string;
}

function createDivarVillaItem(v: DivarVillaSpec): PortfolioItem {
  return createAparatPortfolioItem({
    hash: v.hash,
    slug: `divar-villa-teaser-${v.code}`,
    title: `تیزر تخصصی معرفی باغ‌ویلا و ملک (ویژه دیوار) — کد ${v.code}`,
    subtitle: v.variantNote,
    categorySlug: 'video-reels',
    clientName: 'آگهی اختصاصی املاک و ویلا (منتشرشده در آپارات و دیوار)',
    projectYear: v.projectYear,
    duration: v.duration,
    summary:
      'تصویربرداری و تدوین اختصاصی تیزر معرفی ویلا و املاک لوکس جهت انتشار در پلتفرم دیوار و شبکه‌های اجتماعی با تمرکز بر نمایش فضاهای بیرونی، محوطه و معماری داخلی.',
    challenge:
      'انتقال سریع مقیاس واقعی فضا، نورپردازی طبیعی و ارزش معماری ملک در زمان کوتاه برای جذب خریدار یا متقاضی در آگهی‌های املاک.',
    solution:
      'ترکیب پلان‌های حرکتی روان، تدوین ریتمیک متناسب با ساختار معرفی ملک و اصلاح رنگ سینمایی.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: v.sortOrder,
    coverImage: v.coverImage,
  });
}

export const APARAT_PORTFOLIO_ITEMS: PortfolioItem[] = [
  createAparatPortfolioItem({
    hash: 'F102S',
    slug: 'shabahang-twin-pools-teaser',
    title: 'تیزر تبلیغاتی استخرهای دوقلوی شباهنگ شهریار',
    subtitle: 'تصویربرداری تبلیغاتی، معرفی فضای مجموعه و لوگوموشن',
    categorySlug: 'video-reels',
    clientName: 'مجموعه استخرهای دوقلوی شباهنگ شهریار',
    projectYear: '۱۳۹۹',
    duration: '۰۱:۲۶',
    summary:
      'تولید تیزر تبلیغاتی معرفی بخش‌ها، امکانات آبی و فضای مجموعه استخرهای دوقلوی شباهنگ شهریار با تدوین اختصاصی و گرافیک پایانی.',
    challenge:
      'ثبت بازتاب نور روی سطح آب و نمایش تمیزی و وسعت فضاهای سرپوشیده با کنتراست متعادل.',
    solution:
      'استفاده از حرکت‌های پیوسته دوربین، بالانس رنگی فضاهای آبی و ترکیب موشن‌گرافیک برند در خروجی نهایی.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 4,
    isFeatured: true,
  }),
  createAparatPortfolioItem({
    hash: 'b7059yy',
    slug: 'vilarco-logo-motion-teaser',
    title: 'لوگوموشن سه‌بعدی و تیزر گروه مشاورین ویلارکو',
    subtitle: 'لوگوموشن سه‌بعدی، تدوین و معرفی املاک اختصاصی',
    categorySlug: 'editing-grading',
    clientName: 'گروه مشاورین ویلارکو',
    projectYear: '۱۳۹۹',
    duration: '۰۲:۳۶',
    summary:
      'طراحی و اجرای اینترو و لوگوموشن سه‌بعدی برند ویلارکو به همراه تصویربرداری و تدوین کامل معرفی ملک.',
    challenge:
      'خلق هویت بصری متمایز در ابتدای ویدئو پیش از ورود به پلان‌های معرفی پروژه ویلایی.',
    solution:
      'ساخت سکانس لوگوموشن سه‌بعدی تمیز روی پس‌زمینه روشن و اتصال آن به تصویربرداری و کالر گریدینگ هماهنگ.',
    servicesUsed: ['تدوین و اصلاح رنگ ویدئو', 'تصویربرداری تبلیغاتی'],
    sortOrder: 10,
  }),
  createAparatPortfolioItem({
    hash: 'Q4LJw',
    slug: 'shahriar-horse-boarding-teaser',
    title: 'تیزر معرفی پانسیون اسب در شهرستان شهریار',
    subtitle: 'تصویربرداری محیطی، حرکتی و تدوین تیزر معرفی',
    categorySlug: 'video-reels',
    clientName: 'مجموعه پانسیون اسب شهریار',
    projectYear: '۱۴۰۰',
    duration: '۰۱:۰۰',
    summary:
      'نمونه تصویربرداری و تدوین تیزر یک‌دقیقه‌ای برای معرفی فضای نگهداری، مانژ و خدمات پانسیون اسب در شهرستان شهریار.',
    challenge:
      'هماهنگی حرکت دوربین با پویایی و حرکت اسب‌ها در فضای باز با حفظ ثبات کادر.',
    solution:
      'ضبط با سرعت فریم بالا برای صحنه‌های اسلوموشن نرم و تدوین ریتمیک یک‌دقیقه‌ای مناسب انتشار سریع.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 11,
  }),
  createAparatPortfolioItem({
    hash: 'r0187im',
    slug: 'motocross-track-action-teaser',
    title: 'تیزر ورزشی پیست موتور کراس (اردیبهشت ۱۴۰۰)',
    subtitle: 'تصویربرداری اکشن و تدوین پرشتاب ورزشی',
    categorySlug: 'video-reels',
    clientName: 'پیست موتور کراس',
    projectYear: '۱۴۰۰',
    duration: '۰۱:۲۱',
    summary:
      'تصویربرداری میدانی و تدوین هیجان‌انگیز از تمرین و پرش‌های موتورسواران در پیست موتور کراس در تاریخ ۱۰ اردیبهشت ۱۴۰۰.',
    challenge:
      'تعقیب سوژه‌های پرسرعت در مسیر خاکی و کنترل گردوغبار و نور مستقیم آفتاب.',
    solution:
      'استقرار در زوایای نزدیک مسیر پرش، ثبت حرکت‌های داینامیک و طراحی ریتم تدوین هماهنگ با صدای موتور.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 12,
  }),








  // --- Divar & Real Estate Villa Teasers from Aparat Channel ---
  createDivarVillaItem({
    hash: '9Iu7H',
    code: 104,
    duration: '۰۱:۵۴',
    projectYear: '۱۴۰۰',
    sortOrder: 20,
    variantNote: 'تصویربرداری و تدوین تخصصی ویلای لوکس',
  }),
  createDivarVillaItem({
    hash: 'd63v013',
    code: 105,
    duration: '۰۰:۵۸',
    projectYear: '۱۴۰۰',
    sortOrder: 21,
    variantNote: 'تصویربرداری هوایی و محوطه استخر ویلا',
    coverImage: 'assets/360/scene-3.jpg',
  }),
  createDivarVillaItem({
    hash: 'b157739',
    code: 106,
    duration: '۰۰:۵۹',
    projectYear: '۱۴۰۰',
    sortOrder: 22,
    variantNote: 'تیزر معرفی یک‌دقیقه‌ای ویلای خاص',
  }),
  createDivarVillaItem({
    hash: 'l0Bh5',
    code: 107,
    duration: '۰۱:۰۰',
    projectYear: '۱۴۰۰',
    sortOrder: 23,
    variantNote: 'تیزر پرمخاطب معرفی ویلای لاکچری',
  }),
  createDivarVillaItem({
    hash: 'YL93d',
    code: 108,
    duration: '۰۰:۵۹',
    projectYear: '۱۴۰۰',
    sortOrder: 24,
    variantNote: 'تصویربرداری نمای داخلی و محوطه ویلا',
  }),
  createDivarVillaItem({
    hash: 'm653j1x',
    code: 109,
    duration: '۰۱:۵۳',
    projectYear: '۱۴۰۰',
    sortOrder: 25,
    variantNote: 'معرفی کامل بخش‌های ویلا و تدوین سینمایی',
  }),
  createDivarVillaItem({
    hash: 'b1579d0',
    code: 110,
    duration: '۰۱:۰۰',
    projectYear: '۱۴۰۰',
    sortOrder: 26,
    variantNote: 'تیزر معرفی ویلا ویژه انتشار در دیوار',
  }),
  createDivarVillaItem({
    hash: 'g73jj7t',
    code: 111,
    duration: '۰۱:۵۴',
    projectYear: '۱۴۰۰',
    sortOrder: 27,
    variantNote: 'ساخت تیزر تبلیغاتی ویلای خاص و لاکچری',
  }),
  createDivarVillaItem({
    hash: 'y33rh29',
    code: 112,
    duration: '۰۰:۵۹',
    projectYear: '۱۴۰۰',
    sortOrder: 28,
    variantNote: 'تصویربرداری و تدوین سریع ویلا برای دیوار',
  }),
  createDivarVillaItem({
    hash: 'e053230',
    code: 113,
    duration: '۰۰:۵۹',
    projectYear: '۱۴۰۰',
    sortOrder: 29,
    variantNote: 'نمایش فضای سبز و امکانات رفاهی ویلا',
  }),
  createDivarVillaItem({
    hash: 'c79c0n7',
    code: 114,
    duration: '۰۰:۵۹',
    projectYear: '۱۴۰۰',
    sortOrder: 30,
    variantNote: 'تیزر یک‌دقیقه‌ای معرفی ملک ویلایی',
  }),
  createDivarVillaItem({
    hash: 'w94o3od',
    code: 115,
    duration: '۰۱:۴۱',
    projectYear: '۱۳۹۹',
    sortOrder: 31,
    variantNote: 'تصویربرداری معماری و محوطه‌سازی ویلا',
  }),
  createDivarVillaItem({
    hash: 'ApyS0',
    code: 116,
    duration: '۰۱:۳۴',
    projectYear: '۱۳۹۹',
    sortOrder: 32,
    variantNote: 'معرفی ویدئویی عمارت و فضای نشیمن',
  }),
  createDivarVillaItem({
    hash: 'f153n3s',
    code: 117,
    duration: '۰۱:۵۶',
    projectYear: '۱۳۹۹',
    sortOrder: 33,
    variantNote: 'تیزر ویلایی پرمخاطب با تدوین اختصاصی',
  }),
  createDivarVillaItem({
    hash: 'h0812u6',
    code: 118,
    duration: '۰۲:۰۹',
    projectYear: '۱۳۹۹',
    sortOrder: 34,
    variantNote: 'معرفی جامع فضاهای داخلی و بیرونی ویلا',
  }),
  createDivarVillaItem({
    hash: 'h27pk10',
    code: 119,
    duration: '۰۱:۵۵',
    projectYear: '۱۳۹۹',
    sortOrder: 35,
    variantNote: 'تیزر تبلیغاتی ویلا و باغ با نورپردازی محیطی',
  }),
  createDivarVillaItem({
    hash: 'nG7Ep',
    code: 120,
    duration: '۰۲:۱۲',
    projectYear: '۱۳۹۹',
    sortOrder: 36,
    variantNote: 'تور ویدئویی کامل ویلای اختصاصی',
  }),
  createDivarVillaItem({
    hash: 'o73elf5',
    code: 121,
    duration: '۰۲:۰۴',
    projectYear: '۱۳۹۹',
    sortOrder: 37,
    variantNote: 'تصویربرداری و تدوین حرفه‌ای ویلای لوکس',
  }),
  createDivarVillaItem({
    hash: 'q50hlhy',
    code: 122,
    duration: '۰۲:۱۸',
    projectYear: '۱۳۹۹',
    sortOrder: 38,
    variantNote: 'تیزر پربازدید معرفی ویلا و محوطه',
  }),
  createDivarVillaItem({
    hash: 'tYFL5',
    code: 123,
    duration: '۰۲:۳۶',
    projectYear: '۱۳۹۹',
    sortOrder: 39,
    variantNote: 'تصویربرداری هوایی هلی‌شات از باغات و ویلا',
  }),
  createDivarVillaItem({
    hash: 'r7569n4',
    code: 124,
    duration: '۰۱:۵۸',
    projectYear: '۱۳۹۹',
    sortOrder: 40,
    variantNote: 'معرفی ویدئویی ملک و محوطه باغ‌ویلا',
  }),
];
