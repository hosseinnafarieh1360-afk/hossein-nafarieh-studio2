import { useMemo, useState } from 'react';
import { Check, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuickContactActions } from '../components/QuickContactActions';
import { EQUIPMENT_CATEGORIES } from '../data/seedData';
import { useStudio } from '../context/studioContextDef';
import type { EquipmentCategorySlug } from '../types/studio';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';

export function EquipmentPage() {
  const { equipment } = useStudio();
  const [selectedCat, setSelectedCat] = useState<EquipmentCategorySlug>('all');

  usePageSeo({
    title: 'تجهیزات و زیرساخت فنی | استودیو حسین نفریه',
    description:
      'معرفی زیرساخت سخت‌افزاری، دوربین‌ها، لنزها، نورپردازی، صدابرداری، ایستگاه‌های تدوین و تجهیزات تصویربرداری ۳۶۰ درجه در استودیو حسین نفریه.',
    path: '/equipment',
  });

  const filtered = useMemo(() => {
    if (selectedCat === 'all') return equipment;
    return equipment.filter((item) => item.categorySlug === selectedCat);
  }, [equipment, selectedCat]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs items={[{ label: 'تجهیزات استودیو' }]} />

      <header className="max-w-3xl space-y-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1 text-xs text-[#C5A46D]">
          <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Technical Infrastructure</span>
        </span>
        <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">
          تجهیزات و زیرساخت فنی استودیو
        </h1>
        <p className="text-sm sm:text-base leading-8 text-[#99999F]">
          استاندارد سخت‌افزاری استودیو حسین نفریه بر پایه قابلیت‌های تأییدشده تصویربرداری 4K/6K، نورپردازی با شاخص رنگ دقیق، صدابرداری شفاف و سیستم‌های تصویربرداری کروی ۳۶۰ درجه استوار است.
        </p>
      </header>

      {/* Category Filter */}
      <div
        role="tablist"
        aria-label="دسته‌بندی تجهیزات استودیو"
        className="flex items-center gap-2 overflow-x-auto pb-2"
      >
        {EQUIPMENT_CATEGORIES.map((cat) => (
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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] sm:flex-row"
          >
            <div className="sm:w-48 shrink-0 bg-[#0B0B0D]">
              <img
                src={resolveAssetPath(item.imageUrl)}
                alt={item.name}
                loading="lazy"
                  decoding="async"
                className="h-48 w-full object-cover sm:h-full opacity-85"
              />
            </div>

            <div className="flex-1 p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#C5A46D]">{item.categoryLabel}</span>
                {item.isVerified && (
                  <span className="rounded-full border border-[#29292E] bg-[#0B0B0D] px-2.5 py-0.5 text-[11px] text-[#99999F]">
                    تأییدشده استودیو
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#F5F3EF]">{item.name}</h2>
                {item.model && <p className="text-xs text-[#C5A46D]/90 mt-0.5">{item.model}</p>}
              </div>

              <p className="text-xs sm:text-sm leading-6 text-[#99999F]">{item.description}</p>

              <div className="pt-1 space-y-1.5">
                <p className="text-xs font-semibold text-[#F5F3EF]">مشخصات و قابلیت‌ها:</p>
                <ul className="space-y-1">
                  {item.specs.map((sp) => (
                    <li key={sp} className="flex items-start gap-2 text-xs text-[#99999F]">
                      <Check className="w-3.5 h-3.5 text-[#C5A46D] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{sp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="border-t border-[#29292E] pt-3 text-xs text-[#F5F3EF]/85">
                <span className="text-[#C5A46D]">کاربرد: </span>
                {item.usageSummary}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#99999F]">
          نیاز به مشاوره برای انتخاب پکیج تصویربرداری متناسب با پروژه خود دارید؟
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <QuickContactActions
            compact
            message="سلام استودیو حسین نفریه، درباره تجهیزات و پکیج تصویربرداری مناسب پروژه‌ام مشاوره می‌خواهم."
          />
          <Link
            to="/contact"
            className="rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-2 text-xs text-[#99999F] hover:border-[#C5A46D] hover:text-[#F5F3EF]"
          >
            صفحه تماس با ما
          </Link>
        </div>
      </div>
    </div>
  );
}
