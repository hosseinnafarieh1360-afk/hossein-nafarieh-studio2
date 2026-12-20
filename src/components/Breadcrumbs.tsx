import { useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_BASE_URL } from '../utils/seo';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  useEffect(() => {
    const id = 'hns-breadcrumb-schema';
    const existing = document.getElementById(id);
    if (existing) existing.remove();

    const itemListElement = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'صفحه اصلی',
        item: `${SITE_BASE_URL}/`,
      },
      ...items.map((item, idx) => {
        const entry: Record<string, unknown> = {
          '@type': 'ListItem',
          position: idx + 2,
          name: item.label,
        };
        if (item.to) {
          const clean = item.to.startsWith('/') ? item.to : `/${item.to}`;
          entry.item = `${SITE_BASE_URL}${clean}`;
        }
        return entry;
      }),
    ];

    const script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement,
    });
    document.head.appendChild(script);

    return () => {
      const node = document.getElementById(id);
      if (node) node.remove();
    };
  }, [items]);

  return (
    <nav aria-label="مسیر صفحه" className="mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#99999F]">
        <li>
          <Link to="/" className="hover:text-[#C5A46D] transition-colors">
            صفحه اصلی
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-2">
              <ChevronLeft className="w-3.5 h-3.5 text-[#C5A46D]/60" aria-hidden="true" />
              {item.to && !isLast ? (
                <Link to={item.to} className="hover:text-[#C5A46D] transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className="text-[#F5F3EF]" aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
