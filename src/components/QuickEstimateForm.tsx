import { useId, useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import { useStudio } from '../context/studioContextDef';
import { getWhatsAppShareUrl } from '../utils/contactLinks';

const SERVICE_OPTIONS = [
  'عکاسی صنعتی',
  'تیزر تبلیغاتی',
  'تدوین و اصلاح رنگ',
  'تولید محتوای اینستاگرام',
  'تور مجازی ۳۶۰ درجه',
  'طراحی سایت',
  'خدمات تخصصی گیمینگ',
];

export function QuickEstimateForm() {
  const { settings } = useStudio();
  const formId = useId();
  const [selectedServices, setSelectedServices] = useState<string[]>(['تیزر تبلیغاتی']);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');

  function toggleService(label: string) {
    setSelectedServices((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  }

  const message = [
    'سلام استودیو حسین نفریه، درخواست برآورد هزینه و مشاوره سریع دارم:',
    selectedServices.length > 0
      ? `خدمات موردنظر: ${selectedServices.join('، ')}`
      : 'خدمت موردنظر: مشاوره عمومی',
    name.trim() ? `نام: ${name.trim()}` : '',
    notes.trim() ? `توضیحات: ${notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappHref = getWhatsAppShareUrl(settings.whatsappNumber, message);

  return (
    <div className="rounded-3xl border border-[#C5A46D]/40 bg-gradient-to-br from-[#151519] to-[#1D1D22] p-6 sm:p-10 space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="font-latin text-xs tracking-[0.16em] text-[#C5A46D]" dir="ltr">
          QUICK ESTIMATE &amp; CONSULTATION
        </p>
        <h2 className="text-2xl font-extrabold text-[#F5F3EF] sm:text-4xl">
          فرم برآورد هزینه و درخواست مشاوره رایگان
        </h2>
        <p className="text-sm sm:text-base leading-7 text-[#99999F]">
          خدمت‌های موردنظرتان را انتخاب کنید تا متن آماده درخواست شما مستقیماً در واتساپ ارسال شود.
        </p>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#F5F3EF]">
          انتخاب خدمات موردنظر:
        </legend>
        <div className="flex flex-wrap gap-2.5">
          {SERVICE_OPTIONS.map((option) => {
            const active = selectedServices.includes(option);
            return (
              <label
                key={option}
                className={`inline-flex cursor-pointer select-none items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#F5F3EF]'
                    : 'border-[#29292E] bg-[#0B0B0D] text-[#99999F] hover:border-[#C5A46D]/50 hover:text-[#F5F3EF]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleService(option)}
                  className="sr-only"
                />
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    active
                      ? 'border-[#C5A46D] bg-[#C5A46D] text-[#0B0B0D]'
                      : 'border-[#29292E] bg-[#151519]'
                  }`}
                  aria-hidden="true"
                >
                  {active && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-name`} className="text-sm font-medium text-[#F5F3EF]">
            نام و نام خانوادگی
          </label>
          <input
            id={`${formId}-name`}
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: علی محمدی"
            className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-sm sm:text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-notes`} className="text-sm font-medium text-[#F5F3EF]">
            توضیحات کوتاه پروژه
          </label>
          <input
            id={`${formId}-notes`}
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: عکاسی صنعتی ۵۰ محصول در شهریار..."
            className="min-h-12 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3.5 text-sm sm:text-base text-[#F5F3EF] focus:border-[#C5A46D] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-center pt-1">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#C5A46D] px-8 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>ارسال درخواست در واتساپ</span>
        </a>
      </div>
    </div>
  );
}
