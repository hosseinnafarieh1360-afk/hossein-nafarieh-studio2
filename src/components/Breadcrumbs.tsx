import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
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
