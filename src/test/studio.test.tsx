import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StudioProvider } from '../context/StudioContext';
import {
  DEFAULT_ARTICLES,
  DEFAULT_EQUIPMENT,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_VIRTUAL_TOURS,
} from '../data/seedData';
import * as studioApi from '../services/studioApi';
import {
  buildInquiryMessage,
  getTelUrl,
  getTelegramShareUrl,
  getWhatsAppShareUrl,
} from '../utils/contactLinks';
import {
  MAX_REFERENCE_FILE_BYTES,
  normalizeIranianPhone,
  submitOrder,
  validateIranianPhone,
  validateReferenceFiles,
} from '../services/studioApi';
import { HomePage } from '../pages/HomePage';
import { OrderPage } from '../pages/OrderPage';
import { AdminPage } from '../pages/AdminPage';
import { PortfolioPage } from '../pages/PortfolioPage';
import { VirtualTourPage } from '../pages/VirtualTourPage';
import { EquipmentPage } from '../pages/EquipmentPage';
import { BlogPage } from '../pages/BlogPage';
import { ContactPage } from '../pages/ContactPage';
import { NotFoundPage } from '../pages/NotFoundPage';

function renderWithRouter(initialEntry: string) {
  return render(
    <StudioProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/virtual-tour" element={<VirtualTourPage />} />
          <Route path="/equipment" element={<EquipmentPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/order" element={<OrderPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>
    </StudioProvider>,
  );
}

describe('Studio Data & Domain Integrity', () => {
  it('provides all 7 core services and >= 6 clearly labeled demo portfolio items', () => {
    expect(DEFAULT_SERVICES).toHaveLength(7);
    const demoPortfolio = DEFAULT_PORTFOLIO.filter((p) => p.isDemo);
    expect(demoPortfolio.length).toBeGreaterThanOrEqual(6);
  });

  it('provides a verified 5-scene 360 tour and a demo tour covering all 5 hotspot types', () => {
    const realTour = DEFAULT_VIRTUAL_TOURS.find((t) => !t.isDemo);
    expect(realTour).toBeDefined();
    expect(realTour?.scenes.length).toBe(5);

    const demoTour = DEFAULT_VIRTUAL_TOURS.find((t) => t.isDemo);
    expect(demoTour).toBeDefined();
    const hotspotTypes = new Set(
      demoTour!.scenes.flatMap((s) => s.hotspots.map((h) => h.hotspotType)),
    );
    expect(hotspotTypes).toEqual(new Set(['scene', 'info', 'image', 'link', 'product']));
  });

  it('provides all 7 equipment categories and 7 blog topic categories', () => {
    expect(DEFAULT_EQUIPMENT.length).toBeGreaterThanOrEqual(7);
    expect(DEFAULT_ARTICLES.length).toBeGreaterThanOrEqual(7);
  });
});

describe('Validation, Security & Anti-Spam Rules', () => {
  it('normalizes Persian/Arabic digits and validates Iranian mobile numbers', () => {
    expect(normalizeIranianPhone('۰۹۱۹۲۶۲۷۱۱۹')).toBe('09192627119');
    expect(validateIranianPhone('۰۹۱۹۲۶۲۷۱۱۹')).toBe(true);
    expect(validateIranianPhone('+989192627119')).toBe(true);
    expect(validateIranianPhone('021123456')).toBe(false);
  });

  it('rejects oversized or disallowed reference files', () => {
    const badMime = new File(['abc'], 'script.exe', { type: 'application/x-msdownload' });
    expect(validateReferenceFiles([badMime])).toMatch(/مجاز نیست/);

    const bigFile = new File([new Uint8Array(MAX_REFERENCE_FILE_BYTES + 1)], 'huge.jpg', {
      type: 'image/jpeg',
    });
    expect(validateReferenceFiles([bigFile])).toMatch(/۱۰ مگابایت/);
  });

  it('blocks honeypot spam and duplicate submissions within 10 minutes', async () => {
    await expect(
      submitOrder({
        customerName: 'بات تست',
        customerPhone: '09121112233',
        serviceSlug: 'filmmaking',
        serviceTitle: 'تصویربرداری تبلیغاتی',
        honeypot: 'http://spam.example',
      }),
    ).rejects.toThrow();

    const first = await submitOrder({
      customerName: 'علی رضایی',
      customerPhone: '09121112233',
      serviceSlug: 'filmmaking',
      serviceTitle: 'تصویربرداری تبلیغاتی',
    });
    expect(first.orderCode).toMatch(/^HNS-[A-Z0-9]{6}$/);

    await expect(
      submitOrder({
        customerName: 'علی رضایی',
        customerPhone: '09121112233',
        serviceSlug: 'filmmaking',
        serviceTitle: 'تصویربرداری تبلیغاتی',
      }),
    ).rejects.toThrow(/درخواست مشابهی/);
  });
});

describe('Pages & Protected Admin Gate Rendering', () => {
  it('renders HomePage hero, services, and virtual tour preview', async () => {
    renderWithRouter('/');
    expect(
      await screen.findByRole('heading', {
        name: /خلق تصاویری که برند شما را متمایز می‌کند/i,
      }),
    ).toBeTruthy();
    expect(screen.getByText(/فضا را از نزدیک تجربه کنید/i)).toBeTruthy();
  });

  it('renders Portfolio, VirtualTour, Equipment, Blog, and custom 404 pages', async () => {
    renderWithRouter('/portfolio');
    expect(await screen.findByText(/نمونه‌کارهای استودیو حسین نفریه/i)).toBeTruthy();

    renderWithRouter('/virtual-tour');
    expect(await screen.findByText(/تور مجازی ۳۶۰ درجه باغ‌ویلای مدرن/i)).toBeTruthy();

    renderWithRouter('/equipment');
    expect(await screen.findByText(/تجهیزات و زیرساخت فنی استودیو/i)).toBeTruthy();

    renderWithRouter('/blog');
    expect(await screen.findByText(/مجله تخصصی تصویرسازی/i)).toBeTruthy();

    renderWithRouter('/unknown-route-xyz');
    expect(await screen.findByText(/صفحه مورد نظر یافت نشد/i)).toBeTruthy();
  });

  it('keeps AdminPanel locked behind auth gate when unauthenticated', async () => {
    renderWithRouter('/admin');
    expect(await screen.findByText(/پنل مدیریت استودیو حسین نفریه/i)).toBeTruthy();
    expect(screen.queryByText(/کل سفارش‌ها/i)).toBeNull();
  });

  it('walks through the 5-step Order Wizard and generates an order code', async () => {
    renderWithRouter('/order?service=virtual-tour-360');
    expect(await screen.findByText(/مرحله ۱: انتخاب خدمت مورد نیاز/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /مرحله بعد/i }));
    expect(await screen.findByText(/مرحله ۲: اطلاعات تماس و مشتری/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/نام و نام خانوادگی/i), {
      target: { value: 'سارا کریمی' },
    });
    fireEvent.change(screen.getByLabelText(/شماره تماس/i), {
      target: { value: '09190001122' },
    });

    fireEvent.click(screen.getByRole('button', { name: /مرحله بعد/i }));
    expect(await screen.findByText(/مرحله ۳: مشخصات پروژه/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/توضیحات پروژه/i), {
      target: { value: 'نیاز به تور مجازی ۳۶۰ درجه برای ویلای ۴۰۰ متری در شهریار' },
    });

    fireEvent.click(screen.getByRole('button', { name: /مرحله بعد/i }));
    expect(await screen.findByText(/مرحله ۴: بودجه تقریبی و زمان‌بندی اجرا/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /مرحله بعد/i }));
    expect(await screen.findByText(/مرحله ۵: فایل‌های مرجع و تأیید نهایی/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /تأیید و ثبت نهایی سفارش/i }));

    await waitFor(() => {
      expect(screen.getByText(/سفارش شما با موفقیت ثبت شد/i)).toBeTruthy();
      expect(screen.getByText(/HNS-[A-Z0-9]{6}/)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /ثبت سفارش جدید/i }));
    expect(await screen.findByText(/مرحله ۱: انتخاب خدمت مورد نیاز/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /مرحله بعد/i }));
    expect((screen.getByLabelText(/نام و نام خانوادگی/i) as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText(/شماره تماس/i) as HTMLInputElement).value).toBe('');
  });

  it('maintains proper heading hierarchy (H1 -> H2) on ContactPage', async () => {
    const { container } = renderWithRouter('/contact');
    expect(await screen.findByRole('heading', { level: 1 })).toBeTruthy();
    const h2s = container.querySelectorAll('h2');
    expect(h2s.length).toBeGreaterThanOrEqual(2);
  });

  it('renders all 9 Admin CMS tabs when authenticated as admin (mocked session)', async () => {
    const spySession = vi.spyOn(studioApi, 'getAdminSession').mockResolvedValueOnce({
      isAdmin: true,
      email: 'admin@hossein-nafarieh.ir',
      userId: 'test-admin-uid',
    });
    const spyOrders = vi.spyOn(studioApi, 'fetchOrdersAdmin').mockResolvedValueOnce([
      {
        id: 'ord-1',
        orderCode: 'HNS-TEST01',
        customerName: 'مشتری آزمایشی',
        customerPhone: '09192627119',
        brandName: 'برند تست',
        serviceSlug: 'virtual-tour-360',
        serviceTitle: 'تور مجازی ۳۶۰ درجه',
        projectType: 'ویلا',
        location: 'شهریار',
        areaSqm: '400',
        sceneCount: '5',
        budgetRange: '۱۵ تا ۳۵ میلیون تومان',
        targetTimeline: '۱ تا ۲ هفته آینده',
        description: 'سفارش آزمایشی برای تست پنل',
        referenceFiles: [],
        status: 'New',
        source: 'order_form',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: [],
      },
    ]);
    const spyMedia = vi.spyOn(studioApi, 'fetchMediaLibraryAdmin').mockResolvedValueOnce([]);

    renderWithRouter('/admin');
    expect(await screen.findByText(/admin@hossein-nafarieh.ir/i)).toBeTruthy();
    expect(screen.getByText(/کل سفارش‌ها/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /سفارش‌ها/i }));
    expect((await screen.findAllByText('HNS-TEST01')).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /نمونه‌کارها/i }));
    expect(await screen.findByText(/گالری تصاویر و ویدئوهای پروژه/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /خدمات/i }));
    expect(await screen.findByText(/ویرایش خدمت/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /تجهیزات/i }));
    expect(await screen.findByText(/مشخصات تجهیز/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /مقالات/i }));
    expect(await screen.findByText(/ویرایشگر مقاله و تنظیمات سئو/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /تورهای ۳۶۰°/i }));
    expect(await screen.findByText(/صحنه‌های تور \(Multi-Scene\)/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /رسانه‌ها/i }));
    expect(await screen.findByText(/کتابخانه رسانه/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /تنظیمات سایت/i }));
    expect(await screen.findByText(/تنظیمات عمومی، لوگو، شبکه‌ها و سئوی سایت/i)).toBeTruthy();

    spySession.mockRestore();
    spyOrders.mockRestore();
    spyMedia.mockRestore();
  });

  it('builds formatted WhatsApp, Telegram, and Tel links on ContactPage dynamically', async () => {
    const msg = buildInquiryMessage({
      customerName: 'مهدی حسینی',
      customerPhone: '09192627119',
      serviceTitle: 'تور مجازی ۳۶۰ درجه',
      description: 'نیاز به بازدید ۳۶۰ ویلا',
    });
    expect(getWhatsAppShareUrl('989192627119', msg)).toContain('https://wa.me/989192627119?text=');
    expect(getTelegramShareUrl('https://t.me/HOSSEIN_NAFARIEH', msg)).toContain(
      'https://t.me/HOSSEIN_NAFARIEH?text=',
    );
    expect(getTelUrl('09192627119')).toBe('tel:09192627119');

    renderWithRouter('/contact');
    const nameInput = await screen.findByLabelText(/نام و نام خانوادگی/i);
    fireEvent.change(nameInput, { target: { value: 'رضا احمدی' } });

    const waLinks = screen.getAllByRole('link', { name: /ارسال در واتساپ/i });
    const tgLinks = screen.getAllByRole('link', { name: /ارسال در تلگرام/i });
    const telLinks = screen.getAllByRole('link', { name: /تماس/i });

    expect(waLinks[0].getAttribute('href')).toContain(encodeURIComponent('رضا احمدی'));
    expect(tgLinks[0].getAttribute('href')).toContain(encodeURIComponent('رضا احمدی'));
    expect(telLinks.some((l) => l.getAttribute('href') === 'tel:09192627119')).toBe(true);
  });
});
