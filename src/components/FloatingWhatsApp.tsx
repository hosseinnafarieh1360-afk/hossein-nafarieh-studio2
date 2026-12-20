import { MessageCircle } from 'lucide-react';
import { useStudio } from '../context/studioContextDef';

export function FloatingWhatsApp() {
  const { settings } = useStudio();
  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`;

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="گفتگوی مستقیم در واتساپ با استودیو حسین نفریه"
      className="fixed bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 z-40 group flex items-center gap-2 rounded-full bg-[#151519]/92 border border-[#C5A46D]/50 p-1.5 sm:px-4 sm:py-2.5 text-sm font-medium text-[#F5F3EF] shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md hover:border-[#C5A46D] hover:bg-[#1D1D22] transition-colors"
    >
      <span className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#C5A46D] text-[#0B0B0D] transition-transform duration-200 group-hover:scale-105">
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline text-xs font-semibold tracking-normal">
        مشاوره واتساپ
      </span>
    </a>
  );
}
