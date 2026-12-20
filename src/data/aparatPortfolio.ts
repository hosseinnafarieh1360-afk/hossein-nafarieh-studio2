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
    coverImage: spec.coverImage ?? `assets/portfolio/aparat/${spec.hash}.jpg`,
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
  createAparatPortfolioItem({
    hash: 'i01rltz',
    slug: 'amirali-hedayatzadeh-artist-video',
    title: 'ویدئوی پرتره و معرفی هنرمند امیرعلی هدایت‌زاده',
    subtitle: 'تصویربرداری هنری، پرتره و تدوین اختصاصی',
    categorySlug: 'editing-grading',
    clientName: 'امیرعلی هدایت‌زاده',
    projectYear: '۱۴۰۰',
    duration: '۰۲:۲۱',
    summary:
      'ضبط و تدوین ویدئوی اختصاصی با محوریت پرتره و اجرا برای هنرمند امیرعلی هدایت‌زاده توسط استودیو حسین نفریه.',
    challenge:
      'ایجاد اتمسفر احساسی و تمرکز کامل بر بیان و اجرای سوژه بدون شلوغی بصری.',
    solution:
      'استفاده از لنزهای پرتره با عمق میدان کم، کادربندی صمیمی و اصلاح رنگ گرم و یکدست.',
    servicesUsed: ['تدوین و اصلاح رنگ ویدئو', 'تصویربرداری تبلیغاتی'],
    sortOrder: 13,
  }),
  createAparatPortfolioItem({
    hash: 'c19v13v',
    slug: 'kaveh-equestrian-club-teaser-1',
    title: 'تیزر تبلیغاتی باشگاه سوارکاری کاوه — نسخه اول',
    subtitle: 'معرفی مجموعه سوارکاری و تصویربرداری تبلیغاتی',
    categorySlug: 'video-reels',
    clientName: 'باشگاه سوارکاری کاوه',
    projectYear: '۱۳۹۶',
    duration: '۰۱:۰۰',
    summary:
      'تولید تیزر معرفی باشگاه سوارکاری کاوه با تمرکز بر فضای تمرین، سواری و معرفی هویت مجموعه در قالب یک دقیقه.',
    challenge:
      'خلاصه‌سازی فضای ورزشی و لوکس سوارکاری در فرمت کوتاه یک‌دقیقه‌ای برای شبکه‌های اجتماعی.',
    solution:
      'انتخاب پلان‌های شاخص از حرکت سوارکاران و تدوین متمرکز با ریتم جذاب.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 14,
  }),
  createAparatPortfolioItem({
    hash: 'ASafD',
    slug: 'kaveh-equestrian-club-teaser-2',
    title: 'تیزر تبلیغاتی باشگاه سوارکاری کاوه — نسخه دوم',
    subtitle: 'تصویربرداری ورزشی و معرفی بخش‌های باشگاه',
    categorySlug: 'video-reels',
    clientName: 'باشگاه سوارکاری کاوه',
    projectYear: '۱۳۹۶',
    duration: '۰۱:۰۰',
    summary:
      'نسخه دوم تیزر تبلیغاتی باشگاه سوارکاری کاوه شامل زوایای تکمیلی از تمرینات و معرفی محیط باشگاه.',
    challenge: 'ارائه روایتی متفاوت از همان مجموعه برای کمپین تبلیغاتی چندقسمتی.',
    solution: 'بهره‌گیری از برش‌های موازی و کلوزآپ‌های حرکتی جدید با تدوین اختصاصی.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 15,
  }),
  createAparatPortfolioItem({
    hash: 'z6h5x',
    slug: 'vahid-baharloo-dubai-muscle-show',
    title: 'گزارش قهرمانی جهانی وحید بهارلو در دبی ماسل شو',
    subtitle: 'مستند کوتاه ورزشی، تصویربرداری و تدوین',
    categorySlug: 'video-reels',
    clientName: 'وحید بهارلو',
    projectYear: '۱۳۹۶',
    duration: '۰۱:۴۳',
    summary:
      'تصویربرداری و تدوین ویدئوی افتخارآفرینی و کسب مقام اول جهانی دبی ماسل شو توسط وحید بهارلو.',
    challenge:
      'انتقال حس قدرت، آماده‌سازی ورزشی و شکوه قهرمانی در یک روایت کوتاه تبلیغاتی.',
    solution:
      'نورپردازی کنتراست‌دار برای نمایش جزئیات فیزیک ورزشی و تدوین پرقدرت با موسیقی حماسی.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 16,
  }),
  createAparatPortfolioItem({
    hash: 'q6310s6',
    slug: 'vahid-baharloo-federation-coach',
    title: 'تیزر معرفی مربی رسمی فدراسیون وحید بهارلو',
    subtitle: 'پروفایل ورزشی و معرفی تخصصی مربیگری',
    categorySlug: 'video-reels',
    clientName: 'وحید بهارلو',
    projectYear: '۱۳۹۶',
    duration: '۰۰:۴۶',
    summary:
      'ویدئوی کوتاه معرفی حرفه‌ای وحید بهارلو به‌عنوان مربی رسمی فدراسیون، شامل نماهای تمرینی و تدوین سریع.',
    challenge: 'ساخت یک کارت ویزیت ویدئویی تاثیرگذار در کمتر از ۵۰ ثانیه.',
    solution: 'ترکیب کلوزآپ‌های ورزشی و ریتم تند کات‌ها جهت حفظ تمرکز مخاطب.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 17,
  }),
  createAparatPortfolioItem({
    hash: 'z483z1f',
    slug: 'lorestan-flood-1398-documentary',
    title: 'مستند و گزارش تصویری سیل لرستان ۱۳۹۸',
    subtitle: 'تصویربرداری مستند میدانی و تدوین گزارشی',
    categorySlug: 'editing-grading',
    clientName: 'گزارش مستند استودیو حسین نفریه',
    projectYear: '۱۳۹۸',
    duration: '۰۳:۰۷',
    summary:
      'ثبت میدانی و تدوین گزارش تصویری از وقایع و شرایط منطقه در سیل لرستان سال ۱۳۹۸.',
    challenge:
      'فیلم‌برداری در شرایط دشوار آب‌وهوایی و جمع‌بندی حجم بالای راش‌های مستند در روایتی منسجم.',
    solution:
      'چیدمان روایی سه‌دقیقه‌ای با رعایت حس مستندنگاری و یکدست‌سازی رنگ و صدا.',
    servicesUsed: ['تدوین و اصلاح رنگ ویدئو', 'تصویربرداری تبلیغاتی'],
    sortOrder: 18,
  }),
  createAparatPortfolioItem({
    hash: 'x72nz0w',
    slug: 'cinematography-training-workshop',
    title: 'ویدئو و کارگاه جامع آموزش فیلم‌برداری',
    subtitle: 'مباحث آموزشی تصویربرداری، تدوین و تکنیک‌های عملی',
    categorySlug: 'editing-grading',
    clientName: 'بخش آموزشی استودیو حسین نفریه',
    projectYear: '۱۳۹۷',
    duration: '۵۲:۲۳',
    summary:
      'جلسه کامل ۵۲ دقیقه‌ای آموزش فیلم‌برداری شامل اصول کادربندی، نورپردازی و نکات اجرایی پروژه‌های واقعی.',
    challenge:
      'ارائه مفاهیم فنی تصویربرداری به زبان ساده و کاربردی همراه با مثال‌های عملی.',
    solution:
      'تدوین پیوسته بخش‌های آموزشی برای مشاهده روان هنرجویان و علاقه‌مندان تصویربرداری.',
    servicesUsed: ['تصویربرداری تبلیغاتی', 'تدوین و اصلاح رنگ ویدئو'],
    sortOrder: 19,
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
