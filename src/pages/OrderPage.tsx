import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ServiceIcon } from '../components/IconResolver';
import { QuickContactActions } from '../components/QuickContactActions';
import { useStudio } from '../context/studioContextDef';
import {
  ALLOWED_REFERENCE_MIME_TYPES,
  submitOrder,
  validateIranianPhone,
  validateReferenceFiles,
} from '../services/studioApi';
import { buildInquiryMessage } from '../utils/contactLinks';
import { usePageSeo } from '../utils/seo';

const STEPS = [
  { id: 1, title: 'انتخاب خدمت' },
  { id: 2, title: 'اطلاعات مشتری' },
  { id: 3, title: 'مشخصات پروژه' },
  { id: 4, title: 'بودجه و زمان‌بندی' },
  { id: 5, title: 'فایل‌ها و تأیید نهایی' },
];

const BUDGET_OPTIONS = [
  'تا ۱۵ میلیون تومان',
  '۱۵ تا ۳۵ میلیون تومان',
  '۳۵ تا ۷۰ میلیون تومان',
  'بیش از ۷۰ میلیون تومان',
  'نیازمند برآورد و مشاوره استودیو',
];

const TIMELINE_OPTIONS = [
  'فوری (کمتر از ۱ هفته)',
  '۱ تا ۲ هفته آینده',
  'در بازه ۱ ماه آینده',
  'پروژه بلندمدت / قرارداد ماهانه',
];

