import { useId, useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import {
  ALLOWED_REFERENCE_MIME_TYPES,
  submitOrder,
  validateIranianPhone,
  validateReferenceFiles,
} from '../services/studioApi';
import { buildInquiryMessage } from '../utils/contactLinks';
import { QuickContactActions } from './QuickContactActions';

interface ServiceOrderFormProps {
  serviceSlug: string;
  serviceTitle: string;
  isVirtualTour?: boolean;
  source?: 'service_form' | 'virtual_tour_form' | 'contact_form';
  heading?: string;
  headingAs?: 'h2' | 'h3';
}

export function ServiceOrderForm({
  serviceSlug,
  serviceTitle,
  isVirtualTour = false,
  source = 'service_form',
  heading = 'ثبت درخواست این خدمت',
  headingAs = 'h2',
}: ServiceOrderFormProps) {
  const HeadingTag = headingAs;
  const formId = useId();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [brandName, setBrandName] = useState('');
  const [projectType, setProjectType] = useState(isVirtualTour ? 'املاک و باغ‌ویلا' : '');
  const [location, setLocation] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [sceneCount, setSceneCount] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [honeypot, setHoneypot] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string>('');

  const liveMessage = buildInquiryMessage({
    serviceTitle,
    customerName,
    customerPhone,
    brandName,
    projectType,
    location,
    areaSqm,
    sceneCount,
    description,
  });

  const nameError =
    touched.customerName && customerName.trim().length < 2
      ? 'نام و نام خانوادگی باید حداقل ۲ حرف باشد.'
      : null;
  const phoneError =
    touched.customerPhone && !validateIranianPhone(customerPhone)
      ? 'شماره موبایل معتبر وارد کنید (مثال: 09192627119).'
      : null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched({ customerName: true, customerPhone: true });
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      document.getElementById(`${formId}-name`)?.focus();
      return;
    }
    if (!validateIranianPhone(customerPhone)) {
      document.getElementById(`${formId}-phone`)?.focus();
      return;
    }

    const fileErr = validateReferenceFiles(files);
    if (fileErr) {
      setErrorMsg(fileErr);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitOrder({
        customerName,
        customerPhone,
        brandName,
        serviceSlug,
        serviceTitle,
        projectType,
        location,
        areaSqm,
        sceneCount,
        description,
        files,
        source,
        honeypot,
      });
      setSubmittedMessage(
        buildInquiryMessage({
          orderCode: res.orderCode,
          serviceTitle,
          customerName,
          customerPhone,
          brandName,
          projectType,
          location,
          areaSqm,
          sceneCount,
          description,
        }),
      );
      setOrderCode(res.orderCode);
      setCustomerName('');
      setCustomerPhone('');
      setBrandName('');
      setLocation('');
      setAreaSqm('');
      setSceneCount('');
      setDescription('');
      setFiles([]);
      setTouched({});
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'خطا در ثبت درخواست.');
    } finally {
      setSubmitting(false);
    }
  }

  if (orderCode) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#C5A46D]/50 bg-[#151519] p-6 sm:p-8 text-center space-y-4"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C5A46D]/15 text-[#C5A46D]">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-bold text-[#F5F3EF]">درخواست شما با موفقیت ثبت شد</h3>
        <p className="text-sm text-[#99999F]">
          کد پیگیری اختصاصی سفارش شما:
        </p>
        <p className="inline-block rounded-lg border border-[#C5A46D]/50 bg-[#0B0B0D] px-4 py-2 font-latin text-base font-bold text-[#C5A46D]">
          <bdi dir="ltr">{orderCode}</bdi>
        </p>
        <p className="text-xs text-[#99999F]">
          برای دریافت پاسخ فوری، جزئیات ثبت‌شده را مستقیماً در واتساپ یا تلگرام ارسال کنید یا تماس بگیرید:
        </p>
        <QuickContactActions
          message={submittedMessage}
          className="justify-center pt-1"
        />
        <button
          type="button"
          onClick={() => {
            setOrderCode(null);
            setSubmittedMessage('');
          }}
          className="rounded-lg border border-[#29292E] bg-[#1D1D22] px-4 py-2 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
        >
          ثبت درخواست جدید
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${formId}-heading`}
      className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 sm:p-8 space-y-5"
      noValidate
    >
      <div>
        <HeadingTag id={`${formId}-heading`} className="text-xl font-bold text-[#F5F3EF]">
          {heading}
        </HeadingTag>
        <p className="text-sm text-[#99999F] mt-1">
          خدمت انتخابی: <span className="text-[#C5A46D]">{serviceTitle}</span>
        </p>
      </div>

      {/* Honeypot field */}
      <input
        type="text"
        name="company_website_hp"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="visually-hidden"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-name`} className="text-sm font-medium text-[#F5F3EF]">
            نام و نام خانوادگی <span className="text-[#C5A46D]">*</span>
          </label>
          <input
            id={`${formId}-name`}
            name="customerName"
            type="text"
            required
            autoComplete="name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, customerName: true }))}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${formId}-name-err` : undefined}
            className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
            placeholder="مثال: علی محمدی"
          />
          {nameError && (
            <span id={`${formId}-name-err`} className="text-xs text-rose-400">
              {nameError}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-phone`} className="text-sm font-medium text-[#F5F3EF]">
            شماره تماس <span className="text-[#C5A46D]">*</span>
          </label>
          <input
            id={`${formId}-phone`}
            name="customerPhone"
            type="tel"
            inputMode="tel"
            dir="ltr"
            required
            autoComplete="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, customerPhone: true }))}
            aria-invalid={Boolean(phoneError)}
            aria-describedby={phoneError ? `${formId}-phone-err` : undefined}
            className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
            placeholder="09192627119"
          />
          {phoneError && (
            <span id={`${formId}-phone-err`} className="text-xs text-rose-400">
              {phoneError}
            </span>
          )}
        </div>
      </div>

      {isVirtualTour ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-loc-type`} className="text-sm font-medium text-[#F5F3EF]">
              نوع مکان
            </label>
            <select
              id={`${formId}-loc-type`}
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3 text-base text-[#F5F3EF]"
            >
              <option value="املاک و باغ‌ویلا">املاک و باغ‌ویلا</option>
              <option value="هتل و اقامتگاه">هتل و اقامتگاه</option>
              <option value="رستوران و کافه">رستوران و کافه</option>
              <option value="نمایشگاه و شوروم">نمایشگاه و شوروم</option>
              <option value="دفتر اداری و تجاری">دفتر اداری و تجاری</option>
              <option value="مرکز آموزشی یا گردشگری">مرکز آموزشی یا گردشگری</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-area`} className="text-sm font-medium text-[#F5F3EF]">
              متراژ تقریبی
            </label>
            <input
              id={`${formId}-area`}
              type="text"
              value={areaSqm}
              onChange={(e) => setAreaSqm(e.target.value)}
              placeholder="مثال: ۳۵۰ متر"
              className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-scenes`} className="text-sm font-medium text-[#F5F3EF]">
              تعداد فضاها
            </label>
            <input
              id={`${formId}-scenes`}
              type="text"
              value={sceneCount}
              onChange={(e) => setSceneCount(e.target.value)}
              placeholder="مثال: ۸ فضا"
              className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-location`} className="text-sm font-medium text-[#F5F3EF]">
              موقعیت پروژه
            </label>
            <input
              id={`${formId}-location`}
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="شهر / محدوده"
              className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF]"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-brand`} className="text-sm font-medium text-[#F5F3EF]">
              نام برند یا مجموعه
            </label>
            <input
              id={`${formId}-brand`}
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="اختیاری"
              className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-location2`} className="text-sm font-medium text-[#F5F3EF]">
              شهر / موقعیت پروژه
            </label>
            <input
              id={`${formId}-location2`}
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="مثال: تهران / شهریار"
              className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF]"
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${formId}-desc`} className="text-sm font-medium text-[#F5F3EF]">
          توضیحات پروژه
        </label>
        <textarea
          id={`${formId}-desc`}
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="نیازها، ابعاد، تعداد ریلز یا هدف پروژه را شرح دهید..."
          className="rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3.5 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${formId}-files`} className="text-sm font-medium text-[#F5F3EF]">
          فایل‌های مرجع (حداکثر ۵ فایل، JPG / PNG / WebP / PDF تا ۱۰ مگابایت)
        </label>
        <label
          htmlFor={`${formId}-files`}
          className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#29292E] bg-[#0B0B0D] px-4 py-3 text-sm text-[#99999F] hover:border-[#C5A46D]/70"
        >
          <span className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
            {files.length > 0 ? `${files.length} فایل انتخاب شد` : 'انتخاب پلان، تصویر مرجع یا بریف'}
          </span>
          <span className="text-xs text-[#C5A46D]">بارگذاری</span>
        </label>
        <input
          id={`${formId}-files`}
          type="file"
          multiple
          accept={ALLOWED_REFERENCE_MIME_TYPES.join(',')}
          onChange={(e) => {
            const list = Array.from(e.target.files || []);
            const err = validateReferenceFiles(list);
            if (err) {
              setErrorMsg(err);
              return;
            }
            setErrorMsg(null);
            setFiles(list);
          }}
          className="visually-hidden"
        />
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      <div className="space-y-4 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto min-h-12 rounded-xl bg-[#C5A46D] px-7 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'در حال ثبت درخواست...' : 'ثبت درخواست و دریافت کد پیگیری'}
          </button>
        </div>

        <div className="border-t border-[#29292E] pt-4 space-y-2.5">
          <p className="text-xs text-[#99999F]">
            یا ارسال مستقیم اطلاعات همین فرم از طریق پیام‌رسان و تماس تلفنی:
          </p>
          <QuickContactActions message={liveMessage} />
        </div>
      </div>
    </form>
  );
}
