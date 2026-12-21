import { MessageCircle, Phone } from 'lucide-react';
import { useStudio } from '../context/studioContextDef';

export function FloatingWhatsApp() {
  const { settings } = useStudio();
  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`;
  const telHref = `tel:${settings.phone.replace(/[^\d+]/g, '')}`;

  return (
    <>
      {/* Desktop sleek floating action bar */}
      <div
        role="region"
        aria-label="ارتباط سریع با استودیو حسین نفریه"
        className="hidden md:flex fixed bottom-5 left-5 z-40 items-center gap-2 rounded-full border border-[#C5A46D]/45 bg-[#151519]/92 p-1.5 shadow-[0_14px_36px_rgba(0,0,0,0.7)] backdrop-blur-md"
      >
        <a
          href={telHref}
          aria-label={`تماس تلفنی با ${settings.phone}`}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#29292E] bg-[#0B0B0D] px-4 py-2 text-xs font-semibold text-[#F5F3EF] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
        >
          <Phone className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
          <span>تماس تلفنی</span>
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="پیام در واتساپ به استودیو حسین نفریه"
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>پیام در واتساپ</span>
        </a>
      </div>

      {/* Mobile sticky bottom action bar */}
      <div
        role="region"
        aria-label="نوار ارتباط سریع موبایل"
        className="flex md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#29292E] bg-[#0B0B0D]/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <div className="grid w-full grid-cols-2 gap-2.5">
          <a
            href={telHref}
            aria-label={`تماس تلفنی با ${settings.phone}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#29292E] bg-[#151519] px-3 text-xs font-semibold text-[#F5F3EF] active:border-[#C5A46D]"
          >
            <Phone className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
            <span>تماس تلفنی</span>
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="پیام در واتساپ به استودیو حسین نفریه"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#C5A46D] px-3 text-xs font-semibold text-[#0B0B0D] active:bg-[#A9824D]"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>پیام در واتساپ</span>
          </a>
        </div>
      </div>
    </>
  );
}
