import { MessageCircle, Phone, Send } from 'lucide-react';
import { useStudio } from '../context/studioContextDef';
import {
  getTelUrl,
  getTelegramShareUrl,
  getWhatsAppShareUrl,
} from '../utils/contactLinks';

interface QuickContactActionsProps {
  message: string;
  compact?: boolean;
  className?: string;
}

export function QuickContactActions({
  message,
  compact = false,
  className = '',
}: QuickContactActionsProps) {
  const { settings } = useStudio();
  const waHref = getWhatsAppShareUrl(settings.whatsappNumber, message);
  const tgHref = getTelegramShareUrl(settings.telegramUrl, message);
  const telHref = getTelUrl(settings.phone);

  const btnSize = compact ? 'min-h-10 px-3.5 py-2 text-xs' : 'min-h-12 px-4 py-2.5 text-xs sm:text-sm';

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#C5A46D]/60 bg-[#0B0B0D] font-medium text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D] transition-colors ${btnSize}`}
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>ارسال در واتساپ</span>
      </a>

      <a
        href={tgHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#29292E] bg-[#0B0B0D] font-medium text-[#F5F3EF] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors ${btnSize}`}
      >
        <Send className="w-4 h-4 shrink-0 text-[#C5A46D]" aria-hidden="true" />
        <span>ارسال در تلگرام</span>
      </a>

      <a
        href={telHref}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#29292E] bg-[#1D1D22] font-medium text-[#F5F3EF] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors ${btnSize}`}
      >
        <Phone className="w-4 h-4 shrink-0 text-[#C5A46D]" aria-hidden="true" />
        <span>
          تماس (<bdi dir="ltr" className="font-latin">{settings.phone}</bdi>)
        </span>
      </a>
    </div>
  );
}
