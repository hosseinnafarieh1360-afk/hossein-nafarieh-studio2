import { ArrowLeft, Award, Camera, Compass, Film, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuickContactActions } from '../components/QuickContactActions';
import { Reveal } from '../components/Reveal';
import { resolveAssetPath } from '../utils/assetPath';
import { usePageSeo } from '../utils/seo';

const MILESTONES = [
  {
    era: 'اوایل دهه ۸۰',
    title: 'آغاز از انیمیشن‌سازی دیجیتال',
    desc: 'شروع فعالیت تخصصی با انیمیشن دیجیتال و شکل‌گیری درک عمیق از فرم، نور، رنگ، کادربندی و حرکت.',
  },
  {
    era: 'بیش از دو دهه',
    title: 'کارگردانی، تصویربرداری و عکاسی صنعتی',
    desc: 'اجرای بیش از ۱۰۰ پروژه موفق در تصویربرداری تبلیغاتی، تدوین سینمایی، اصلاح رنگ و عکاسی تخصصی محصولات و برندها.',
  },
  {
    era: '۸ سال اخیر تا امروز',
    title: 'تمرکز بر املاک، تور ۳۶۰ درجه و هویت دیجیتال',
    desc: 'توسعه راهکارهای یکپارچه برای باغ‌ویلاها، فضاهای تجاری و برندها شامل تور مجازی ۳۶۰ درجه، ریلز و وب‌سایت اختصاصی.',
  },
];

export function AboutPage() {
  usePageSeo({
    title: 'درباره استودیو حسین نفریه | بیش از ۲۰ سال تجربه تصویرسازی و طراحی دیجیتال',
    description:
      'آشنایی با مسیر حرفه‌ای حسین نفریه؛ تصویربردار، عکاس، تدوین‌گر و طراح وب با بیش از ۲۰ سال سابقه از انیمیشن دیجیتال تا تولید محتوای لوکس و تور مجازی ۳۶۰ درجه.',
    path: '/about',
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'درباره استودیو' }]} />

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] p-3 sticky top-28">
            <img
              src={resolveAssetPath('assets/hossein-portrait.jpg')}
              alt="حسین نفریه - بنیان‌گذار استودیو حسین نفریه"
              width={640}
              height={760}
              className="aspect-[4/5] w-full rounded-xl object-cover"
            />
            <div className="mt-4 flex items-center justify-between px-2">
              <div>
                <h2 className="text-lg font-bold text-[#F5F3EF]">حسین نفریه</h2>
                <p className="text-xs text-[#99999F]">مدیر و بنیان‌گذار استودیو</p>
              </div>
              <span className="rounded-full border border-[#C5A46D]/40 bg-[#0B0B0D] px-3 py-1 font-latin text-xs text-[#C5A46D]" dir="ltr">
                20+ YEARS
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-10">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#C5A46D]">درباره استودیو حسین نفریه</p>
            <h1 className="text-3xl font-extrabold leading-snug text-[#F5F3EF] sm:text-4xl">
              نگاهی فراتر از یک دوربین؛ پیوند هنر تصویر و هویت دیجیتال
            </h1>
            <p className="text-base leading-8 text-[#99999F]">
              حسین نفریه، تصویربردار، عکاس، تدوین‌گر و طراح وب با بیش از ۲۰ سال سابقه حرفه‌ای است. مسیر فعالیت حرفه‌ای او از انیمیشن‌سازی دیجیتال آغاز شده و امروز با ترکیب هنر، تکنولوژی و شناخت نیاز بازار، به کسب‌وکارها برای ساخت هویت بصری قدرتمند و رشد دیجیتال کمک می‌کند.
            </p>
            <p className="text-base leading-8 text-[#99999F]">
              فلسفه کاری استودیو بر این پایه بنا شده که هر برند و هر فضا شخصیت منحصربه‌فردی دارد؛ از این رو هیچ پروژه‌ای با الگوی تکراری اجرا نمی‌شود و تمام مراحل از ایده‌پردازی و تصویربرداری تا تدوین و حضور در وب به‌صورت یکپارچه مدیریت می‌گردد.
            </p>
          </div>

          <Reveal>
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#F5F3EF]">خط زمانی مسیر حرفه‌ای</h2>
              <div className="space-y-4">
                {MILESTONES.map((m) => (
                  <div
                    key={m.era}
                    className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-2"
                  >
                    <span className="inline-block text-xs font-semibold text-[#C5A46D]">{m.era}</span>
                    <h3 className="text-base font-bold text-[#F5F3EF]">{m.title}</h3>
                    <p className="text-sm leading-7 text-[#99999F]">{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-5 flex items-start gap-3">
                <Film className="w-5 h-5 text-[#C5A46D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-[#F5F3EF]">تولید ویدئو و تیزر</h3>
                  <p className="text-xs text-[#99999F] mt-1">تصویربرداری تبلیغاتی، تدوین و اصلاح رنگ سینمایی</p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-5 flex items-start gap-3">
                <Camera className="w-5 h-5 text-[#C5A46D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-[#F5F3EF]">عکاسی تبلیغاتی و صنعتی</h3>
                  <p className="text-xs text-[#99999F] mt-1">عکاسی محصول، معماری و خطوط تولید</p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-5 flex items-start gap-3">
                <Compass className="w-5 h-5 text-[#C5A46D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-[#F5F3EF]">تور مجازی ۳۶۰ درجه</h3>
                  <p className="text-xs text-[#99999F] mt-1">طراحی و اجرای تورهای چندصحنه‌ای تعاملی</p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-5 flex items-start gap-3">
                <Globe className="w-5 h-5 text-[#C5A46D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-[#F5F3EF]">طراحی وب و هویت دیجیتال</h3>
                  <p className="text-xs text-[#99999F] mt-1">توسعه اختصاصی وب‌سایت و تولید محتوای دیجیتال</p>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/order"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D]"
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>شروع همکاری و ثبت سفارش</span>
            </Link>
            <Link
              to="/portfolio"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#29292E] bg-[#151519] px-6 py-3 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
            >
              <span>مشاهده نمونه‌کارها</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <QuickContactActions
            compact
            message="سلام استودیو حسین نفریه، برای همکاری و مشاوره پروژه با شما در ارتباط هستم."
          />
        </div>
      </div>
    </div>
  );
}
