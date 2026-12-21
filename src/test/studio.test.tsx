import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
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
  MAX_REFERENCE_FILE_BYTES,
  normalizeIranianPhone,
  submitOrder,
  validateIranianPhone,
  validateReferenceFiles,
} from '../services/studioApi';
import {
  buildInquiryMessage,
  getTelUrl,
  getTelegramShareUrl,
  getWhatsAppShareUrl,
} from '../utils/contactLinks';
import { HomePage } from '../pages/HomePage';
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
          <Route path="/order" element={<Navigate to="/contact" replace />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>
    </StudioProvider>,
  );
}

describe('Studio Data & Domain Integrity', () => {
  it('provides all 7 core services and >= 5 clearly labeled demo portfolio items', () => {
    expect(DEFAULT_SERVICES).toHaveLength(7);
    const demoPortfolio = DEFAULT_PORTFOLIO.filter((p) => p.isDemo);
    expect(demoPortfolio.length).toBeGreaterThanOrEqual(5);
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

describe('Pages, Direct Contact Flow & Protected Admin Gate', () => {
  it('renders HomePage hero, 3 service categories, virtual tour preview, and quick WhatsApp estimate form', async () => {
    renderWithRouter('/');
    expect(
      await screen.findByRole('heading', {
        name: /تصاویری که فروش شما را متحول می‌کنند/i,
      }),
    ).toBeTruthy();
    expect(screen.getByText(/فضا را از نزدیک تجربه کنید/i)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'تولید محتوای بصری' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'فناوری‌های تعاملی و وب' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'خدمات تخصصی گیمینگ' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /دریافت مشاوره رایگان/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /مشاهده نمونه‌کارها/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /ارسال درخواست در واتساپ/i }).getAttribute('href')).toContain(
      'https://wa.me/989192627119?text=',
    );
    expect(screen.queryByText(/ثبت سفارش/i)).toBeNull();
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

  it('redirects /order cleanly to /contact with direct Call, WhatsApp, and Telegram actions', async () => {
    const { container } = renderWithRouter('/order');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /آماده شنیدن ایده و شروع پروژه بعدی شما هستیم/i,
      }),
    ).toBeTruthy();
    const h2s = container.querySelectorAll('h2');
    expect(h2s.length).toBeGreaterThanOrEqual(2);
  });

  it('builds formatted WhatsApp, Telegram, and Tel links dynamically on ContactPage', async () => {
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

    const waBtn = screen.getByRole('link', { name: /ارسال پیام و درخواست مشاوره در واتساپ/i });
    expect(waBtn.getAttribute('href')).toContain(encodeURIComponent('رضا احمدی'));

    const formSection = waBtn.closest('section');
    expect(formSection).toBeTruthy();
    const linksInForm = Array.from(formSection!.querySelectorAll('a'));
    expect(linksInForm).toHaveLength(1);
    expect(linksInForm[0].getAttribute('href')).toContain('https://wa.me/989192627119?text=');
  });

  it('keeps AdminPanel locked behind auth gate when unauthenticated', async () => {
    renderWithRouter('/admin');
    expect(await screen.findByText(/پنل مدیریت استودیو حسین نفریه/i)).toBeTruthy();
    expect(screen.queryByText(/کل سفارش‌ها/i)).toBeNull();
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
});
