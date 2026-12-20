import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const siteUrl = (
  process.env.VITE_SITE_URL ||
  'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2'
).replace(/\/$/, '');

const template = fs.readFileSync(templatePath, 'utf8');

const ROUTES = [
  {
    route: 'about',
    title: 'درباره استودیو حسین نفریه | بیش از ۲۰ سال تجربه تصویرسازی و طراحی دیجیتال',
    description:
      'آشنایی با مسیر حرفه‌ای حسین نفریه؛ تصویربردار، عکاس، تدوین‌گر و طراح وب با بیش از ۲۰ سال سابقه.',
  },
  {
    route: 'services',
    title: 'خدمات استودیو حسین نفریه | تصویربرداری، عکاسی، تدوین، تور ۳۶۰ و طراحی وب',
    description:
      'معرفی ۷ خدمت تخصصی استودیو حسین نفریه در تصویربرداری، عکاسی صنعتی، تدوین، محتوای اینستاگرام، گیمینگ، وب‌سایت و تور مجازی ۳۶۰ درجه.',
  },
  {
    route: 'services/filmmaking',
    title: 'تصویربرداری تبلیغاتی و ساخت تیزر سینمایی | استودیو حسین نفریه',
    description: 'ساخت تیزرهای تبلیغاتی، معرفی برند، املاک و باغ‌ویلا با استاندارد سینمایی 4K/6K.',
  },
  {
    route: 'services/photography',
    title: 'عکاسی تبلیغاتی و صنعتی حرفه‌ای | استودیو حسین نفریه',
    description: 'عکاسی محصول، صنعتی، نورپردازی استودیویی و معماری با روتوش تخصصی.',
  },
  {
    route: 'services/video-editing',
    title: 'تدوین حرفه‌ای و اصلاح رنگ سینمایی ویدئو | استودیو حسین نفریه',
    description: 'تدوین سینمایی، کالر گریدینگ، صداگذاری و جلوه‌های بصری ویدئوهای تبلیغاتی.',
  },
  {
    route: 'services/content-production',
    title: 'تولید محتوای تخصصی اینستاگرام و ساخت ریلز | استودیو حسین نفریه',
    description: 'ایده‌پردازی، سناریونویسی، تصویربرداری عمودی و تدوین ریلزهای حرفه‌ای اینستاگرام.',
  },
  {
    route: 'services/gaming-design',
    title: 'طراحی کاور یوتیوب، تامبنیل و ادیت گیمینگ | استودیو حسین نفریه',
    description: 'طراحی تامبنیل یوتیوب، فتومونتاژ سینمایی و ادیت اختصاصی گیمینگ.',
  },
  {
    route: 'services/web-design',
    title: 'طراحی و توسعه وب‌سایت اختصاصی و شرکتی | استودیو حسین نفریه',
    description: 'طراحی UI/UX، ساخت وب‌سایت شرکتی، فروشگاهی و پروفایلی با سرعت بالا و سئوی استاندارد.',
  },
  {
    route: 'services/virtual-tour-360',
    title: 'طراحی و اجرای تور مجازی ۳۶۰ درجه تعاملی | استودیو حسین نفریه',
    description: 'تصویربرداری پانوراما و ساخت تور مجازی ۳۶۰ درجه چندصحنه‌ای برای املاک، هتل‌ها و نمایشگاه‌ها.',
  },
  {
    route: 'portfolio',
    title: 'نمونه‌کارها | استودیو حسین نفریه',
    description: 'آرشیو پروژه‌های تصویربرداری، عکاسی صنعتی، ریلز، وب‌سایت و تور مجازی ۳۶۰ درجه استودیو حسین نفریه.',
  },
  {
    route: 'portfolio/villa-teaser-101',
    title: 'تیزر سینمایی باغ‌ویلا کد ۱۰۱ | استودیو حسین نفریه',
    description: 'نمونه‌کار تصویربرداری و تدوین تیزر سینمایی باغ‌ویلا کد ۱۰۱.',
  },
  {
    route: 'portfolio/modern-mansion-pool-102',
    title: 'معرفی عمارت مدرن و استخر کد ۱۰۲ | استودیو حسین نفریه',
    description: 'نمونه‌کار فیلم‌برداری و تدوین عمارت مدرن و استخر کد ۱۰۲.',
  },
  {
    route: 'portfolio/commercial-residential-teaser-103',
    title: 'تیزر مجموعه تجاری و مسکونی کد ۱۰۳ | استودیو حسین نفریه',
    description: 'نمونه‌کار تیزر مجموعه تجاری و مسکونی کد ۱۰۳.',
  },
  {
    route: 'portfolio/villa-virtual-tour-360',
    title: 'تور مجازی ۳۶۰ درجه باغ‌ویلا | استودیو حسین نفریه',
    description: 'نمونه واقعی تور مجازی ۳۶۰ درجه ۵ صحنه‌ای باغ‌ویلا.',
  },
  {
    route: 'portfolio/instagram-reels-collection',
    title: 'کلکسیون ریلزهای تخصصی اینستاگرام | استودیو حسین نفریه',
    description: 'نمونه‌کارهای تولید محتوای عمودی و ریلز اینستاگرام.',
  },
  {
    route: 'portfolio/website-dr-amir-zargar',
    title: 'وب‌سایت تخصصی دکتر امیر زرگر | استودیو حسین نفریه',
    description: 'نمونه‌کار طراحی وب‌سایت پزشکی دکتر امیر زرگر.',
  },
  {
    route: 'portfolio/website-dastgire-sarem',
    title: 'وب‌سایت کاتالوگ دیجیتال دستگیره صارم | استودیو حسین نفریه',
    description: 'نمونه‌کار طراحی وب‌سایت کاتالوگ صنعتی دستگیره صارم.',
  },
  {
    route: 'portfolio/website-maryam-nafarieh',
    title: 'وب‌سایت برند شخصی مریم نفریه | استودیو حسین نفریه',
    description: 'نمونه‌کار طراحی وب‌سایت برند شخصی مریم نفریه.',
  },
  {
    route: 'portfolio/website-dr-pegah-nafarieh',
    title: 'وب‌سایت پزشکی دکتر پگاه نفریه | استودیو حسین نفریه',
    description: 'نمونه‌کار طراحی وب‌سایت پزشکی دکتر پگاه نفریه.',
  },
  {
    route: 'portfolio/shabahang-twin-pools-teaser',
    title: 'تیزر تبلیغاتی استخرهای دوقلوی شباهنگ شهریار | استودیو حسین نفریه',
    description: 'تولید تیزر تبلیغاتی و لوگوموشن استخرهای دوقلوی شباهنگ شهریار.',
  },
  {
    route: 'portfolio/vilarco-logo-motion-teaser',
    title: 'لوگوموشن سه‌بعدی و تیزر گروه مشاورین ویلارکو | استودیو حسین نفریه',
    description: 'طراحی لوگوموشن سه‌بعدی و تدوین تیزر اختصاصی گروه مشاورین ویلارکو.',
  },
  {
    route: 'portfolio/shahriar-horse-boarding-teaser',
    title: 'تیزر معرفی پانسیون اسب در شهرستان شهریار | استودیو حسین نفریه',
    description: 'تصویربرداری و تدوین تیزر پانسیون اسب در شهرستان شهریار.',
  },
  {
    route: 'portfolio/motocross-track-action-teaser',
    title: 'تیزر ورزشی پیست موتور کراس | استودیو حسین نفریه',
    description: 'تصویربرداری اکشن و تدوین تیزر ورزشی پیست موتور کراس.',
  },
  {
    route: 'portfolio/amirali-hedayatzadeh-artist-video',
    title: 'ویدئوی پرتره و معرفی هنرمند امیرعلی هدایت‌زاده | استودیو حسین نفریه',
    description: 'تصویربرداری و تدوین اختصاصی ویدئوی هنرمند امیرعلی هدایت‌زاده.',
  },
  {
    route: 'portfolio/kaveh-equestrian-club-teaser-1',
    title: 'تیزر تبلیغاتی باشگاه سوارکاری کاوه (نسخه اول) | استودیو حسین نفریه',
    description: 'تصویربرداری و تدوین تیزر معرفی باشگاه سوارکاری کاوه.',
  },
  {
    route: 'portfolio/kaveh-equestrian-club-teaser-2',
    title: 'تیزر تبلیغاتی باشگاه سوارکاری کاوه (نسخه دوم) | استودیو حسین نفریه',
    description: 'نسخه دوم تیزر تبلیغاتی باشگاه سوارکاری کاوه.',
  },
  {
    route: 'portfolio/vahid-baharloo-dubai-muscle-show',
    title: 'گزارش قهرمانی جهانی وحید بهارلو در دبی ماسل شو | استودیو حسین نفریه',
    description: 'تصویربرداری و تدوین ویدئوی قهرمانی وحید بهارلو در مسابقات جهانی دبی.',
  },
  {
    route: 'portfolio/vahid-baharloo-federation-coach',
    title: 'تیزر معرفی مربی رسمی فدراسیون وحید بهارلو | استودیو حسین نفریه',
    description: 'ویدئوی معرفی وحید بهارلو مربی رسمی فدراسیون.',
  },
  {
    route: 'portfolio/lorestan-flood-1398-documentary',
    title: 'مستند و گزارش تصویری سیل لرستان ۱۳۹۸ | استودیو حسین نفریه',
    description: 'تصویربرداری میدانی و تدوین گزارش تصویری سیل لرستان ۱۳۹۸.',
  },
  {
    route: 'portfolio/cinematography-training-workshop',
    title: 'ویدئو و کارگاه جامع آموزش فیلم‌برداری | استودیو حسین نفریه',
    description: 'آموزش جامع فیلم‌برداری و تکنیک‌های تصویربرداری استودیو حسین نفریه.',
  },
  ...Array.from({ length: 21 }, (_, idx) => {
    const code = 104 + idx;
    return {
      route: `portfolio/divar-villa-teaser-${code}`,
      title: `تیزر تخصصی معرفی باغ‌ویلا و ملک (ویژه دیوار) کد ${code} | استودیو حسین نفریه`,
      description: `تصویربرداری و تدوین تخصصی تیزر معرفی باغ‌ویلا و املاک لوکس (کد ${code}) توسط استودیو حسین نفریه.`,
    };
  }),
  {
    route: 'virtual-tour',
    title: 'تور مجازی ۳۶۰ درجه تعاملی | استودیو حسین نفریه',
    description: 'مشاهده تورهای مجازی ۳۶۰ درجه واقعی و چندصحنه‌ای استودیو حسین نفریه.',
  },
  {
    route: 'virtual-tour/luxury-villa-360',
    title: 'تور مجازی ۳۶۰ درجه باغ‌ویلای مدرن | استودیو حسین نفریه',
    description: 'بازدید تعاملی ۵ صحنه‌ای ۳۶۰ درجه باغ‌ویلا با قابلیت چرخش کامل و جابه‌جایی بین فضاها.',
  },
  {
    route: 'virtual-tour/demo-commercial-showroom-360',
    title: 'تور آزمایشی مجموعه تجاری و شوروم (Demo) | استودیو حسین نفریه',
    description: 'نمونه آزمایشی تور مجازی ۳۶۰ درجه چندصحنه‌ای با ۵ نوع Hotspot تعاملی.',
  },
  {
    route: 'equipment',
    title: 'تجهیزات و زیرساخت فنی | استودیو حسین نفریه',
    description: 'معرفی تجهیزات تصویربرداری، لنزها، نورپردازی، صدابرداری، تدوین و تور ۳۶۰ استودیو.',
  },
  {
    route: 'blog',
    title: 'مجله و مقالات آموزشی | استودیو حسین نفریه',
    description: 'مقالات آموزشی عکاسی، تصویربرداری، تدوین، تولید محتوا، تور مجازی و طراحی وب.',
  },
  {
    route: 'blog/why-360-virtual-tour-doubles-real-estate-trust',
    title: 'چرا تور مجازی ۳۶۰ درجه اعتماد مشتریان املاک را چندبرابر می‌کند؟ | استودیو حسین نفریه',
    description: 'بررسی نقش بازدید تعاملی ۳۶۰ درجه در افزایش اعتماد خریداران املاک و فضاهای لوکس.',
  },
  {
    route: 'blog/cinematic-color-grading-brand-identity',
    title: 'نقش اصلاح رنگ سینمایی در ساخت هویت متمایز برند | استودیو حسین نفریه',
    description: 'آموزش اصول Color Correction و Color Grading برای تیزرهای تبلیغاتی.',
  },
  {
    route: 'blog/instagram-reels-cinematic-storytelling',
    title: 'تولید ریلز اینستاگرام با کیفیت سینمایی | استودیو حسین نفریه',
    description: 'راهنمای ساخت ریلز اینستاگرام حرفه‌ای با حفظ هویت لوکس برند.',
  },
  {
    route: 'blog/studio-lighting-for-industrial-photography',
    title: 'اصول نورپردازی در عکاسی صنعتی و محصولات فلزی | استودیو حسین نفریه',
    description: 'تکنیک‌های نورپردازی استودیویی برای عکاسی محصول و خطوط تولید.',
  },
  {
    route: 'blog/golden-hour-villa-cinematography-guide',
    title: 'زمان طلایی و حرکت دوربین در تصویربرداری باغ‌ویلا | استودیو حسین نفریه',
    description: 'راهنمای حرفه‌ای نورپردازی زمان طلایی و حرکت گیمبال در فیلم‌برداری املاک.',
  },
  {
    route: 'blog/high-ctr-gaming-thumbnail-principles',
    title: 'اصول طراحی تامبنیل یوتیوب و کاور گیمینگ | استودیو حسین نفریه',
    description: 'نکات کلیدی فتومونتاژ و تایپوگرافی در طراحی کاورهای گیمینگ.',
  },
  {
    route: 'blog/modern-luxury-web-design-standards',
    title: 'معماری وب‌سایت‌های مدرن و لوکس | استودیو حسین نفریه',
    description: 'بررسی اهمیت کدنویسی اختصاصی، تایپوگرافی فارسی و سئو فنی در طراحی وب.',
  },
  {
    route: 'contact',
    title: 'تماس با ما | استودیو حسین نفریه',
    description: 'تماس مستقیم با استودیو حسین نفریه در شهریار تهران: 09192627119، واتساپ، تلگرام و نقشه.',
  },
  {
    route: 'privacy',
    title: 'حریم خصوصی و شرایط استفاده | استودیو حسین نفریه',
    description: 'سیاست‌های حفظ حریم خصوصی و امنیت داده‌های مشتریان در استودیو حسین نفریه.',
  },
  {
    route: 'admin',
    title: 'پنل مدیریت | استودیو حسین نفریه',
    description: 'پنل مدیریت اختصاصی استودیو حسین نفریه.',
    robots: 'noindex, nofollow',
  },
];

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

for (const item of ROUTES) {
  const canonical = `${siteUrl}/${item.route}`;
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(item.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeAttr(item.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeAttr(item.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeAttr(item.description)}" />`,
  );
  if (item.robots) {
    html = html.replace(
      /<meta\s+name="robots"[\s\S]*?\/>/,
      `<meta name="robots" content="${item.robots}" />`,
    );
  }
  const extraHead = `    <link rel="canonical" href="${canonical}" />\n    <meta property="og:url" content="${canonical}" />\n  </head>`;
  html = html.replace('  </head>', extraHead);

  const outDir = path.join(distDir, item.route);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

console.log(`Pre-rendered ${ROUTES.length} static route HTML entrypoints in dist/`);
