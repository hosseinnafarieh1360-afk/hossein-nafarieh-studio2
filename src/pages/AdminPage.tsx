import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Settings,
  ShoppingBag,
} from 'lucide-react';
import { useStudio } from '../context/studioContextDef';
import {
  fetchMediaLibraryAdmin,
  fetchOrdersAdmin,
  getAdminSession,
  signOutAdmin,
} from '../services/studioApi';
import type { MediaLibraryItem, OrderItem } from '../types/studio';
import { usePageSeo } from '../utils/seo';
import { AdminAuthGate } from './admin/AdminAuthGate';
import {
  AdminArticlesTab,
  AdminEquipmentTab,
  AdminMediaTab,
  AdminPortfolioTab,
  AdminServicesTab,
  AdminSettingsTab,
} from './admin/AdminContentTabs';
import { AdminOrdersTab } from './admin/AdminOrdersTab';
import { AdminVirtualToursTab } from './admin/AdminVirtualToursTab';

type AdminTab =
  | 'dashboard'
  | 'orders'
  | 'portfolio'
  | 'services'
  | 'equipment'
  | 'articles'
  | 'virtual-tours'
  | 'media'
  | 'settings';

const ADMIN_NAV: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { id: 'orders', label: 'سفارش‌ها', icon: ShoppingBag },
  { id: 'portfolio', label: 'نمونه‌کارها', icon: Briefcase },
  { id: 'services', label: 'خدمات', icon: FolderKanban },
  { id: 'equipment', label: 'تجهیزات', icon: Cpu },
  { id: 'articles', label: 'مقالات', icon: BookOpen },
  { id: 'virtual-tours', label: 'تورهای ۳۶۰°', icon: Compass },
  { id: 'media', label: 'رسانه‌ها', icon: ImageIcon },
  { id: 'settings', label: 'تنظیمات سایت', icon: Settings },
];

