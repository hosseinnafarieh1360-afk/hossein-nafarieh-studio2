import { useMemo, useState } from 'react';
import { ArrowLeft, Compass, Layers, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ServiceOrderForm } from '../components/ServiceOrderForm';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';

const TOUR_APPLICATIONS = [
  'املاک و باغ‌ویلا',
  'هتل‌ها و اقامتگاه‌ها',
  'رستوران‌ها و کافه‌ها',
  'نمایشگاه‌ها',
  'فروشگاه‌ها و شوروم‌ها',
  'دفاتر اداری و تجاری',
  'مراکز آموزشی',
  'فضاهای گردشگری',
];

export function VirtualTourPage() {
  const { virtualTours } = useStudio();
  const [selectedCategory, setSelectedCategory] = useState<string>('همه');

  usePageSeo({
    title: 'تور مجازی ۳۶۰ درجه تعاملی | استودیو حسین نفریه',
    description:
      'مشاهده تورهای مجازی ۳۶۰ درجه واقعی و چندصحنه‌ای استودیو حسین نفریه برای املاک، هتل‌ها، رستوران‌ها، نمایشگاه‌ها و فضاهای تجاری.',
    path: '/virtual-tour',
  });

  const categories = useMemo(() => {
    const unique = Array.from(new Set(virtualTours.map((t) => t.category).filter(Boolean)));
    return ['همه', ...unique];
  }, [virtualTours]);

  const filteredTours = useMemo(() => {
    if (selectedCategory === 'همه') return virtualTours;
    return virtualTours.filter((t) => t.category === selectedCategory);
  }, [virtualTours, selectedCategory]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <Breadcrumbs items={[{ label: 'تور مجازی ۳۶۰ درجه' }]} />

      <header className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1 text-xs text-[#C5A46D]">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>360° Interactive Virtual Tours</span>
          </span>
          <h1 className="text-3xl font-extrabold leading-snug text-[#F5F3EF] sm:text-5xl">
            فضا را از نزدیک تجربه کنید؛ حتی از فاصله دور.
          </h1>
          <p className="text-base leading-8 text-[#99999F]">
            تور مجازی ۳۶۰ درجه با تصویربرداری پانورامای واقعی Equirectangular و سیستم چندصحنه‌ای (Multi-Scene) به مشتریان شما امکان می‌دهد بدون محدودیت زمانی و مکانی، در فضا قدم بزنند و نقاط تعاملی (Hotspot) را بررسی کنند.
          </p>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#F5F3EF]">کاربردهای اصلی تور ۳۶۰ درجه</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {TOUR_APPLICATIONS.map((app) => (
              <div
                key={app}
                className="rounded-lg border border-[#29292E] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F5F3EF]/90"
              >
                • {app}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Category Filter */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-[#F5F3EF]">تورهای مجازی منتخب و آزمایشی</h2>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="دسته‌بندی تورهای مجازی">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#C5A46D] text-[#0B0B0D] font-semibold'
                    : 'border border-[#29292E] bg-[#151519] text-[#F5F3EF] hover:border-[#C5A46D]/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredTours.map((tour) => (
            <article
              key={tour.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors"
            >
              <div className="relative h-64 overflow-hidden bg-[#0B0B0D]">
                <img
                  src={resolveAssetPath(tour.coverImage)}
                  alt={tour.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151519] via-transparent to-[#0B0B0D]/40" />

                <div className="absolute top-4 right-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-[#29292E] bg-[#0B0B0D]/90 px-3 py-1 text-xs text-[#F5F3EF]">
                    {tour.category}
                  </span>
                  {tour.isDemo ? (
                    <span className="rounded-full border border-[#C5A46D]/50 bg-[#0B0B0D]/90 px-3 py-1 text-xs text-[#C5A46D]">
                      محیط آزمایشی (Demo)
                    </span>
                  ) : (
                    <span className="rounded-full border border-emerald-500/40 bg-[#0B0B0D]/90 px-3 py-1 text-xs text-emerald-300">
                      پانورامای واقعی ۳۶۰°
                    </span>
                  )}
                </div>

                <div className="absolute bottom-4 right-4 flex items-center gap-3 text-xs text-[#F5F3EF]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#0B0B0D]/80 px-2.5 py-1">
                    <Layers className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                    {tour.scenes.length} صحنه
                  </span>
                  {tour.location && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#0B0B0D]/80 px-2.5 py-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                      {tour.location}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[#F5F3EF] group-hover:text-[#C5A46D] transition-colors">
                    {tour.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#99999F]">{tour.description}</p>
                </div>

                <div className="flex items-center justify-between border-t border-[#29292E] pt-4">
                  <Link
                    to={`/virtual-tour/${tour.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
                  >
                    <span>مشاهده تور ۳۶۰ درجه</span>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  {tour.areaSqm && <span className="text-xs text-[#99999F]">{tour.areaSqm}</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Dedicated Virtual Tour Order Form */}
      <section className="pt-4">
        <ServiceOrderForm
          serviceSlug="virtual-tour-360"
          serviceTitle="طراحی و اجرای تور مجازی ۳۶۰ درجه"
          isVirtualTour
          source="virtual_tour_form"
          heading="ارسال پیام و درخواست مشاوره تور ۳۶۰ درجه در واتساپ"
        />
      </section>
    </div>
  );
}
