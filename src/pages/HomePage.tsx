import { lazy, Suspense, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  ExternalLink,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { MediaLightboxDialog, type LightboxPayload } from '../components/MediaLightboxDialog';
import { QuickEstimateForm } from '../components/QuickEstimateForm';
import { Reveal } from '../components/Reveal';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';

const PanoramaViewer = lazy(() =>
  import('../components/PanoramaViewer').then((m) => ({ default: m.PanoramaViewer })),
);

const SERVICE_GROUPS = [
  {
    id: 'visual-content',
    title: 'تولید محتوای بصری',
    englishTitle: 'VISUAL CONTENT PRODUCTION',
    description:
      'عکاسی صنعتی، تصویربرداری تبلیغاتی، تدوین حرفه‌ای و تولید محتوای اینستاگرام با استاندارد سینمایی برای معرفی قدرتمند برند و افزایش فروش.',
    image: 'assets/services/service-filmmaking.webp',
    slugs: ['photography', 'filmmaking', 'video-editing', 'content-production'],
  },
  {
    id: 'interactive-web',
    title: 'فناوری‌های تعاملی و وب',
    englishTitle: 'INTERACTIVE 360° & WEB',
    description:
      'طراحی و اجرای تور مجازی ۳۶۰ درجه و طراحی وب‌سایت‌های اختصاصی، سریع و سئوشده برای ایجاد تجربه تعاملی و متمایز.',
    image: 'assets/services/service-virtual-tour-360.webp',
    slugs: ['virtual-tour-360', 'web-design'],
  },
  {
    id: 'gaming-design',
    title: 'خدمات تخصصی گیمینگ',
    englishTitle: 'GAMING & CREATIVE EDIT',
    description:
      'طراحی و تولید محتوای تخصصی حوزه گیمینگ شامل کاور یوتیوب، تامبنیل حرفه‌ای و فتومونتاژ گرافیکی با نرخ کلیک بالا.',
    image: 'assets/services/service-gaming-design.webp',
    slugs: ['gaming-design'],
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'بیش از دو دهه تجربه',
    desc: 'شروع از دنیای انیمیشن دیجیتال و بیش از ۲۰ سال حضور مستمر در تولید حرفه‌ای تصویر و پروژه.',
    icon: Award,
  },
  {
    title: 'نگاه هنری و تخصص فنی',
    desc: 'ترکیب کارگردانی، نورپردازی علمی، شناخت رنگ و معماری مدرن دیجیتال در تمام خروجی‌ها.',
    icon: Sparkles,
  },
  {
    title: 'تجهیزات حرفه‌ای',
    desc: 'تصویربرداری 4K/6K، نورپردازی CRI بالا، گیمبال سه‌محوره و سامانه‌های استاندارد تور ۳۶۰.',
    icon: Cpu,
  },
  {
    title: 'طراحی اختصاصی هر پروژه',
    desc: 'پرهیز از قالب‌های تکراری؛ هر سناریو، وب‌سایت و تور متناسب با ساختار برند شما خلق می‌شود.',
    icon: Layers,
  },
  {
    title: 'توجه به هویت برند',
    desc: 'انسجام بصری میان تیزر، عکس، ریلز، وب‌سایت و فضای دیجیتال کسب‌وکار شما.',
    icon: ShieldCheck,
  },
  {
    title: 'تعهد به کیفیت اجرا',
    desc: 'پایش دقیق جزئیات از پیش‌تولید تا اصلاح رنگ و تحویل نهایی در زمان‌بندی توافق‌شده.',
    icon: CheckCircle2,
  },
];

export function HomePage() {
  const { services, portfolio, equipment, virtualTours, testimonials } = useStudio();
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [showShowreel, setShowShowreel] = useState(false);

  usePageSeo({
    title: 'استودیو حسین نفریه | عکاسی صنعتی در شهریار، تور مجازی ۳۶۰ درجه غرب تهران و طراحی وب',
    description:
      'استودیو حسین نفریه ارائه‌دهنده عکاسی صنعتی در شهریار، تور مجازی ۳۶۰ درجه غرب تهران و شهریار، تولید محتوا اینستاگرام شهریار، تیزر تبلیغاتی و طراحی وب‌سایت اختصاصی.',
    path: '/',
    image: 'assets/studio/hero-studio-bg.webp',
    schema: [
      {
        '@type': 'WebSite',
        name: 'استودیو حسین نفریه',
        alternateName: 'HOSSEIN NAFARIEH STUDIO',
        url: 'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/',
        inLanguage: 'fa-IR',
      },
      {
        '@type': ['LocalBusiness', 'Organization', 'ProfessionalService'],
        name: 'استودیو حسین نفریه',
        alternateName: 'HOSSEIN NAFARIEH STUDIO',
        url: 'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/',
        logo: 'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/assets/hossein-logo.png',
        image: 'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/assets/studio/hero-studio-bg.webp',
        telephone: '09192627119',
        founder: { '@type': 'Person', name: 'حسین نفریه' },
        areaServed: ['شهریار', 'غرب تهران', 'تهران', 'ایران'],
        sameAs: [
          'https://instagram.com/hossein_nafarieh_studio',
          'https://t.me/HOSSEIN_NAFARIEH',
          'https://www.aparat.com/HOSSEIN.NAFARIEH',
        ],
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'تهران، شهریار، بین چهارراه مخابرات و میدان معلم، نبش کوچه ستایش، مجتمع پارس',
          addressLocality: 'شهریار',
          addressRegion: 'تهران',
          addressCountry: 'IR',
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'خدمات تخصصی استودیو حسین نفریه',
          itemListElement: services.map((s) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: s.title,
              description: s.shortDesc,
            },
          })),
        },
      },
    ],
  });

  const featuredPortfolio = portfolio.filter((p) => p.isFeatured).slice(0, 6);
  const primaryTour = virtualTours[0];

  return (
    <>
      {/* 2. HERO SECTION */}
      <section className="relative isolate overflow-hidden border-b border-[#29292E] bg-[#0B0B0D]">
        {/* Full-bleed cinematic backdrop */}
        <div className="absolute inset-0 -z-10">
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet={resolveAssetPath('assets/studio/hero-studio-bg-sm.webp')}
            />
            <img
              src={resolveAssetPath('assets/studio/hero-studio-bg.webp')}
              alt="فضای معماری و تصویربرداری استودیو حسین نفریه"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              width={1600}
              height={900}
              className="h-full w-full object-cover opacity-30 scale-[1.02]"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0D]/80 via-[#0B0B0D]/70 to-[#0B0B0D]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D]/90 via-[#0B0B0D]/40 to-[#0B0B0D]/95" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#C5A46D]/35 bg-[#151519]/90 px-4 py-1.5 text-xs text-[#C5A46D]">
                <span className="font-latin tracking-[0.14em]" dir="ltr">
                  HOSSEIN NAFARIEH STUDIO
                </span>
              </div>

              <h1 className="text-3xl font-extrabold leading-[1.35] text-[#F5F3EF] sm:text-5xl lg:text-[3.1rem]">
                تصاویری که فروش شما را متحول می‌کنند؛ روایت حرفه‌ای برند در قاب تصویر
              </h1>

              <p className="max-w-2xl text-base leading-8 text-[#99999F] sm:text-lg">
                از عکاسی صنعتی و ساخت تیزرهای تبلیغاتی تا طراحی تورهای مجازی ۳۶۰ درجه و وب‌سایت‌های مدرن؛ در استودیو حسین نفریه، تمام ابزارهای بصری و دیجیتال برای متمایز کردن کسب‌وکار شما در یک‌جا جمع شده است.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#quick-estimate"
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
                >
                  <span>دریافت مشاوره رایگان</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#selected-portfolio"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#C5A46D]/50 bg-[#151519]/80 px-6 py-3 text-sm font-medium text-[#F5F3EF] hover:border-[#C5A46D] hover:bg-[#1D1D22] transition-colors"
                >
                  <span>تماشای نمونه‌کارها</span>
                </a>
              </div>

              <p className="font-latin text-xs tracking-[0.18em] text-[#A9824D] pt-2" dir="ltr">
                CREATE VISUALS. BUILD IDENTITY. MAKE AN IMPACT.
              </p>
            </div>

            {/* Real Studio Showreel Frame */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] shadow-[0_28px_70px_rgba(0,0,0,0.75)]">
                <div className="flex items-center justify-between border-b border-[#29292E] px-4 py-3 text-xs">
                  <span className="font-medium text-[#F5F3EF]">شوریل رسمی استودیو حسین نفریه</span>
                  <span className="font-latin text-[#C5A46D]" dir="ltr">
                    4K · CINEMA
                  </span>
                </div>
                <div className="relative aspect-video w-full bg-[#0B0B0D]">
                  {showShowreel ? (
                    <iframe
                      src="https://www.aparat.com/video/video/embed/videohash/tYFL5/vt/frame"
                      title="شوریل رسمی استودیو حسین نفریه"
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowShowreel(true)}
                      aria-label="پخش شوریل رسمی استودیو حسین نفریه"
                      className="group relative flex h-full w-full items-center justify-center overflow-hidden text-center"
                    >
                      <img
                        src={resolveAssetPath('assets/og-image.png')}
                        alt="پوستر شوریل استودیو حسین نفریه"
                        width={1200}
                        height={630}
                        className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-[#0B0B0D]/45" />
                      <span className="relative z-10 flex flex-col items-center gap-3">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C5A46D] bg-[#0B0B0D]/80 text-[#C5A46D] transition-transform duration-300 group-hover:scale-110">
                          <Play className="w-6 h-6 fill-current" aria-hidden="true" />
                        </span>
                        <span className="rounded-full border border-[#29292E] bg-[#151519]/90 px-4 py-1 text-xs font-medium text-[#F5F3EF]">
                          پخش شوریل استودیو
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT PREVIEW */}
      <section className="border-b border-[#29292E] bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] p-2">
                  <img
                    src={resolveAssetPath('assets/hossein-portrait.webp')}
                    alt="حسین نفریه - بنیان‌گذار و مدیر استودیو حسین نفریه"
                    loading="lazy"
                  decoding="async"
                    width={640}
                    height={760}
                    className="aspect-[4/5] w-full rounded-xl object-cover"
                  />
                  <div className="mt-3 flex items-center justify-between px-2 pb-1">
                    <div>
                      <p className="text-base font-bold text-[#F5F3EF]">حسین نفریه</p>
                      <p className="text-xs text-[#99999F]">بنیان‌گذار و مدیر هنری</p>
                    </div>
                    <span className="font-latin text-xs text-[#C5A46D]" dir="ltr">
                      EST. 20+ YRS
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <p className="text-xs font-medium text-[#C5A46D]">معرفی بنیان‌گذار</p>
                <h2 className="text-2xl font-bold leading-snug text-[#F5F3EF] sm:text-4xl">
                  تلفیق هنر تصویرسازی، تجربه دو دهه‌ای و فناوری دیجیتال
                </h2>
                <p className="text-base leading-8 text-[#99999F]">
                  حسین نفریه، تصویربردار، عکاس، تدوین‌گر و طراح وب با بیش از ۲۰ سال سابقه حرفه‌ای است. مسیر فعالیت حرفه‌ای او از انیمیشن‌سازی دیجیتال آغاز شده و امروز با ترکیب هنر، تکنولوژی و شناخت نیاز بازار، به کسب‌وکارها برای ساخت هویت بصری قدرتمند و رشد دیجیتال کمک می‌کند.
                </p>

                <dl className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#29292E] bg-[#151519] p-4">
                    <dd className="text-2xl font-extrabold text-[#C5A46D]">+۲۰ سال</dd>
                    <dt className="mt-1 text-xs text-[#99999F]">تجربه حرفه‌ای</dt>
                  </div>
                  <div className="rounded-xl border border-[#29292E] bg-[#151519] p-4">
                    <dd className="text-2xl font-extrabold text-[#C5A46D]">+۱۰۰</dd>
                    <dt className="mt-1 text-xs text-[#99999F]">پروژه موفق</dt>
                  </div>
                  <div className="rounded-xl border border-[#29292E] bg-[#151519] p-4">
                    <dd className="text-2xl font-extrabold text-[#C5A46D]">۷</dd>
                    <dt className="mt-1 text-xs text-[#99999F]">حوزه تخصصی</dt>
                  </div>
                  <div className="rounded-xl border border-[#29292E] bg-[#151519] p-4">
                    <dd className="text-xl font-extrabold text-[#F5F3EF]">تجهیزات حرفه‌ای</dd>
                    <dt className="mt-1 text-xs text-[#99999F]">استاندارد 4K / 360°</dt>
                  </div>
                </dl>

                <div className="pt-2">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#C5A46D] hover:text-[#A9824D] transition-colors"
                  >
                    <span>مطالعه داستان کامل استودیو</span>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. SERVICES PREVIEW */}
      <section className="border-b border-[#29292E] bg-[#151519]/40 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-12">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#C5A46D]">خدمات تخصصی استودیو</p>
                <h2 className="text-2xl font-bold text-[#F5F3EF] sm:text-4xl">
                  سه دسته‌بندی منظم برای رشد بصری و دیجیتال برند شما
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#C5A46D] hover:underline shrink-0"
              >
                <span>مشاهده جزئیات همه خدمات</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {SERVICE_GROUPS.map((group, idx) => {
              const groupServices = group.slugs
                .map((s) => services.find((srv) => srv.slug === s))
                .filter((s): s is NonNullable<typeof s> => Boolean(s));
              return (
                <Reveal key={group.id} delay={idx * 0.05}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors">
                    <div className="relative h-48 overflow-hidden bg-[#0B0B0D]">
                      <img
                        src={resolveAssetPath(group.image)}
                        alt={`${group.title} — استودیو حسین نفریه`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#151519] via-[#151519]/30 to-transparent" />
                      <span className="absolute bottom-3 right-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#C5A46D]/50 bg-[#0B0B0D]/90 text-sm font-bold text-[#C5A46D]">
                        {idx + 1}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                      <div className="space-y-2">
                        <p className="font-latin text-[11px] text-[#99999F]" dir="ltr">
                          {group.englishTitle}
                        </p>
                        <h3 className="text-xl font-bold text-[#F5F3EF] group-hover:text-[#C5A46D] transition-colors">
                          {group.title}
                        </h3>
                        <p className="text-sm leading-7 text-[#99999F]">{group.description}</p>
                      </div>
                      <ul className="space-y-2 border-t border-[#29292E] pt-4">
                        {groupServices.map((srv) => (
                          <li key={srv.id}>
                            <Link
                              to={`/services/${srv.slug}`}
                              className="flex items-center justify-between rounded-lg border border-[#29292E]/80 bg-[#0B0B0D]/70 px-3.5 py-2 text-xs sm:text-sm text-[#F5F3EF] hover:border-[#C5A46D]/60 hover:text-[#C5A46D] transition-colors"
                            >
                              <span>{srv.title}</span>
                              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. SELECTED PORTFOLIO */}
      <section id="selected-portfolio" className="scroll-mt-20 border-b border-[#29292E] bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-12">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#C5A46D]">پروژه‌های منتخب</p>
                <h2 className="text-2xl font-bold text-[#F5F3EF] sm:text-4xl">
                  گزیده نمونه‌کارهای اجرایی و آزمایشی استودیو
                </h2>
              </div>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#C5A46D] hover:underline shrink-0"
              >
                <span>آرشیو کامل نمونه‌کارها</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredPortfolio.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.04} className={idx === 0 ? 'lg:col-span-2' : ''}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors">
                  <div className={`relative overflow-hidden bg-[#0B0B0D] ${idx === 0 ? 'h-64 sm:h-80' : 'h-56'}`}>
                    <img
                      src={resolveAssetPath(item.coverImage)}
                      alt={item.title}
                      loading="lazy"
                  decoding="async"
                      className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#151519] via-transparent to-[#0B0B0D]/30" />

                    <div className="absolute top-3 right-3 flex flex-wrap gap-2">
                      <span className="rounded-full border border-[#29292E] bg-[#0B0B0D]/85 px-3 py-1 text-xs text-[#F5F3EF]">
                        {item.categoryLabel}
                      </span>
                      {item.isDemo && (
                        <span className="rounded-full border border-[#C5A46D]/50 bg-[#0B0B0D]/90 px-2.5 py-1 text-[11px] font-medium text-[#C5A46D]">
                          Demo
                        </span>
                      )}
                    </div>

                    {(item.videoEmbedUrl || item.externalUrl) && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            title: item.title,
                            subtitle: item.subtitle,
                            kind: item.videoEmbedUrl ? 'embed' : 'website',
                            url: (item.videoEmbedUrl || item.externalUrl)!,
                          })
                        }
                        aria-label={`پیش‌نمایش ${item.title}`}
                        className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C5A46D]/60 bg-[#0B0B0D]/85 px-3 py-1.5 text-xs font-medium text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D] transition-colors"
                      >
                        {item.videoEmbedUrl ? (
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>پیش‌نمایش سریع</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-lg font-bold text-[#F5F3EF] group-hover:text-[#C5A46D] transition-colors">
                        <Link to={`/portfolio/${item.slug}`}>{item.title}</Link>
                      </h3>
                      <p className="mt-1.5 text-sm text-[#99999F]">{item.subtitle}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#29292E] pt-3 text-xs">
                      <Link
                        to={`/portfolio/${item.slug}`}
                        className="font-semibold text-[#C5A46D] hover:underline inline-flex items-center gap-1"
                      >
                        <span>مشاهده جزئیات</span>
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      {item.virtualTourSlug && (
                        <Link
                          to={`/virtual-tour/${item.virtualTourSlug}`}
                          className="text-[#F5F3EF] hover:text-[#C5A46D]"
                        >
                          ورود به تور ۳۶۰°
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. VIRTUAL TOUR PREVIEW */}
      <section className="border-b border-[#29292E] bg-[#151519]/60 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-[#C5A46D]/30 bg-[#0B0B0D]">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="p-8 sm:p-12 lg:col-span-6 flex flex-col justify-center space-y-5">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1 text-xs text-[#C5A46D]">
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تخصص متمایز استودیو</span>
                  </span>
                  <h2 className="text-2xl font-extrabold leading-snug text-[#F5F3EF] sm:text-4xl">
                    فضا را از نزدیک تجربه کنید؛ حتی از فاصله دور.
                  </h2>
                  <p className="text-sm sm:text-base leading-8 text-[#99999F]">
                    تورهای مجازی ۳۶۰ درجه با تصویربرداری پانورامای واقعی Equirectangular، امکان چرخش کامل، زوم روی جزئیات و حرکت تعاملی بین اتاق‌ها و فضاهای مجموعه شما را فراهم می‌کنند.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      to="/virtual-tour"
                      className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
                    >
                      <span>مشاهده تورهای مجازی</span>
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    {primaryTour && (
                      <Link
                        to={`/virtual-tour/${primaryTour.slug}`}
                        className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#29292E] bg-[#151519] px-5 py-3 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
                      >
                        <span>اجرای تور واقعی باغ‌ویلا</span>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="relative min-h-[320px] lg:col-span-6 overflow-hidden bg-[#0B0B0D]">
                  {primaryTour ? (
                    <Suspense
                      fallback={
                        <img
                          src={resolveAssetPath(primaryTour.coverImage || 'assets/360/scene-1.jpg')}
                          alt="پیش‌نمایش تعاملی تور مجازی ۳۶۰ درجه استودیو حسین نفریه"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      }
                    >
                      <PanoramaViewer tour={primaryTour} />
                    </Suspense>
                  ) : (
                    <img
                      src={resolveAssetPath('assets/360/scene-1.jpg')}
                      alt="پیش‌نمایش تصویر پانورامای ۳۶۰ درجه واقعی"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. EQUIPMENT PREVIEW */}
      <section className="border-b border-[#29292E] bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-12">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#C5A46D]">تجهیزات و زیرساخت فنی</p>
                <h2 className="text-2xl font-bold text-[#F5F3EF] sm:text-4xl">
                  استاندارد سخت‌افزاری برای کیفیت بی‌نقص
                </h2>
              </div>
              <Link
                to="/equipment"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#C5A46D] hover:underline shrink-0"
              >
                <span>فهرست کامل تجهیزات</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {equipment.slice(0, 4).map((eq, idx) => (
              <Reveal key={eq.id} delay={idx * 0.04}>
                <article className="flex h-full flex-col rounded-2xl border border-[#29292E] bg-[#151519] p-5">
                  <span className="text-xs font-medium text-[#C5A46D]">{eq.categoryLabel}</span>
                  <h3 className="mt-2 text-base font-bold text-[#F5F3EF]">{eq.name}</h3>
                  <p className="mt-1 text-xs text-[#99999F]">{eq.model}</p>
                  <p className="mt-3 text-sm leading-7 text-[#99999F] flex-1">{eq.usageSummary}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section className="border-b border-[#29292E] bg-[#151519]/40 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl mb-12 space-y-2">
              <p className="text-xs font-medium text-[#C5A46D]">مزیت‌های همکاری با استودیو</p>
              <h2 className="text-2xl font-bold text-[#F5F3EF] sm:text-4xl">
                چرا برندها استودیو حسین نفریه را انتخاب می‌کنند؟
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 0.04}>
                  <div className="h-full rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C5A46D]/40 bg-[#1D1D22] text-[#C5A46D]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-bold text-[#F5F3EF]">{item.title}</h3>
                    <p className="text-sm leading-7 text-[#99999F]">{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* Demo Testimonials clearly marked */}
          {testimonials.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#C5A46D]">دیدگاه مشتریان</span>
                    {t.isDemo && (
                      <span className="rounded-full border border-[#29292E] px-2 py-0.5 text-[10px] text-[#99999F]">
                        نمونه آزمایشی (Demo)
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-7 text-[#F5F3EF]/90">«{t.quote}»</p>
                  <footer className="text-xs text-[#99999F]">
                    {t.authorName} — {t.authorRole} ({t.company})
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. QUICK ESTIMATE & CONSULTATION FORM */}
      <section id="quick-estimate" className="scroll-mt-20 bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <QuickEstimateForm />
          </Reveal>
        </div>
      </section>

      <MediaLightboxDialog item={lightbox} onClose={() => setLightbox(null)} />
    </>
  );
}
