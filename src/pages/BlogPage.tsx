import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Clock, Search, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ARTICLE_CATEGORIES } from '../data/seedData';
import { useStudio } from '../context/studioContextDef';
import type { ArticleCategorySlug } from '../types/studio';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';

export function BlogPage() {
  const { articles } = useStudio();
  const [selectedCat, setSelectedCat] = useState<ArticleCategorySlug>('all');
  const [searchQuery, setSearchQuery] = useState('');

  usePageSeo({
    title: 'مجله و مقالات آموزشی | استودیو حسین نفریه',
    description:
      'مقالات تخصصی آموزش عکاسی، تصویربرداری، تدوین، تولید محتوا، تور مجازی ۳۶۰ درجه، طراحی گرافیک و طراحی وب در مجله استودیو حسین نفریه.',
    path: '/blog',
  });

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const catOk = selectedCat === 'all' || a.categorySlug === selectedCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [articles, selectedCat, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs items={[{ label: 'مجله و مقالات' }]} />

      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1 text-xs text-[#C5A46D]">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Studio Journal</span>
          </span>
          <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">
            مجله تخصصی تصویرسازی، تدوین و هویت دیجیتال
          </h1>
          <p className="text-sm sm:text-base leading-8 text-[#99999F]">
            مقالات و راهنماهای کاربردی برای برندها و علاقه‌مندان به عکاسی، تصویربرداری، تدوین و تورهای مجازی.
          </p>
        </div>

        <div role="search" className="w-full lg:w-80">
          <label htmlFor="blog-search" className="visually-hidden">
            جستجو در مقالات
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#99999F]"
              aria-hidden="true"
            />
            <input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی عنوان مقاله..."
              className="min-h-12 w-full rounded-xl border border-[#29292E] bg-[#151519] pr-10 pl-4 text-sm text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
            />
          </div>
        </div>
      </header>

      {/* Categories */}
      <div
        role="tablist"
        aria-label="دسته‌بندی مقالات"
        className="flex items-center gap-2 overflow-x-auto pb-2"
      >
        {ARTICLE_CATEGORIES.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            role="tab"
            aria-selected={selectedCat === cat.slug}
            onClick={() => setSelectedCat(cat.slug)}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
              selectedCat === cat.slug
                ? 'bg-[#C5A46D] text-[#0B0B0D] font-semibold'
                : 'border border-[#29292E] bg-[#151519] text-[#F5F3EF] hover:border-[#C5A46D]/60'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-10 text-center text-sm text-[#99999F]">
          مقاله‌ای در این دسته یا با این عبارت یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((art) => (
            <article
              key={art.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors"
            >
              <Link to={`/blog/${art.slug}`} className="relative h-52 overflow-hidden bg-[#0B0B0D]">
                <img
                  src={resolveAssetPath(art.coverImage)}
                  alt={art.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className="rounded-full border border-[#29292E] bg-[#0B0B0D]/85 px-3 py-1 text-xs text-[#C5A46D]">
                    {art.categoryLabel}
                  </span>
                  {art.isDemo && (
                    <span className="rounded-full border border-[#29292E] bg-[#0B0B0D]/85 px-2.5 py-1 text-[10px] text-[#99999F]">
                      Demo
                    </span>
                  )}
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-4 text-xs text-[#99999F]">
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                      {art.authorName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                      {art.readingTimeMin} دقیقه مطالعه
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold leading-snug text-[#F5F3EF] group-hover:text-[#C5A46D] transition-colors">
                    <Link to={`/blog/${art.slug}`}>{art.title}</Link>
                  </h2>
                  <p className="text-xs sm:text-sm leading-7 text-[#99999F]">{art.excerpt}</p>
                </div>

                <div className="flex items-center justify-between border-t border-[#29292E] pt-3 text-xs">
                  <time dateTime={art.publishedAt} className="text-[#99999F]">
                    {new Date(art.publishedAt).toLocaleDateString('fa-IR')}
                  </time>
                  <Link
                    to={`/blog/${art.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#C5A46D] hover:underline"
                  >
                    <span>مطالعه مقاله</span>
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