export function OrderPage() {
  const { services } = useStudio();
  const [searchParams] = useSearchParams();
  const preselectedSlug = searchParams.get('service') || '';

  const [step, setStep] = useState(1);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const [manualServiceSlug, setManualServiceSlug] = useState<string | null>(null);
  const serviceSlug =
    manualServiceSlug ??
    (preselectedSlug && services.some((s) => s.slug === preselectedSlug)
      ? preselectedSlug
      : services[0]?.slug || 'filmmaking');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [brandName, setBrandName] = useState('');

  const [projectType, setProjectType] = useState('');
  const [location, setLocation] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [sceneCount, setSceneCount] = useState('');
  const [description, setDescription] = useState('');

  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[4]);
  const [targetTimeline, setTargetTimeline] = useState(TIMELINE_OPTIONS[1]);

  const [files, setFiles] = useState<File[]>([]);
  const [honeypot, setHoneypot] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    orderCode: string;
    mode: 'supabase' | 'local-preview';
    message: string;
  } | null>(null);

  usePageSeo({
    title: 'ثبت سفارش پروژه | استودیو حسین نفریه',
    description:
      'فرم چندمرحله‌ای ثبت سفارش تصویربرداری، عکاسی، تدوین، تولید محتوای اینستاگرام، طراحی گیمینگ، طراحی وب و تور مجازی ۳۶۰ درجه در استودیو حسین نفریه.',
    path: '/order',
  });

  const selectedService = services.find((s) => s.slug === serviceSlug) || services[0];

  const nameInvalid = touched.customerName && customerName.trim().length < 2;
  const phoneInvalid = touched.customerPhone && !validateIranianPhone(customerPhone);

  function goToStep(nextStep: number) {
    setErrorMsg(null);
    if (nextStep > step) {
      if (step === 2) {
        setTouched({ customerName: true, customerPhone: true });
        if (customerName.trim().length < 2) {
          setErrorMsg('لطفاً نام و نام خانوادگی خود را وارد کنید.');
          return;
        }
        if (!validateIranianPhone(customerPhone)) {
          setErrorMsg('لطفاً شماره موبایل معتبر ایرانی وارد کنید (مثال: 09192627119).');
          return;
        }
      }
      if (step === 3 && description.trim().length < 5) {
        setErrorMsg('لطفاً توضیح مختصری درباره مشخصات پروژه بنویسید (حداقل ۵ کاراکتر).');
        return;
      }
    }

    setStep(nextStep);
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files || []);
    const merged = [...files, ...picked];
    const err = validateReferenceFiles(merged);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setFiles(merged);
  }

  async function handleFinalSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step !== 5) {
      return;
    }
    setErrorMsg(null);

    if (customerName.trim().length < 2 || !validateIranianPhone(customerPhone)) {
      setStep(2);
      setTouched({ customerName: true, customerPhone: true });
      setErrorMsg('لطفاً اطلاعات تماس معتبر را در مرحله ۲ تکمیل کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitOrder({
        customerName,
        customerPhone,
        brandName,
        serviceSlug: selectedService?.slug || serviceSlug,
        serviceTitle: selectedService?.title || serviceSlug,
        projectType,
        location,
        areaSqm,
        sceneCount,
        budgetRange,
        targetTimeline,
        description,
        files,
        source: 'order_form',
        honeypot,
      });
      setResult({
        ...res,
        message: buildInquiryMessage({
          orderCode: res.orderCode,
          serviceTitle: selectedService?.title || serviceSlug,
          customerName,
          customerPhone,
          brandName,
          projectType,
          location,
          areaSqm,
          sceneCount,
          budgetRange,
          targetTimeline,
          description,
        }),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'خطا در ثبت سفارش.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div
          role="status"
          aria-live="polite"
          className="rounded-3xl border border-[#C5A46D]/50 bg-[#151519] p-8 sm:p-12 text-center space-y-5"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#C5A46D]/15 text-[#C5A46D]">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F3EF]">
            سفارش شما با موفقیت ثبت شد
          </h1>
          <p className="text-sm sm:text-base text-[#99999F]">
            کد اختصاصی پیگیری سفارش برای «{selectedService?.title}»:
          </p>
          <div className="inline-block rounded-xl border border-[#C5A46D] bg-[#0B0B0D] px-6 py-3 font-latin text-xl font-bold text-[#C5A46D]">
            <bdi dir="ltr">{result.orderCode}</bdi>
          </div>

          {result.mode === 'local-preview' && (
            <p className="mx-auto max-w-lg rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-3 text-xs text-[#99999F]">
              حالت پیش‌نمایش محلی فعال است (متغیرهای Supabase هنوز تنظیم نشده‌اند). سفارش در حافظه مرورگر ذخیره شد.
            </p>
          )}

          <div className="space-y-3 pt-2">
            <p className="text-xs text-[#99999F]">
              برای هماهنگی سریع، اطلاعات کامل سفارش را مستقیماً به واتساپ یا تلگرام استودیو ارسال کنید یا تماس بگیرید:
            </p>
            <QuickContactActions message={result.message} className="justify-center" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Link
              to="/"
              className="rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D]"
            >
              بازگشت به صفحه اصلی
            </Link>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setStep(1);
                setManualServiceSlug(null);
                setCustomerName('');
                setCustomerPhone('');
                setBrandName('');
                setProjectType('');
                setLocation('');
                setAreaSqm('');
                setSceneCount('');
                setDescription('');
                setFiles([]);
                setTouched({});
                setErrorMsg(null);
              }}
              className="rounded-xl border border-[#29292E] bg-[#1D1D22] px-6 py-3 text-sm text-[#F5F3EF]"
            >
              ثبت سفارش جدید
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs items={[{ label: 'ثبت سفارش' }]} />

      <header className="space-y-3">
        <p className="text-xs font-medium text-[#C5A46D]">فرم هوشمند ثبت پروژه</p>
        <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">
          ثبت سفارش در استودیو حسین نفریه
        </h1>
        <p className="text-sm sm:text-base text-[#99999F]">
          اطلاعات پروژه خود را در ۵ مرحله کوتاه ثبت کنید تا برآورد دقیق و زمان‌بندی اجرا را دریافت نمایید.
        </p>
      </header>

      {/* Accessible Step Progress Tracker */}
      <nav aria-label="مراحل ثبت سفارش">
        <ol className="grid grid-cols-5 gap-2">
          {STEPS.map((s) => {
            const isDone = step > s.id;
            const isCurrent = step === s.id;
            return (
              <li
                key={s.id}
                aria-current={isCurrent ? 'step' : undefined}
                className={`rounded-xl border p-2.5 sm:p-3 text-center transition-colors ${
                  isCurrent
                    ? 'border-[#C5A46D] bg-[#151519] text-[#C5A46D]'
                    : isDone
                      ? 'border-[#C5A46D]/40 bg-[#151519]/70 text-[#F5F3EF]'
                      : 'border-[#29292E] bg-[#0B0B0D] text-[#99999F]'
                }`}
              >
                <span className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full border border-current text-xs font-bold">
                  {isDone ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : s.id}
                </span>
                <span className="hidden sm:block text-xs font-medium">{s.title}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Multi-Step Form */}
      <form
        onSubmit={handleFinalSubmit}
        className="rounded-3xl border border-[#29292E] bg-[#151519] p-6 sm:p-10 space-y-8"
        noValidate
      >
        <input
          type="text"
          name="website_hp"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          aria-hidden="true"
          className="visually-hidden"
        />

        {/* Step 1: Service Selection */}
        {step === 1 && (
          <section className="space-y-5">
            <h2 ref={stepHeadingRef} tabIndex={-1} className="text-xl font-bold text-[#F5F3EF] focus:outline-none">
              مرحله ۱: انتخاب خدمت مورد نیاز
            </h2>
            <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <legend className="visually-hidden">انتخاب نوع خدمت</legend>
              {services.map((srv) => {
                const checked = serviceSlug === srv.slug;
                return (
                  <label
                    key={srv.id}
                    className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-colors ${
                      checked
                        ? 'border-[#C5A46D] bg-[#1D1D22]'
                        : 'border-[#29292E] bg-[#0B0B0D] hover:border-[#C5A46D]/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="serviceSlug"
                      value={srv.slug}
                      checked={checked}
                      onChange={() => setManualServiceSlug(srv.slug)}
                      className="mt-1 accent-[#C5A46D]"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <ServiceIcon name={srv.iconName} className="w-4 h-4 text-[#C5A46D]" />
                        <span className="text-sm font-bold text-[#F5F3EF]">{srv.title}</span>
                      </div>
                      <p className="text-xs leading-6 text-[#99999F]">{srv.shortDesc}</p>
                    </div>
                  </label>
                );
              })}
            </fieldset>
          </section>
        )}

        {/* Step 2: Customer Info */}
        {step === 2 && (
          <section className="space-y-5">
            <h2 ref={stepHeadingRef} tabIndex={-1} className="text-xl font-bold text-[#F5F3EF] focus:outline-none">
              مرحله ۲: اطلاعات تماس و مشتری
            </h2>
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ord-name" className="text-sm font-medium text-[#F5F3EF]">
                  نام و نام خانوادگی <span className="text-[#C5A46D]">*</span>
                </label>
                <input
                  id="ord-name"
                  type="text"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, customerName: true }))}
                  aria-invalid={nameInvalid}
                  className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
                  placeholder="نام و نام خانوادگی"
                />
                {nameInvalid && (
                  <span className="text-xs text-rose-400">لطفاً نام معتبر وارد کنید.</span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="ord-phone" className="text-sm font-medium text-[#F5F3EF]">
                  شماره تماس <span className="text-[#C5A46D]">*</span>
                </label>
                <input
                  id="ord-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  required
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, customerPhone: true }))}
                  aria-invalid={phoneInvalid}
                  className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
                  placeholder="09192627119"
                />
                {phoneInvalid && (
                  <span className="text-xs text-rose-400">
                    شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="ord-brand" className="text-sm font-medium text-[#F5F3EF]">
                  نام برند / کسب‌وکار
                </label>
                <input
                  id="ord-brand"
                  type="text"
                  enterKeyHint="next"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
                  placeholder="اختیاری"
                />
              </div>
            </div>
          </section>
        )}

        {/* Step 3: Project Details */}
        {step === 3 && (
          <section className="space-y-5">
            <h2 ref={stepHeadingRef} tabIndex={-1} className="text-xl font-bold text-[#F5F3EF] focus:outline-none">
              مرحله ۳: مشخصات پروژه
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ord-ptype" className="text-sm font-medium text-[#F5F3EF]">
                  نوع پروژه / فضا
                </label>
                <input
                  id="ord-ptype"
                  type="text"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  placeholder="مثال: باغ‌ویلا، تیزر محصول، سایت شرکتی"
                  className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 text-base text-[#F5F3EF]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ord-loc" className="text-sm font-medium text-[#F5F3EF]">
                  موقعیت مکانی پروژه
                </label>
                <input
                  id="ord-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="مثال: تهران، شهریار"
                  className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 text-base text-[#F5F3EF]"
                />
              </div>

              {serviceSlug === 'virtual-tour-360' && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="ord-area" className="text-sm font-medium text-[#F5F3EF]">
                      متراژ تقریبی
                    </label>
                    <input
                      id="ord-area"
                      type="text"
                      value={areaSqm}
                      onChange={(e) => setAreaSqm(e.target.value)}
                      placeholder="مثال: ۴۰۰ مترمربع"
                      className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 text-base text-[#F5F3EF]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="ord-scenes" className="text-sm font-medium text-[#F5F3EF]">
                      تعداد فضاها / اتاق‌ها
                    </label>
                    <input
                      id="ord-scenes"
                      type="text"
                      value={sceneCount}
                      onChange={(e) => setSceneCount(e.target.value)}
                      placeholder="مثال: ۶ فضا"
                      className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 text-base text-[#F5F3EF]"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ord-desc" className="text-sm font-medium text-[#F5F3EF]">
                توضیحات پروژه <span className="text-[#C5A46D]">*</span>
              </label>
              <textarea
                id="ord-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="اهداف، تعداد خروجی مورد نیاز، سبک مدنظر یا لینک نمونه‌های مشابه را بنویسید..."
                className="rounded-xl border border-[#29292E] bg-[#0B0B0D] p-4 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
              />
            </div>
          </section>
        )}

        {/* Step 4: Budget & Timeline */}
        {step === 4 && (
          <section className="space-y-6">
            <h2 ref={stepHeadingRef} tabIndex={-1} className="text-xl font-bold text-[#F5F3EF] focus:outline-none">
              مرحله ۴: بودجه تقریبی و زمان‌بندی اجرا
            </h2>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium text-[#F5F3EF]">بودجه تقریبی</legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BUDGET_OPTIONS.map((b) => (
                  <label
                    key={b}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm ${
                      budgetRange === b
                        ? 'border-[#C5A46D] bg-[#1D1D22] text-[#F5F3EF]'
                        : 'border-[#29292E] bg-[#0B0B0D] text-[#99999F]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="budgetRange"
                      value={b}
                      checked={budgetRange === b}
                      onChange={() => setBudgetRange(b)}
                      className="accent-[#C5A46D]"
                    />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium text-[#F5F3EF]">زمان اجرای موردنظر</legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TIMELINE_OPTIONS.map((t) => (
                  <label
                    key={t}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm ${
                      targetTimeline === t
                        ? 'border-[#C5A46D] bg-[#1D1D22] text-[#F5F3EF]'
                        : 'border-[#29292E] bg-[#0B0B0D] text-[#99999F]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="targetTimeline"
                      value={t}
                      checked={targetTimeline === t}
                      onChange={() => setTargetTimeline(t)}
                      className="accent-[#C5A46D]"
                    />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        )}

        {/* Step 5: Reference Files & Confirmation */}
        {step === 5 && (
          <section className="space-y-6">
            <h2 ref={stepHeadingRef} tabIndex={-1} className="text-xl font-bold text-[#F5F3EF] focus:outline-none">
              مرحله ۵: فایل‌های مرجع و تأیید نهایی
            </h2>

            <div className="space-y-2">
              <label
                htmlFor="ord-files"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#C5A46D]/50 bg-[#0B0B0D] p-6 text-center hover:bg-[#1D1D22]/40 transition-colors"
              >
                <Upload className="w-6 h-6 text-[#C5A46D]" aria-hidden="true" />
                <span className="text-sm font-medium text-[#F5F3EF]">
                  بارگذاری فایل‌های مرجع (حداکثر ۵ فایل · ۱۰ مگابایت)
                </span>
                <span className="text-xs text-[#99999F]">
                  فرمت‌های مجاز: JPG, PNG, WebP, PDF
                </span>
              </label>
              <input
                id="ord-files"
                type="file"
                multiple
                accept={ALLOWED_REFERENCE_MIME_TYPES.join(',')}
                onChange={handleFileChange}
                className="visually-hidden"
              />

              {files.length > 0 && (
                <ul className="space-y-2 pt-2">
                  {files.map((f, idx) => (
                    <li
                      key={`${f.name}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-2.5 text-xs"
                    >
                      <span className="flex items-center gap-2 text-[#F5F3EF]">
                        <FileText className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                        {f.name} ({Math.round(f.size / 1024)} KB)
                      </span>
                      <button
                        type="button"
                        onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`حذف فایل ${f.name}`}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Summary Preview */}
            <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 space-y-2.5 text-xs sm:text-sm">
              <p className="font-bold text-[#C5A46D]">خلاصه اطلاعات سفارش:</p>
              <p><span className="text-[#99999F]">خدمت:</span> {selectedService?.title}</p>
              <p><span className="text-[#99999F]">نام مشتری:</span> {customerName} {brandName ? `(${brandName})` : ''}</p>
              <p><span className="text-[#99999F]">شماره تماس:</span> <bdi dir="ltr">{customerPhone}</bdi></p>
              <p><span className="text-[#99999F]">بودجه:</span> {budgetRange}</p>
              <p><span className="text-[#99999F]">زمان‌بندی:</span> {targetTimeline}</p>
              <p><span className="text-[#99999F]">توضیحات:</span> {description}</p>
            </div>

            <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-4 space-y-2.5">
              <p className="text-xs text-[#99999F]">
                ارسال مستقیم خلاصه سفارش به واتساپ، تلگرام یا تماس تلفنی:
              </p>
              <QuickContactActions
                compact
                message={buildInquiryMessage({
                  serviceTitle: selectedService?.title || serviceSlug,
                  customerName,
                  customerPhone,
                  brandName,
                  projectType,
                  location,
                  areaSqm,
                  sceneCount,
                  budgetRange,
                  targetTimeline,
                  description,
                })}
              />
            </div>
          </section>
        )}

        {errorMsg && (
          <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
            {errorMsg}
          </div>
        )}

        {/* Wizard Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#29292E] pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => goToStep(step - 1)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-5 py-2.5 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>مرحله قبل</span>
            </button>
          ) : (
            <span />
          )}

          {step < 5 ? (
            <button
              key="wizard-next-btn"
              type="button"
              onClick={() => goToStep(step + 1)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C5A46D] px-6 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D]"
            >
              <span>مرحله بعد</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              key="wizard-submit-btn"
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C5A46D] px-7 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] disabled:opacity-60"
            >
              <span>{submitting ? 'در حال ثبت سفارش...' : 'تأیید و ثبت نهایی سفارش'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
