import { useState } from 'react';
import { Check, Copy, Instagram, MapPin, MessageCircle, Phone, Send, Video } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ServiceOrderForm } from '../components/ServiceOrderForm';
import { useStudio } from '../context/studioContextDef';
import { usePageSeo } from '../utils/seo';

export function ContactPage() {
  const { settings } = useStudio();
  const [copied, setCopied] = useState(false);

  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`;

  usePageSeo({
    title: 'تماس با ما | استودیو حسین نفریه',
    description:
      'راه‌های ارتباط مستقیم با استودیو حسین نفریه در تهران، شهریار: شماره تماس 09192627119، واتساپ، اینستاگرام، تلگرام، موقعیت روی نقشه و فرم تماس.',
    path: '/contact',
  });

  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(settings.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <Breadcrumbs items={[{ label: 'تماس با ما' }]} />

      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-medium text-[#C5A46D]">ارتباط مستقیم با استودیو</p>
        <h1 className="text-3xl font-extrabold text-[#F5F3EF] sm:text-4xl">
          آماده شنیدن ایده و شروع پروژه بعدی شما هستیم
        </h1>
        <p className="text-sm sm:text-base leading-8 text-[#99999F]">
          برای دریافت مشاوره تخصصی، هماهنگی بازدید حضوری، استعلام هزینه تور مجازی ۳۶۰ درجه، تصویربرداری یا طراحی وب‌سایت با ما در تماس باشید.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Contact Details & Map */}
        <section className="lg:col-span-5 space-y-6" aria-labelledby="contact-info-heading">
          <h2 id="contact-info-heading" className="text-lg font-bold text-[#F5F3EF]">
            اطلاعات تماس و موقعیت استودیو
          </h2>
          <div className="rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-[#29292E] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C5A46D]/40 bg-[#1D1D22] text-[#C5A46D]">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs text-[#99999F]">شماره تماس مستقیم</p>
                  <a
                    href={`tel:${settings.phone}`}
                    className="font-latin text-lg font-bold text-[#F5F3EF] hover:text-[#C5A46D]"
                  >
                    <bdi dir="ltr">{settings.phone}</bdi>
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                    <span>کپی</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-start gap-3 border-b border-[#29292E] pb-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C5A46D]/40 bg-[#1D1D22] text-[#C5A46D]">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="space-y-2">
                <p className="text-xs text-[#99999F]">آدرس استودیو</p>
                <address className="not-italic text-sm leading-7 text-[#F5F3EF]">
                  {settings.address}
                </address>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="https://maps.app.goo.gl/zoBFQTMrh8wHbkg58"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[#29292E] bg-[#0B0B0D] px-3 py-1.5 text-xs text-[#C5A46D] hover:border-[#C5A46D]"
                  >
                    مسیریابی گوگل‌مپ
                  </a>
                  <a
                    href="https://balad.ir/p/PtwVRaaDj9v2FD"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[#29292E] bg-[#0B0B0D] px-3 py-1.5 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
                  >
                    بلد
                  </a>
                  <a
                    href="https://nshn.ir/107bvYzmpxC09x"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[#29292E] bg-[#0B0B0D] px-3 py-1.5 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
                  >
                    نشان
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3.5 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <MessageCircle className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                <span>واتساپ مستقیم</span>
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3.5 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <Instagram className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                <span>اینستاگرام</span>
              </a>
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3.5 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <Send className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                <span>تلگرام</span>
              </a>
              <a
                href={settings.aparatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3.5 text-sm text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <Video className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                <span>آپارات</span>
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] h-72">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d739.412490241949!2d51.061528078909994!3d35.656678568701864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3f8df3830587f339%3A0x1e97b9b22ad7aee1!2z2KfYs9iq2YjYr9uM2Ygg2K3Ys9uM2YYg2YbZgdix24zZhw!5e0!3m2!1sfa!2sde!4v1797269313142!5m2!1sfa!2sde"
              title="موقعیت استودیو حسین نفریه روی نقشه گوگل"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          </div>
        </section>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <ServiceOrderForm
            serviceSlug="consultation"
            serviceTitle="مشاوره و ارسال پیام در واتساپ"
            source="contact_form"
            heading="ارسال پیام و درخواست مشاوره در واتساپ"
          />
        </div>
      </div>
    </div>
  );
}