export function AdminPage() {
  const { settings, services, portfolio, equipment, articles, virtualTours, refreshAll } =
    useStudio();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [media, setMedia] = useState<MediaLibraryItem[]>([]);

  usePageSeo({
    title: 'پنل مدیریت | استودیو حسین نفریه',
    description: 'پنل مدیریت اختصاصی استودیو حسین نفریه',
    path: '/admin',
  });

  const loadProtectedData = useCallback(async () => {
    await refreshAll();
    try {
      const [ord, med] = await Promise.all([
        fetchOrdersAdmin(),
        fetchMediaLibraryAdmin(),
      ]);
      setOrders(ord);
      setMedia(med);
    } catch {
      // ignore if user not yet admin
    }
  }, [refreshAll]);

  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        const session = await getAdminSession();
        if (!active) return;
        setIsAdmin(session.isAdmin);
        setAdminEmail(session.email);
        if (session.isAdmin) {
          await loadProtectedData();
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    }
    void verify();
    return () => {
      active = false;
    };
  }, [loadProtectedData]);

  async function handleLogout() {
    await signOutAdmin();
    setIsAdmin(false);
    setAdminEmail(null);
    setOrders([]);
    setMedia([]);
  }

  if (checkingAuth) {
    return (
      <div className="min-h-[65vh] grid place-items-center text-sm text-[#99999F]">
        در حال بررسی سطح دسترسی مدیر...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <AdminAuthGate
        onAuthenticated={(email) => {
          setIsAdmin(true);
          setAdminEmail(email);
          void loadProtectedData();
        }}
      />
    );
  }

  const newOrdersCount = orders.filter((o) => o.status === 'New').length;
  const inProgressCount = orders.filter((o) => o.status === 'In Progress').length;
  const completedCount = orders.filter((o) => o.status === 'Completed').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#29292E] bg-[#151519] p-5">
        <div>
          <h1 className="text-xl font-bold text-[#F5F3EF]">پنل مدیریت استودیو حسین نفریه</h1>
          <p className="text-xs text-[#99999F] mt-1">
            مدیر متصل: <bdi dir="ltr" className="text-[#C5A46D]">{adminEmail}</bdi>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-2 text-xs text-[#F5F3EF] hover:border-rose-500/50 hover:text-rose-300"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>خروج امن</span>
        </button>
      </div>

      {/* Navigation Strip */}
      <nav aria-label="بخش‌های پنل مدیریت" className="flex items-center gap-2 overflow-x-auto pb-1">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#C5A46D] text-[#0B0B0D] font-semibold'
                  : 'border border-[#29292E] bg-[#151519] text-[#F5F3EF] hover:border-[#C5A46D]/60'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <div className="rounded-3xl border border-[#29292E] bg-[#151519] p-5 sm:p-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <h2 className="text-lg font-bold text-[#F5F3EF]">نمای کلی و آمار سیستم</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#99999F]">کل سفارش‌ها</p>
                <p className="mt-2 text-2xl font-extrabold text-[#F5F3EF]">{orders.length}</p>
              </div>
              <div className="rounded-2xl border border-[#C5A46D]/40 bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#C5A46D]">سفارش‌های جدید (New)</p>
                <p className="mt-2 text-2xl font-extrabold text-[#C5A46D]">{newOrdersCount}</p>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#99999F]">در حال اجرا</p>
                <p className="mt-2 text-2xl font-extrabold text-[#F5F3EF]">{inProgressCount}</p>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#99999F]">تکمیل‌شده</p>
                <p className="mt-2 text-2xl font-extrabold text-emerald-400">{completedCount}</p>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#99999F]">تعداد نمونه‌کارها</p>
                <p className="mt-2 text-2xl font-extrabold text-[#F5F3EF]">{portfolio.length}</p>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#99999F]">تعداد مقالات</p>
                <p className="mt-2 text-2xl font-extrabold text-[#F5F3EF]">{articles.length}</p>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#99999F]">تورهای مجازی ۳۶۰°</p>
                <p className="mt-2 text-2xl font-extrabold text-[#F5F3EF]">{virtualTours.length}</p>
              </div>
              <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5">
                <p className="text-xs text-[#99999F]">تجهیزات ثبت‌شده</p>
                <p className="mt-2 text-2xl font-extrabold text-[#F5F3EF]">{equipment.length}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#C5A46D]">فعالیت‌های اخیر (آخرین سفارش‌ها)</h3>
              {orders.length === 0 ? (
                <p className="text-xs text-[#99999F]">هنوز سفارشی در پایگاه داده ثبت نشده است.</p>
              ) : (
                <div className="space-y-2">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-4 py-3 text-xs"
                    >
                      <span className="font-bold text-[#F5F3EF]">
                        {o.customerName} — {o.serviceTitle}
                      </span>
                      <span className="font-latin text-[#C5A46D]" dir="ltr">
                        {o.orderCode} · {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <AdminOrdersTab orders={orders} onReload={loadProtectedData} />
        )}
        {activeTab === 'portfolio' && (
          <AdminPortfolioTab items={portfolio} onReload={loadProtectedData} />
        )}
        {activeTab === 'services' && (
          <AdminServicesTab items={services} onReload={loadProtectedData} />
        )}
        {activeTab === 'equipment' && (
          <AdminEquipmentTab items={equipment} onReload={loadProtectedData} />
        )}
        {activeTab === 'articles' && (
          <AdminArticlesTab items={articles} onReload={loadProtectedData} />
        )}
        {activeTab === 'virtual-tours' && (
          <AdminVirtualToursTab tours={virtualTours} onReload={loadProtectedData} />
        )}
        {activeTab === 'media' && (
          <AdminMediaTab media={media} onReload={loadProtectedData} />
        )}
        {activeTab === 'settings' && (
          <AdminSettingsTab settings={settings} onReload={loadProtectedData} />
        )}
      </div>
    </div>
  );
}
