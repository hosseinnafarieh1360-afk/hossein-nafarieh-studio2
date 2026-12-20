import { ArrowLeft, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ServiceIcon } from '../components/IconResolver';
import { Reveal } from '../components/Reveal';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';

export function ServicesPage() {
  const { services } = useStudio();

  usePageSeo({
    title: 'خدمات استودیو حسین نفریه | تصویربرداری، عکاسی، تدوین، تور ۳۶۰ و طراحی وب',
    description:
      'معرفی کامل ۷ خدمت تخصصی استودیو حسین نفریه: تصویربرداری تبلیغاتی، عکاسی صنعتی، تدوین و اصلاح رنگ، تولید محتوای اینستاگرام، طراحی گیمینگ، طراحی وب‌سایت و تور مجازی ۳۶۰ درجه.',
    path: '/services',
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'خدمات استودیو' }]} />

      <header className="max-w-3xl space-y-4 mb-12">
        <p className="text-xs font-medium text-[#C5A46D]">خدمات تخصصی استودیو</p>
        <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">
          راهکارهای جامع تولید محتوای بصری و هویت دیجیتال
        </h1>
        <p className="text-base leading-8 text-[#99999F]">
          هر خدمت در استودیو حسین نفریه به‌صورت تخصصی و قابل سفارشی‌سازی بر اساس نیاز برند، بودجه و اهداف بازاریابی شما طراحی و اجرا می‌شود.
        </p>
      </header>

      <div className="space-y-8">
        {services.map((srv, idx) => (
          <Reveal key={srv.id} delay={idx * 0.04}>
            <article className="overflow-hidden rounded-3xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/50 transition-colors">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="relative min-h-[240px] lg:col-span-4 bg-[#0B0B0D]">
                  <img
                    src={resolveAssetPath(srv.coverImage)}
                    alt={srv.title}
                    loading="lazy"
                  decoding="async"
                    className="h-full w-full object-cover opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151519] via-transparent to-transparent lg:bg-gradient-to-l" />
                  <div className="absolute top-4 right-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C5A46D]/50 bg-[#0B0B0D]/90 text-[#C5A46D]">
                    <ServiceIcon name={srv.iconName} className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-6 sm:p-8 lg:col-span-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-latin text-xs text-[#C5A46D]" dir="ltr">
                        {srv.englishTitle}
                      </span>
                      <span className="font-latin text-xs text-[#99999F]" dir="ltr">
                        0{idx + 1}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-[#F5F3EF]">{srv.title}</h2>
                    <p className="text-sm sm:text-base leading-8 text-[#99999F]">{srv.fullDesc}</p>

                    <ul className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
                      {srv.features.slice(0, 4).map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm text-[#F5F3EF]/90">
                          <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-[#29292E] pt-5">
                    <Link
                      to={`/services/${srv.slug}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
                    >
                      <span>مشاهده جزئیات کامل</span>
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/services/${srv.slug}#service-order-form`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#29292E] bg-[#1D1D22] px-5 py-2.5 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
                    >
                      <span>مشاوره، واتساپ و تلگرام</span>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
