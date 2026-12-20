import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageSeo } from '../utils/seo';

export function NotFoundPage() {
  usePageSeo({
    title: 'صفحه مورد نظر یافت نشد (۴۰۴) | استودیو حسین نفریه',
    description: 'صفحه درخواستی شما در وب‌سایت استودیو حسین نفریه یافت نشد.',
  });

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center space-y-6">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C5A46D]/40 bg-[#151519] text-[#C5A46D]">
        <Compass className="w-8 h-8" aria-hidden="true" />
      </div>
      <p className="font-latin text-sm tracking-[0.25em] text-[#C5A46D]" dir="ltr">
        ERROR 404
      </p>
      <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-5xl">
        صفحه مورد نظر یافت نشد
      </h1>
      <p className="max-w-lg text-sm sm:text-base leading-8 text-[#99999F]">
        نشانی واردشده تغییر کرده یا در حال حاضر در دسترس نیست. می‌توانید به صفحه اصلی بازگردید یا نمونه‌کارها و تورهای مجازی ۳۶۰ درجه را مشاهده کنید.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D]"
        >
          <span>بازگشت به صفحه اصلی</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          to="/portfolio"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#29292E] bg-[#151519] px-6 py-3 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
        >
          <span>مشاهده نمونه‌کارها</span>
        </Link>
      </div>
    </div>
  );
}
