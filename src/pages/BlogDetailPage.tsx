import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuickContactActions } from '../components/QuickContactActions';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';
import { NotFoundPage } from './NotFoundPage';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { articles } = useStudio();

  const article = articles.find((a) => a.slug === slug);

  usePageSeo({
    title: article?.seoTitle || 'مقاله مجله استودیو حسین نفریه',
    description: article?.seoDescription || 'مجله آموزشی استودیو حسین نفریه',
    path: `/blog/${slug || ''}`,
    type: 'article',
    image: article?.coverImage,
    publishedTime: article?.publishedAt,
    schema: article
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.excerpt,
          inLanguage: 'fa-IR',
          image: `https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/${article.coverImage}`,
          author: { '@type': 'Person', name: article.authorName },
          publisher: {
            '@type': 'Organization',
            name: 'استودیو حسین نفریه',
            logo: {
              '@type': 'ImageObject',
              url: 'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/assets/hossein-logo.png',
            },
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/blog/${article.slug}`,
          },
          datePublished: article.publishedAt,
        }
      : undefined,
  });

  if (!article) {
    return <NotFoundPage />;
  }

  const related = articles
    .filter((a) => a.id !== article.id)
    .sort((a, b) => (a.categorySlug === article.categorySlug ? -1 : b.categorySlug === article.categorySlug ? 1 : 0))
    .slice(0, 3);

  const blocks = article.content.split('\n\n');

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs
        items={[
          { label: 'مجله', to: '/blog' },
          { label: article.title },
        ]}
      />

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1 text-[#C5A46D]">
            {article.categoryLabel}
          </span>
          {article.isDemo && (
            <span className="rounded-full border border-[#29292E] px-3 py-1 text-[#99999F]">
              مقاله نمونه (Demo)
            </span>
          )}
        </div>

        <h1 className="text-2xl font-extrabold leading-snug text-[#F5F3EF] sm:text-4xl">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-[#99999F] pt-1">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
            {article.authorName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
            <time dateTime={article.publishedAt}>
              {new Date(article.publishedAt).toLocaleDateString('fa-IR')}
            </time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
            {article.readingTimeMin} دقیقه مطالعه
          </span>
        </div>
      </header>

      <div className="overflow-hidden rounded-3xl border border-[#29292E] bg-[#151519]">
        <img
          src={resolveAssetPath(article.coverImage)}
          alt={article.title}
          className="aspect-video w-full object-cover"
        />
      </div>

      <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 sm:p-10 space-y-5">
        <p className="text-base sm:text-lg font-medium leading-8 text-[#F5F3EF] border-r-2 border-[#C5A46D] pr-4">
          {article.excerpt}
        </p>

        <div className="space-y-5 text-sm sm:text-base leading-8 text-[#F5F3EF]/85">
          {blocks.map((block, i) => {
            if (block.startsWith('## ')) {
              return (
                <h2 key={i} className="text-xl font-bold text-[#C5A46D] pt-3">
                  {block.replace(/^##\s+/, '')}
                </h2>
              );
            }
            if (block.startsWith('- ')) {
              const items = block.split('\n').map((l) => l.replace(/^-\s+/, ''));
              return (
                <ul key={i} className="space-y-2 pr-4 list-disc text-[#99999F]">
                  {items.map((it, idx) => (
                    <li key={idx}>{it}</li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={i} className="text-[#99999F] leading-8">
                {block}
              </p>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-2xl border border-[#C5A46D]/40 bg-[#151519] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#F5F3EF]">نیاز به مشاوره تخصصی در این زمینه دارید؟</h2>
          <p className="text-xs sm:text-sm text-[#99999F] mt-1">
            با تیم استودیو حسین نفریه در تماس باشید یا سفارش پروژه خود را ثبت کنید.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <QuickContactActions
            compact
            message={`سلام استودیو حسین نفریه، پس از مطالعه مقاله «${article.title}» درباره پروژه‌ام مشاوره می‌خواهم.`}
          />
          <Link
            to="/contact"
            className="rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-2 text-xs text-[#99999F] hover:border-[#C5A46D] hover:text-[#F5F3EF]"
          >
            صفحه تماس با ما
          </Link>
        </div>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="space-y-5 pt-4">
          <h2 className="text-xl font-bold text-[#F5F3EF]">مقالات مرتبط</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.id}
                to={`/blog/${rel.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors"
              >
                <img
                  src={resolveAssetPath(rel.coverImage)}
                  alt={rel.title}
                  loading="lazy"
                  decoding="async"
                  className="h-36 w-full object-cover"
                />
                <div className="p-4 space-y-2">
                  <span className="text-[11px] text-[#C5A46D]">{rel.categoryLabel}</span>
                  <h3 className="text-sm font-bold text-[#F5F3EF] group-hover:text-[#C5A46D]">
                    {rel.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs text-[#99999F]">
                    مطالعه <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
