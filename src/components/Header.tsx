import { useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, Phone, Send, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStudio } from '../context/studioContextDef';
import { resolveAssetPath } from '../utils/assetPath';
import { getTelUrl, getTelegramShareUrl, getWhatsAppShareUrl } from '../utils/contactLinks';

const NAV_LINKS = [
  { to: '/', label: 'صفحه اصلی', end: true },
  { to: '/about', label: 'درباره استودیو' },
  { to: '/services', label: 'خدمات' },
  { to: '/portfolio', label: 'نمونه‌کارها' },
  { to: '/virtual-tour', label: 'تور مجازی ۳۶۰' },
  { to: '/equipment', label: 'تجهیزات' },
  { to: '/blog', label: 'مجله' },
  { to: '/contact', label: 'تماس با ما' },
];

export function Header() {
  const { settings } = useStudio();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (drawerRef.current?.open) {
      drawerRef.current.close();
    }
  }, [pathname]);

  function openDrawer() {
    const dialog = drawerRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setDrawerOpen(true);
  }

  function closeDrawer() {
    const dialog = drawerRef.current;
    if (!dialog || !dialog.open) return;
    dialog.close();
    setDrawerOpen(false);
  }

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? 'bg-[#0B0B0D]/92 border-[#29292E] backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.45)]'
          : 'bg-[#0B0B0D]/75 border-transparent backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-1.5 sm:gap-4 px-2.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 sm:gap-3 min-w-0 group"
          aria-label="صفحه اصلی استودیو حسین نفریه"
        >
          <span className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border border-[#29292E] bg-[#151519] p-1 sm:p-1.5 group-hover:border-[#C5A46D]/60 transition-colors">
            <img
              src={resolveAssetPath(settings.logoUrl)}
              alt="لوگوی استودیو حسین نفریه"
              width={36}
              height={36}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="flex flex-col leading-tight min-w-0">
            <span className="truncate text-[13px] sm:text-base font-bold text-[#F5F3EF]">
              {settings.brandNameFa}
            </span>
            <span className="hidden sm:block truncate font-latin text-[10px] tracking-[0.12em] text-[#C5A46D]">
              <bdi dir="ltr">{settings.brandNameEn}</bdi>
            </span>
          </span>
        </Link>

        <nav className="hidden xl:flex items-center gap-1" aria-label="ناوبری اصلی">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#C5A46D] bg-[#151519] border border-[#29292E]'
                    : 'text-[#F5F3EF]/85 hover:text-[#C5A46D] hover:bg-[#151519]/60'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`tel:${settings.phone}`}
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#151519] px-3 py-2 text-xs text-[#99999F] hover:border-[#C5A46D]/50 hover:text-[#F5F3EF] transition-colors"
            aria-label={`تماس با ${settings.phone}`}
          >
            <Phone className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
            <bdi dir="ltr" className="font-latin font-medium">
              {settings.phone}
            </bdi>
          </a>

          <Link
            to="/contact"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#C5A46D] px-2.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D] transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="hidden min-[360px]:inline">تماس و </span>مشاوره
            </span>
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="باز کردن منوی ناوبری"
            className="xl:hidden inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-[#29292E] bg-[#151519] text-[#F5F3EF] hover:border-[#C5A46D]/60 transition-colors"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Native top-layer Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="منوی ناوبری موبایل"
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            closeDrawer();
          }
        }}
        className="m-0 h-dvh max-h-dvh w-full max-w-none bg-transparent p-0"
      >
        {drawerOpen && (
          <div className="flex h-full w-full justify-start">
            <div
              ref={sheetRef}
              className="flex h-full w-[min(86vw,340px)] flex-col justify-between border-l border-[#29292E] bg-[#151519] p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#29292E] pb-4 mb-6">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={resolveAssetPath(settings.logoUrl)}
                      alt=""
                      width={32}
                      height={32}
                      className="h-8 w-8 object-contain"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#F5F3EF]">{settings.brandNameFa}</p>
                      <p className="font-latin text-[10px] text-[#C5A46D]">
                        <bdi dir="ltr">{settings.brandNameEn}</bdi>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    autoFocus
                    onClick={closeDrawer}
                    aria-label="بستن منو"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D]"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="لینک‌های منوی موبایل" className="flex flex-col gap-1.5">
                  {NAV_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={closeDrawer}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-lg px-3.5 py-3 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#1D1D22] text-[#C5A46D] border border-[#C5A46D]/40'
                            : 'text-[#F5F3EF] hover:bg-[#1D1D22]'
                        }`
                      }
                    >
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </nav>
              </div>

              <div className="space-y-2.5 border-t border-[#29292E] pt-5">
                <a
                  href={getWhatsAppShareUrl(
                    settings.whatsappNumber,
                    'سلام استودیو حسین نفریه، برای مشاوره پیام می‌دهم.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeDrawer}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C5A46D] px-4 py-2.5 text-sm font-semibold text-[#0B0B0D]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>پیام در واتساپ</span>
                </a>
                <a
                  href={getTelegramShareUrl(
                    settings.telegramUrl,
                    'سلام استودیو حسین نفریه، برای مشاوره پیام می‌دهم.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeDrawer}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#C5A46D]/50 bg-[#0B0B0D] px-4 py-2.5 text-sm font-medium text-[#F5F3EF]"
                >
                  <Send className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                  <span>پیام در تلگرام</span>
                </a>
                <a
                  href={getTelUrl(settings.phone)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#29292E] bg-[#1D1D22] px-4 py-2.5 text-sm text-[#F5F3EF]"
                >
                  <Phone className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                  <bdi dir="ltr" className="font-latin">
                    {settings.phone}
                  </bdi>
                </a>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </header>
  );
}
