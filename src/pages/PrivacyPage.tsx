import { Shield } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { usePageSeo } from '../utils/seo';

export function PrivacyPage() {
  usePageSeo({
    title: 'حریم خصوصی و شرایط استفاده | استودیو حسین نفریه',
    description:
      'سیاست‌های حفظ حریم خصوصی، امنیت داده‌های مشتریان، فایل‌های مرجع و حقوق مالکیت معنوی آثار در استودیو حسین نفریه.',
    path: '/privacy',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumbs items={[{ label: 'حریم خصوصی' }]} />

      <header className="space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/40 bg-[#151519] px-3.5 py-1 text-xs text-[#C5A46D]">
          <Shield className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Privacy & Data Security</span>
        </span>
        <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">
          حریم خصوصی و حفاظت از اطلاعات مشتریان
        </h1>
      </header>

      <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 sm:p-10 space-y-6 text-sm sm:text-base leading-8 text-[#99999F]">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#F5F3EF]">۱. جمع‌آوری و استفاده از اطلاعات</h2>
          <p>
            اطلاعاتی که هنگام ثبت سفارش یا درخواست مشاوره وارد می‌کنید (شامل نام، شماره تماس، نام برند، توضیحات پروژه و فایل‌های مرجع) صرفاً برای بررسی فنی پروژه، تماس با شما و ارائه خدمات استودیو حسین نفریه استفاده می‌شود.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#F5F3EF]">۲. امنیت پایگاه داده و فایل‌های مرجع</h2>
          <p>
            تمامی داده‌های سفارش و فایل‌های ارسالی تحت قوانین کنترل دسترسی سطح سطر (Row Level Security) در زیرساخت امن نگهداری می‌شوند و هیچ کاربر عادی یا شخص ثالثی امکان مشاهده اطلاعات تماس و فایل‌های مشتریان را ندارد.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#F5F3EF]">۳. محرمانگی پروژه‌ها و مالکیت آثار</h2>
          <p>
            انتشار نمونه‌کارها در گالری وب‌سایت یا شبکه‌های اجتماعی استودیو تنها با رضایت کارفرما انجام می‌شود. همچنین تمام حقوق مادی و معنوی طراحی‌ها، کدها و محتوای اختصاصی استودیو برای «استودیو حسین نفریه» محفوظ است.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#F5F3EF]">۴. درخواست حذف یا ویرایش اطلاعات</h2>
          <p>
            کارفرمایان گرامی در هر زمان می‌توانند برای به‌روزرسانی یا حذف اطلاعات و فایل‌های مرجع پروژه خود از طریق شماره تماس <bdi dir="ltr">09192627119</bdi> با مدیریت استودیو هماهنگی نمایند.
          </p>
        </section>
      </div>
    </div>
  );
}
