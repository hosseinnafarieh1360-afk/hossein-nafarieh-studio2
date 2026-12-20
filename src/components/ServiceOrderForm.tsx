import { useId, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useStudio } from '../context/studioContextDef';
import { buildInquiryMessage, getWhatsAppShareUrl } from '../utils/contactLinks';

interface ServiceOrderFormProps {
  serviceSlug?: string;
  serviceTitle: string;
  isVirtualTour?: boolean;
  source?: 'service_form' | 'virtual_tour_form' | 'contact_form';
  heading?: string;
  headingAs?: 'h2' | 'h3';
}

export function ServiceOrderForm({
  serviceTitle,
  isVirtualTour = false,
  heading = 'ارسال پیام و درخواست مشاوره در واتساپ',
  headingAs = 'h2',
}: ServiceOrderFormProps) {
  const { settings } = useStudio();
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
  const whatsappHref = getWhatsAppShareUrl(settings.whatsappNumber, liveMessage);

  return (
    <section
      aria-labelledby={`${formId}-heading`}
      className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 sm:p-8 space-y-5"
    >
      <div>
        <HeadingTag id={`${formId}-heading`} className="text-xl font-bold text-[#F5F3EF]">
          {heading}
        </HeadingTag>
        <p className="text-sm text-[#99999F] mt-1">
          موضوع انتخابی: <span className="text-[#C5A46D]">{serviceTitle}</span> — مشخصات زیر را پر کنید تا پیام و درخواست مشاوره شما مستقیماً در واتساپ ارسال شود.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-name`} className="text-sm font-medium text-[#F5F3EF]">
            نام و نام خانوادگی
          </label>
          <input
            id={`${formId}-name`}
            name="customerName"
            type="text"
            autoComplete="name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
            placeholder="مثال: علی محمدی"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-phone`} className="text-sm font-medium text-[#F5F3EF]">
            شماره تماس
          </label>
          <input
            id={`${formId}-phone`}
            name="customerPhone"
            type="tel"
            inputMode="tel"
            dir="ltr"
            autoComplete="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
            placeholder="09192627119"
          />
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
          توضیحات یا پیام شما
        </label>
        <textarea
          id={`${formId}-desc`}
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="نیازها، ابعاد، تعداد ریلز یا جزئیات پروژه را بنویسید..."
          className="rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3.5 text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
        />
      </div>

      <div className="border-t border-[#29292E] pt-4 space-y-3">
        <p className="text-xs sm:text-sm font-medium text-[#F5F3EF]">
          ارسال پیام و درخواست مشاوره از طریق واتساپ:
        </p>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>ارسال پیام و درخواست مشاوره در واتساپ</span>
        </a>
      </div>
    </section>
  );
}
