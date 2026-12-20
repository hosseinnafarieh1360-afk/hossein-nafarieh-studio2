import { Instagram, MapPin, MessageCircle, Phone, Send, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';

export function Footer() {
  const { settings, services } = useStudio();
  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`;

  return (
    <footer className="border-t border-[#29292E] bg-[#0B0B0D] text-[#F5F3EF]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#29292E] bg-[#151519] p-1.5">
                <img
                  src={resolveAssetPath(settings.logoUrl)}
                  alt="لوگوی استودیو حسین نفریه"
                  width={36}
                  height={36}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="text-base font-bold text-[#F5F3EF]">{settings.brandNameFa}</p>
                <p className="font-latin text-[11px] tracking-[0.14em] text-[#C5A46D]">
                  <bdi dir="ltr">{settings.brandNameEn}</bdi>
                </p>
              </div>
            </Link>
            <p className="text-sm leading-7 text-[#99999F]">
              «خلق تصاویری که برند شما را متمایز می‌کند» — بیش از ۲۰ سال تجربه تخصصی در تصویربرداری، عکاسی، تدوین، تور مجازی ۳۶۰ درجه و توسعه وب.
            </p>
            <p className="font-latin text-[11px] tracking-[0.12em] text-[#A9824D]" dir="ltr">
              CREATE VISUALS. BUILD IDENTITY. MAKE AN IMPACT.
            </p>
          </div>

          {/* Pages Links */}
          <div>
            <h2 className="mb-4 text-sm font-semibold text-[#C5A46D]">صفحات وب‌سایت</h2>
            <ul className="space-y-2.5 text-sm text-[#99999F]">
              <li><Link to="/" className="hover:text-[#F5F3EF] transition-colors">صفحه اصلی</Link></li>
              <li><Link to="/about" className="hover:text-[#F5F3EF] transition-colors">درباره استودیو و حسین نفریه</Link></li>
              <li><Link to="/portfolio" className="hover:text-[#F5F3EF] transition-colors">گالری نمونه‌کارها</Link></li>
              <li><Link to="/virtual-tour" className="hover:text-[#F5F3EF] transition-colors">تورهای مجازی ۳۶۰ درجه</Link></li>
              <li><Link to="/equipment" className="hover:text-[#F5F3EF] transition-colors">تجهیزات و زیرساخت فنی</Link></li>
              <li><Link to="/blog" className="hover:text-[#F5F3EF] transition-colors">مجله و مقالات آموزشی</Link></li>
              <li><Link to="/contact" className="hover:text-[#F5F3EF] transition-colors">تماس، واتساپ و تلگرام</Link></li>
              <li><Link to="/privacy" className="hover:text-[#F5F3EF] transition-colors">حریم خصوصی و شرایط همکاری</Link></li>
            </ul>
          </div>

          {/* Services Links */}
          <div>
            <h2 className="mb-4 text-sm font-semibold text-[#C5A46D]">خدمات تخصصی</h2>
            <ul className="space-y-2.5 text-sm text-[#99999F]">
              {services.map((srv) => (
                <li key={srv.id}>
                  <Link
                    to={`/services/${srv.slug}`}
                    className="hover:text-[#F5F3EF] transition-colors"
                  >
                    {srv.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[#C5A46D]">اطلاعات تماس و شبکه‌ها</h2>
            <div className="space-y-3 text-sm text-[#99999F]">
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center gap-2.5 text-[#F5F3EF] hover:text-[#C5A46D] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                <bdi dir="ltr" className="font-latin font-semibold">
                  {settings.phone}
                </bdi>
              </a>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" aria-hidden="true" />
                <address className="not-italic leading-6">{settings.address}</address>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#151519] px-3 py-2 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                <span>واتساپ</span>
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#151519] px-3 py-2 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <Instagram className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                <bdi dir="ltr">{settings.instagramHandle}</bdi>
              </a>
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#151519] px-3 py-2 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <Send className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                <span>تلگرام</span>
              </a>
              <a
                href={settings.aparatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#151519] px-3 py-2 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <Video className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                <span>آپارات</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#29292E] pt-6 pb-14 sm:pb-0 sm:pl-44 text-xs text-[#99999F] sm:flex-row">
          <p>{settings.footerCopyright}</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-[#C5A46D] transition-colors">
              حریم خصوصی
            </Link>
            <Link to="/admin" className="hover:text-[#C5A46D] transition-colors">
              پنل مدیریت
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
