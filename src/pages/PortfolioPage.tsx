import { useMemo, useState } from 'react';
import { ArrowLeft, Compass, ExternalLink, Play, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MediaLightboxDialog, type LightboxPayload } from '../components/MediaLightboxDialog';
import { useStudio } from '../context/studioContextDef';
import type { PortfolioCategorySlug } from '../types/studio';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';

const VISIBLE_PORTFOLIO_TABS: Array<{ slug: Exclude<PortfolioCategorySlug, 'all'>; label: string }> = [
  { slug: 'video-reels', label: 'ویدئو و ریلز' },
  { slug: 'web-design', label: 'طراحی وب‌سایت' },
  { slug: 'virtual-tour-360', label: 'تور مجازی ۳۶۰ درجه' },
];

export function PortfolioPage() {
  const { portfolio } = useStudio();
  const [selectedCat, setSelectedCat] = useState<Exclude<PortfolioCategorySlug, 'all'>>('video-reels');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);

  usePageSeo({
    title: 'نمونه‌کارها | استودیو حسین نفریه',
    description:
      'آرشیو نمونه‌کارهای ویدئو و ریلز، طراحی وب‌سایت و تور مجازی ۳۶۰ درجه در استودیو حسین نفریه.',
    path: '/portfolio',
  });

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return portfolio.filter((item) => {
      const catOk =
        selectedCat === 'video-reels'
          ? item.categorySlug === 'video-reels' ||
            (item.categorySlug === 'editing-grading' && Boolean(item.videoEmbedUrl))
          : item.categorySlug === selectedCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [portfolio, selectedCat, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs items={[{ label: 'نمونه‌کارها' }]} />

      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-[#C5A46D]">گالری پروژه‌ها</p>
          <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">
            نمونه‌کارهای استودیو حسین نفریه
          </h1>
          <p className="text-sm sm:text-base leading-8 text-[#99999F]">
            مجموعه آثار واقعی استودیو در کنار نمونه‌های آزمایشی (Demo) برای بررسی ساختار نمایش هر دسته.
          </p>
        </div>

        <div role="search" className="w-full lg:w-80">
          <label htmlFor="portfolio-search" className="visually-hidden">
            جستجو در نمونه‌کارها
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#99999F]"
              aria-hidden="true"
            />
            <input
              id="portfolio-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی پروژه، موضوع یا دسته..."
              className="min-h-12 w-full rounded-xl border border-[#29292E] bg-[#151519] pr-10 pl-4 text-sm text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
            />
          </div>
        </div>
      </header>

      {/* Accessible Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="فیلتر دسته‌بندی نمونه‌کارها"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2 snap-x"
      >
        {VISIBLE_PORTFOLIO_TABS.map((cat) => {
          const isSelected = selectedCat === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCat(cat.slug)}
              className={`shrink-0 snap-start min-h-11 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                isSelected
                  ? 'bg-[#C5A46D] text-[#0B0B0D] font-semibold'
                  : 'border border-[#29292E] bg-[#151519] text-[#F5F3EF] hover:border-[#C5A46D]/60'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Portfolio Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#F5F3EF]">پروژه‌ای با این مشخصات یافت نشد.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('video-reels');
              setSearchQuery('');
            }}
            className="rounded-lg border border-[#C5A46D]/50 px-4 py-2 text-xs text-[#C5A46D]"
          >
            نمایش ویدئوها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors"
            >
              <div className="relative h-56 overflow-hidden bg-[#0B0B0D]">
                <img
                  src={resolveAssetPath(item.coverImage)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover ${item.externalUrl ? 'object-top' : 'object-center'} opacity-95 transition-transform duration-500 group-hover:scale-105`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151519] via-transparent to-[#0B0B0D]/30" />

                <div className="absolute top-3 right-3 flex flex-wrap gap-2">
                  <span className="rounded-full border border-[#29292E] bg-[#0B0B0D]/85 px-3 py-1 text-xs text-[#F5F3EF]">
                    {item.categoryLabel}
                  </span>
                  {item.isDemo && (
                    <span className="rounded-full border border-[#C5A46D]/50 bg-[#0B0B0D]/90 px-2.5 py-1 text-[11px] font-medium text-[#C5A46D]">
                      نمونه آزمایشی Demo
                    </span>
                  )}
                </div>

                <div className="absolute bottom-3 left-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        title: item.title,
                        subtitle: item.subtitle,
                        kind: item.videoEmbedUrl
                          ? 'embed'
                          : item.externalUrl
                            ? 'website'
                            : 'image',
                        url: item.videoEmbedUrl || item.externalUrl || item.coverImage,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5A46D]/60 bg-[#0B0B0D]/90 px-3 py-1.5 text-xs font-medium text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D] transition-colors"
                  >
                    {item.videoEmbedUrl ? (
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : item.externalUrl ? (
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : null}
                    <span>پیش‌نمایش</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-[#F5F3EF] group-hover:text-[#C5A46D] transition-colors">
                    <Link to={`/portfolio/${item.slug}`}>{item.title}</Link>
                  </h2>
                  <p className="mt-1.5 text-sm text-[#99999F]">{item.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#29292E] pt-3.5 text-xs">
                  <Link
                    to={`/portfolio/${item.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#C5A46D] hover:underline"
                  >
                    <span>مشاهده جزئیات پروژه</span>
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>

                  {item.virtualTourSlug && (
                    <Link
                      to={`/virtual-tour/${item.virtualTourSlug}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C5A46D]/40 px-2.5 py-1 text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D]"
                    >
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>ورود به نمایشگر ۳۶۰</span>
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <MediaLightboxDialog item={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
