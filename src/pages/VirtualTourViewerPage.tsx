import { lazy, Suspense } from 'react';
import { ArrowLeft, Compass, Layers, MapPin, Maximize } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuickContactActions } from '../components/QuickContactActions';
import { useStudio } from '../context/studioContextDef';
import { usePageSeo } from '../utils/seo';
import { NotFoundPage } from './NotFoundPage';

const PanoramaViewer = lazy(() =>
  import('../components/PanoramaViewer').then((m) => ({ default: m.PanoramaViewer })),
);

export function VirtualTourViewerPage() {
  const { slug } = useParams<{ slug: string }>();
  const { virtualTours } = useStudio();

  const tour = virtualTours.find((t) => t.slug === slug);

  usePageSeo({
    title: tour?.seoTitle || 'نمایشگر تور مجازی ۳۶۰ درجه | استودیو حسین نفریه',
    description: tour?.seoDescription || 'نمایشگر تعاملی تور مجازی ۳۶۰ درجه',
    path: `/virtual-tour/${slug || ''}`,
    image: tour?.coverImage,
    schema: tour
      ? {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: tour.title,
          description: tour.description,
          inLanguage: 'fa-IR',
          image: `https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/${tour.coverImage}`,
          creator: {
            '@type': 'Organization',
            name: 'استودیو حسین نفریه',
          },
        }
      : undefined,
  });

  if (!tour) {
    return <NotFoundPage />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs
        items={[
          { label: 'تور مجازی ۳۶۰', to: '/virtual-tour' },
          { label: tour.title },
        ]}
      />

      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3 py-1 text-xs text-[#C5A46D]">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tour.category}</span>
            </span>
            {tour.isDemo && (
              <span className="rounded-full border border-[#C5A46D]/50 bg-[#C5A46D]/10 px-3 py-1 text-xs text-[#C5A46D]">
                محیط آزمایشی (Demo)
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-[#F5F3EF] sm:text-4xl">{tour.title}</h1>
          <p className="text-sm sm:text-base text-[#99999F]">{tour.description}</p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-[#99999F]">
          {tour.location && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#29292E] bg-[#151519] px-3.5 py-2">
              <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
              {tour.location}
            </span>
          )}
          {tour.areaSqm && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#29292E] bg-[#151519] px-3.5 py-2">
              <Maximize className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
              {tour.areaSqm}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#29292E] bg-[#151519] px-3.5 py-2">
            <Layers className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
            {tour.scenes.length} صحنه
          </span>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="h-[520px] rounded-2xl border border-[#29292E] bg-[#151519] grid place-items-center text-sm text-[#99999F]">
            در حال بارگذاری نمایشگر تور ۳۶۰ درجه...
          </div>
        }
      >
        <PanoramaViewer tour={tour} />
      </Suspense>

      {/* Scene Breakdown & CTA */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#F5F3EF]">فهرست فضاها و نقاط تعاملی این تور</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {tour.scenes.map((sc, i) => (
              <div
                key={sc.id}
                className="rounded-xl border border-[#29292E] bg-[#0B0B0D] p-4 space-y-1.5"
              >
                <p className="text-sm font-bold text-[#C5A46D]">
                  {i + 1}. {sc.title}
                </p>
                <p className="text-xs text-[#99999F]">{sc.description}</p>
                <p className="text-[11px] text-[#F5F3EF]/70">
                  تعداد Hotspot: {sc.hotspots.length} نقطه تعاملی
                </p>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-[#C5A46D]/40 bg-[#151519] p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-[#F5F3EF]">مشاوره تور ۳۶۰ درجه مشابه</h2>
          <p className="text-sm leading-7 text-[#99999F]">
            می‌خواهید برای ملک، نمایشگاه، هتل یا مجموعه تجاری خود چنین تور مجازی اختصاصی بسازید؟ مستقیم پیام دهید یا تماس بگیرید:
          </p>
          <QuickContactActions
            compact
            message={`سلام استودیو حسین نفریه، برای اجرای تور مجازی ۳۶۰ مشابه «${tour.title}» درخواست مشاوره دارم.`}
          />
          <Link
            to="/virtual-tour"
            className="inline-flex items-center gap-1.5 text-xs text-[#C5A46D] hover:underline pt-1"
          >
            <span>بازگشت به گالری تورهای مجازی</span>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
