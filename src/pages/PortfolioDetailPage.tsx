import { useState } from 'react';
import { ArrowLeft, Compass, ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MediaLightboxDialog, type LightboxPayload } from '../components/MediaLightboxDialog';
import { QuickContactActions } from '../components/QuickContactActions';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';
import { NotFoundPage } from './NotFoundPage';

export function PortfolioDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { portfolio } = useStudio();
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);

  const project = portfolio.find((p) => p.slug === slug);

  usePageSeo({
    title: project?.seoTitle || 'جزئیات نمونه‌کار | استودیو حسین نفریه',
    description: project?.seoDescription || 'مشاهده جزئیات پروژه در استودیو حسین نفریه',
    path: `/portfolio/${slug || ''}`,
    image: project?.coverImage,
    schema: project
      ? {
          '@context': 'https://schema.org',
          '@type': project.videoEmbedUrl ? 'VideoObject' : 'CreativeWork',
          name: project.title,
          description: project.summary,
          inLanguage: 'fa-IR',
          ...(project.videoEmbedUrl
            ? {
                thumbnailUrl: `https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/${project.coverImage}`,
                embedUrl: project.videoEmbedUrl,
              }
            : {
                image: `https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2/${project.coverImage}`,
                ...(project.externalUrl ? { url: project.externalUrl } : {}),
              }),
          creator: {
            '@type': 'Organization',
            name: 'استودیو حسین نفریه',
          },
        }
      : undefined,
  });

  if (!project) {
    return <NotFoundPage />;
  }

  return (
    <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <Breadcrumbs
        items={[
          { label: 'نمونه‌کارها', to: '/portfolio' },
          { label: project.title },
        ]}
      />

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1 text-xs text-[#C5A46D]">
            {project.categoryLabel}
          </span>
          {project.isDemo && (
            <span className="rounded-full border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-3 py-1 text-xs text-[#C5A46D]">
              نمونه آزمایشی (Demo)
            </span>
          )}
          {project.projectYear && (
            <span className="text-xs text-[#99999F]">سال اجرا: {project.projectYear}</span>
          )}
        </div>

        <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">{project.title}</h1>
        <p className="text-base text-[#99999F]">{project.subtitle}</p>
      </header>

      {/* Main Preview Stage */}
      <div className="overflow-hidden rounded-3xl border border-[#29292E] bg-[#151519]">
        {project.videoEmbedUrl ? (
          <div className="aspect-video w-full bg-[#0B0B0D]">
            <iframe
              src={project.videoEmbedUrl}
              title={project.title}
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              setLightbox({
                title: project.title,
                subtitle: project.subtitle,
                kind: project.externalUrl ? 'website' : 'image',
                url: project.externalUrl || project.coverImage,
              })
            }
            className="group relative block w-full overflow-hidden text-right"
          >
            <img
              src={resolveAssetPath(project.coverImage)}
              alt={project.title}
              className={`aspect-video w-full object-cover ${project.externalUrl ? 'object-top' : 'object-center'} transition-transform duration-500 group-hover:scale-[1.02]`}
            />
            <span className="absolute bottom-4 left-4 rounded-lg border border-[#C5A46D]/60 bg-[#0B0B0D]/85 px-4 py-2 text-xs text-[#C5A46D]">
              بزرگ‌نمایی در Lightbox
            </span>
          </button>
        )}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#29292E] bg-[#151519] p-5">
        <div className="flex flex-wrap gap-3">
          {project.virtualTourSlug && (
            <Link
              to={`/virtual-tour/${project.virtualTourSlug}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D]"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>ورود به نمایشگر واقعی تور ۳۶۰ درجه</span>
            </Link>
          )}
          {project.externalUrl && (
            <a
              href={project.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#C5A46D]/50 bg-[#0B0B0D] px-5 py-2.5 text-sm text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D]"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>مشاهده وب‌سایت زنده</span>
            </a>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <QuickContactActions
            compact
            message={`سلام استودیو حسین نفریه، درباره اجرای پروژه‌ای مشابه «${project.title}» مشاوره می‌خواهم.`}
          />
          <Link
            to="/contact"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-2 text-xs text-[#99999F] hover:border-[#C5A46D] hover:text-[#F5F3EF]"
          >
            <span>صفحه تماس با ما</span>
          </Link>
        </div>
      </div>

      {/* Project Overview & Challenge / Solution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#F5F3EF]">توضیحات پروژه</h2>
            <p className="text-sm sm:text-base leading-8 text-[#99999F]">{project.summary}</p>
          </section>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <section className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-2">
              <h3 className="text-base font-bold text-[#C5A46D]">چالش پروژه</h3>
              <p className="text-sm leading-7 text-[#99999F]">{project.challenge}</p>
            </section>
            <section className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-2">
              <h3 className="text-base font-bold text-[#C5A46D]">راهکار اجرایی استودیو</h3>
              <p className="text-sm leading-7 text-[#99999F]">{project.solution}</p>
            </section>
          </div>
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-5 h-fit">
          <div>
            <p className="text-xs text-[#99999F]">کارفرما / عنوان پروژه</p>
            <p className="mt-1 text-sm font-semibold text-[#F5F3EF]">{project.clientName}</p>
          </div>
          <div className="border-t border-[#29292E] pt-4">
            <p className="text-xs text-[#99999F] mb-2">خدمات استفاده‌شده</p>
            <div className="flex flex-wrap gap-2">
              {project.servicesUsed.map((s) => (
                <span
                  key={s}
                  className="rounded-lg border border-[#29292E] bg-[#0B0B0D] px-3 py-1.5 text-xs text-[#F5F3EF]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="border-t border-[#29292E] pt-4">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-xs text-[#C5A46D] hover:underline"
            >
              <span>بازگشت به فهرست نمونه‌کارها</span>
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>

      {/* Extra Media Gallery */}
      {project.media.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#F5F3EF]">گالری و اسناد مرتبط پروژه</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {project.media.map((m) => (
              <div
                key={m.id}
                className="overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519]"
              >
                {m.mediaType === 'embed' ? (
                  <div className="aspect-[9/14] w-full bg-[#0B0B0D]">
                    <iframe
                      src={m.url}
                      title={m.caption || project.title}
                      loading="lazy"
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        title: m.caption || project.title,
                        kind: 'image',
                        url: m.url,
                      })
                    }
                    className="block w-full overflow-hidden text-right"
                  >
                    <img
                      src={resolveAssetPath(m.url)}
                      alt={m.altText}
                      loading="lazy"
                  decoding="async"
                      className="h-52 w-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </button>
                )}
                {m.caption && <p className="p-3.5 text-xs text-[#99999F]">{m.caption}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      <MediaLightboxDialog item={lightbox} onClose={() => setLightbox(null)} />
    </article>
  );
}
