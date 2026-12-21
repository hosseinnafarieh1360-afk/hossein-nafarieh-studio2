import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, CheckCircle2, Compass, Layers } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ServiceIcon } from '../components/IconResolver';
import { QuickContactActions } from '../components/QuickContactActions';
import { ServiceOrderForm } from '../components/ServiceOrderForm';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';
import { NotFoundPage } from './NotFoundPage';

const PanoramaViewer = lazy(() =>
  import('../components/PanoramaViewer').then((m) => ({ default: m.PanoramaViewer })),
);

function BeforeAfterComparisonDemo() {
  const [slider, setSlider] = useState(50);

  return (
    <section className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#F5F3EF]">
            مقایسه نورپردازی و اصلاح رنگ قبل و بعد (Demo)
          </h2>
          <p className="text-xs text-[#99999F]">
            نمونه تعاملی نمایش تفاوت فایل خام پیش از پردازش با نسخه نهایی اصلاح‌رنگ‌شده
          </p>
        </div>
        <span className="rounded-full border border-[#C5A46D]/40 px-2.5 py-0.5 text-[11px] text-[#C5A46D]">
          Demo
        </span>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#29292E] select-none">
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={resolveAssetPath('assets/studio/services-banner-bg-sm.webp')}
          />
          <img
            src={resolveAssetPath('assets/studio/services-banner-bg.webp')}
            alt="نمای نهایی پس از اصلاح نور و رنگ"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </picture>
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}
        >
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet={resolveAssetPath('assets/studio/services-banner-bg-sm.webp')}
            />
            <img
              src={resolveAssetPath('assets/studio/services-banner-bg.webp')}
              alt="نمای خام پیش از پردازش و اصلاح رنگ"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover brightness-75 saturate-50 contrast-75"
            />
          </picture>
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#C5A46D] shadow-[0_0_10px_#C5A46D]"
          style={{ right: `${slider}%` }}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 rounded bg-[#0B0B0D]/80 px-2.5 py-1 text-[11px] text-[#99999F]">
          قبل از اصلاح (خام)
        </span>
        <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-[#0B0B0D]/80 px-2.5 py-1 text-[11px] text-[#C5A46D]">
          بعد از پردازش استودیویی
        </span>
      </div>

      <div className="flex items-center gap-3">
        <label htmlFor="before-after-range" className="text-xs text-[#99999F] shrink-0">
          تغییر خط مقایسه:
        </label>
        <input
          id="before-after-range"
          type="range"
          min={10}
          max={90}
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          className="w-full accent-[#C5A46D]"
        />
      </div>
    </section>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services, portfolio, equipment, virtualTours } = useStudio();

  const service = services.find((s) => s.slug === slug);

  usePageSeo({
    title: service?.seoTitle || 'خدمت استودیو حسین نفریه',
    description: service?.seoDescription || 'خدمات تخصصی استودیو حسین نفریه',
    path: `/services/${slug || ''}`,
    image: service?.coverImage,
    schema: service
      ? [
          {
            '@type': 'Service',
            name: service.title,
            description: service.fullDesc,
            provider: {
              '@type': 'Organization',
              name: 'استودیو حسین نفریه',
              url: 'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/',
            },
            areaServed: ['تهران', 'شهریار', 'ایران'],
          },
          ...(service.faq && service.faq.length > 0
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: service.faq.map((f) => ({
                    '@type': 'Question',
                    name: f.q,
                    acceptedAnswer: { '@type': 'Answer', text: f.a },
                  })),
                },
              ]
            : []),
        ]
      : undefined,
  });

  if (!service) {
    return <NotFoundPage />;
  }

  const isVirtualTour = service.slug === 'virtual-tour-360';
  const isPhotography = service.slug === 'photography';
  const isFilmmaking = service.slug === 'filmmaking';
  const relatedPortfolio = portfolio
    .filter((p) =>
      p.servicesUsed.some((u) => u.includes(service.title.slice(0, 8))) ||
      (isVirtualTour && p.categorySlug === 'virtual-tour-360') ||
      (service.slug === 'web-design' && p.categorySlug === 'web-design') ||
      (isFilmmaking && p.categorySlug === 'video-reels'),
    )
    .slice(0, 3);
  const sampleTour = virtualTours[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <Breadcrumbs
        items={[
          { label: 'خدمات', to: '/services' },
          { label: service.title },
        ]}
      />

      {/* Hero Header */}
      <header className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1.5 text-xs text-[#C5A46D]">
            <ServiceIcon name={service.iconName} className="w-4 h-4" />
            <span className="font-latin" dir="ltr">
              {service.englishTitle}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold leading-snug text-[#F5F3EF] sm:text-5xl">
            {service.title}
          </h1>
          <p className="text-base leading-8 text-[#99999F]">{service.fullDesc}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#service-order-form"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D]"
            >
              <span>{isVirtualTour ? 'مشاوره تور مجازی در واتساپ' : 'مشاوره و ارسال پیام در واتساپ'}</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </a>
            <Link
              to="/portfolio"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#29292E] bg-[#151519] px-6 py-3 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
            >
              <span>مشاهده نمونه‌کارهای مرتبط</span>
            </Link>
          </div>
          <QuickContactActions
            compact
            message={`سلام استودیو حسین نفریه، درباره خدمت «${service.title}» مشاوره می‌خواهم.`}
            className="pt-1"
          />
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519]">
            <img
              src={resolveAssetPath(service.coverImage)}
              alt={service.title}
              width={800}
              height={540}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* Specialized Types / Deliverables */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#29292E] bg-[#151519] p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#F5F3EF]">زیرشاخه‌ها و حوزه‌های اجرا</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(service.types || []).map((t) => (
              <div key={t.title} className="rounded-xl border border-[#29292E] bg-[#0B0B0D] p-4 space-y-1.5">
                <h3 className="text-sm font-bold text-[#C5A46D]">{t.title}</h3>
                <p className="text-xs leading-6 text-[#99999F]">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#29292E] bg-[#151519] p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#F5F3EF]">خروجی‌ها و استانداردهای تحویل</h2>
          <ul className="space-y-3">
            {service.features.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm text-[#F5F3EF]/90">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-[#29292E] pt-4 space-y-2">
            <p className="text-xs font-semibold text-[#C5A46D]">فایل‌های نهایی تحویلی:</p>
            <ul className="space-y-1.5 text-xs text-[#99999F]">
              {service.deliverables.map((d) => (
                <li key={d}>• {d}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-[#F5F3EF]">مراحل طراحی و اجرای پروژه</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {service.processSteps.map((step) => (
            <div key={step.title} className="rounded-2xl border border-[#29292E] bg-[#151519] p-5 space-y-2">
              <Layers className="w-5 h-5 text-[#C5A46D]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#F5F3EF]">{step.title}</h3>
              <p className="text-xs sm:text-sm leading-6 text-[#99999F]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Photography Before / After Interactive Comparison */}
      {isPhotography && <BeforeAfterComparisonDemo />}

      {/* Filmmaking Equipment Overview */}
      {isFilmmaking && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[#F5F3EF]">تجهیزات مورد استفاده در تصویربرداری</h2>
            <Link to="/equipment" className="text-sm text-[#C5A46D] hover:underline">
              مشاهده همه تجهیزات
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {equipment.slice(0, 3).map((eq) => (
              <div key={eq.id} className="rounded-2xl border border-[#29292E] bg-[#151519] p-5 space-y-2">
                <span className="text-xs text-[#C5A46D]">{eq.categoryLabel}</span>
                <h3 className="text-sm font-bold text-[#F5F3EF]">{eq.name}</h3>
                <p className="text-xs text-[#99999F] leading-6">{eq.usageSummary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Virtual Tour 360 Specific Applications & Live Interactive Viewer */}
      {isVirtualTour && (
        <section className="space-y-8">
          <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-[#C5A46D]">
              <Compass className="w-5 h-5" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#F5F3EF]">کاربردهای تور مجازی ۳۶۰ درجه</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {(service.applications || []).map((app) => (
                <div
                  key={app}
                  className="rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-3 text-center text-xs sm:text-sm font-medium text-[#F5F3EF]"
                >
                  {app}
                </div>
              ))}
            </div>
          </div>

          {sampleTour && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#F5F3EF]">
                    تجربه زنده نمونه تور مجازی واقعی ({sampleTour.scenes.length} صحنه)
                  </h2>
                  <p className="text-sm text-[#99999F] mt-1">
                    بین فضاهای محوطه، سالن و اتاق‌ها جابه‌جا شوید و عملکرد Hotspotها را آزمایش کنید.
                  </p>
                </div>
                <Link
                  to={`/virtual-tour/${sampleTour.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C5A46D] hover:underline"
                >
                  <span>باز کردن در صفحه اختصاصی تور</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
              <Suspense
                fallback={
                  <div className="h-[460px] rounded-2xl border border-[#29292E] bg-[#151519] grid place-items-center text-sm text-[#99999F]">
                    در حال آماده‌سازی نمایشگر ۳۶۰ درجه...
                  </div>
                }
              >
                <PanoramaViewer tour={sampleTour} heightClass="h-[420px] sm:h-[520px]" />
              </Suspense>
            </div>
          )}
        </section>
      )}

      {/* Related Portfolio */}
      {relatedPortfolio.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[#F5F3EF]">نمونه‌کارهای مرتبط</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedPortfolio.map((item) => (
              <Link
                key={item.id}
                to={`/portfolio/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors"
              >
                <img
                  src={resolveAssetPath(item.coverImage)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="h-44 w-full object-cover"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#C5A46D]">{item.categoryLabel}</span>
                    {item.isDemo && (
                      <span className="text-[10px] border border-[#29292E] px-2 py-0.5 rounded-full text-[#99999F]">
                        Demo
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[#F5F3EF] group-hover:text-[#C5A46D]">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {service.faq.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-[#F5F3EF]">پرسش‌های متداول</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {service.faq.map((f) => (
              <div key={f.q} className="rounded-2xl border border-[#29292E] bg-[#151519] p-5 space-y-2">
                <h3 className="text-sm font-bold text-[#F5F3EF]">{f.q}</h3>
                <p className="text-xs sm:text-sm leading-7 text-[#99999F]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Dedicated Inline Form */}
      <section id="service-order-form" className="pt-4">
        <ServiceOrderForm
          serviceSlug={service.slug}
          serviceTitle={service.title}
          isVirtualTour={isVirtualTour}
          source={isVirtualTour ? 'virtual_tour_form' : 'service_form'}
          heading={
            isVirtualTour
              ? 'ارسال پیام و درخواست مشاوره تور مجازی ۳۶۰ درجه در واتساپ'
              : `ارسال پیام و درخواست مشاوره برای ${service.title} در واتساپ`
          }
        />
      </section>
    </div>
  );
}
