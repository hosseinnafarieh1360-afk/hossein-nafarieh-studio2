import { useMemo, useState } from 'react';
import { Download, FileText, MessageSquarePlus, Search } from 'lucide-react';
import {
  addOrderNoteAdmin,
  exportOrdersCsv,
  getOrderReferenceSignedUrl,
  updateOrderStatusAdmin,
} from '../../services/studioApi';
import type { OrderItem, OrderStatus } from '../../types/studio';

const ORDER_STATUSES: OrderStatus[] = [
  'New',
  'Reviewing',
  'Quoted',
  'In Progress',
  'Completed',
  'Cancelled',
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  New: 'border-[#C5A46D] text-[#C5A46D] bg-[#C5A46D]/10',
  Reviewing: 'border-sky-500/50 text-sky-300 bg-sky-950/30',
  Quoted: 'border-amber-500/50 text-amber-300 bg-amber-950/30',
  'In Progress': 'border-indigo-500/50 text-indigo-300 bg-indigo-950/30',
  Completed: 'border-emerald-500/50 text-emerald-300 bg-emerald-950/30',
  Cancelled: 'border-rose-500/50 text-rose-300 bg-rose-950/30',
};

interface Props {
  orders: OrderItem[];
  onReload: () => Promise<void>;
}

export function AdminOrdersTab({ orders, onReload }: Props) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(orders[0]?.id || null);
  const [noteText, setNoteText] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q) ||
        o.brandName.toLowerCase().includes(q) ||
        o.serviceTitle.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const selected = orders.find((o) => o.id === selectedId) || filtered[0] || null;

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setBusy(true);
    try {
      await updateOrderStatusAdmin(orderId, nextStatus);
      await onReload();
    } finally {
      setBusy(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteText.trim()) return;
    setBusy(true);
    try {
      await addOrderNoteAdmin(selected.id, noteText.trim());
      setNoteText('');
      await onReload();
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenFile(storagePath: string) {
    const url = await getOrderReferenceSignedUrl(storagePath);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[240px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#99999F]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی کد، نام، شماره یا برند..."
              className="min-h-11 w-full rounded-xl border border-[#29292E] bg-[#0B0B0D] pr-9 pl-3 text-sm text-[#F5F3EF]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="فیلتر وضعیت سفارش"
            className="min-h-11 rounded-xl border border-[#29292E] bg-[#0B0B0D] px-3 text-sm text-[#F5F3EF]"
          >
            <option value="ALL">همه وضعیت‌ها ({orders.length})</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => exportOrdersCsv(filtered)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#C5A46D]/50 bg-[#0B0B0D] px-4 py-2 text-xs font-semibold text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D]"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>خروجی CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2.5 max-h-[620px] overflow-y-auto pl-1">
          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-6 text-center text-sm text-[#99999F]">
              سفارشی یافت نشد.
            </p>
          ) : (
            filtered.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setSelectedId(o.id)}
                className={`w-full rounded-2xl border p-4 text-right transition-colors ${
                  selected?.id === o.id
                    ? 'border-[#C5A46D] bg-[#1D1D22]'
                    : 'border-[#29292E] bg-[#0B0B0D] hover:border-[#C5A46D]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-latin text-xs font-bold text-[#C5A46D]" dir="ltr">
                    {o.orderCode}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-latin ${STATUS_BADGE[o.status]}`}>
                    {o.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-[#F5F3EF]">{o.customerName}</p>
                <p className="text-xs text-[#99999F]">{o.serviceTitle || o.serviceSlug}</p>
                <p className="mt-2 text-[11px] text-[#99999F]">
                  {new Date(o.createdAt).toLocaleString('fa-IR')}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#29292E] pb-4">
                <div>
                  <span className="font-latin text-xs text-[#C5A46D]" dir="ltr">
                    {selected.orderCode}
                  </span>
                  <h2 className="text-lg font-bold text-[#F5F3EF]">{selected.customerName}</h2>
                  <p className="font-latin text-xs text-[#99999F]" dir="ltr">
                    {selected.customerPhone}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="order-status-select" className="text-xs text-[#99999F]">
                    وضعیت:
                  </label>
                  <select
                    id="order-status-select"
                    disabled={busy}
                    value={selected.status}
                    onChange={(e) =>
                      void handleStatusChange(selected.id, e.target.value as OrderStatus)
                    }
                    className="rounded-lg border border-[#29292E] bg-[#151519] px-3 py-1.5 text-xs font-latin text-[#F5F3EF]"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs sm:text-sm">
                <div>
                  <dt className="text-[#99999F]">خدمت</dt>
                  <dd className="text-[#F5F3EF] font-medium">{selected.serviceTitle}</dd>
                </div>
                <div>
                  <dt className="text-[#99999F]">نام برند</dt>
                  <dd className="text-[#F5F3EF]">{selected.brandName || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#99999F]">موقعیت / فضا</dt>
                  <dd className="text-[#F5F3EF]">
                    {[selected.location, selected.areaSqm, selected.sceneCount]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#99999F]">بودجه و زمان‌بندی</dt>
                  <dd className="text-[#F5F3EF]">
                    {[selected.budgetRange, selected.targetTimeline].filter(Boolean).join(' · ') || '—'}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-[#29292E] bg-[#151519] p-4 space-y-1">
                <p className="text-xs font-semibold text-[#C5A46D]">توضیحات مشتری:</p>
                <p className="text-sm leading-7 text-[#F5F3EF]/90">
                  {selected.description || 'توضیحی ثبت نشده است.'}
                </p>
              </div>

              {/* Attached Customer Files */}
              {selected.referenceFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#C5A46D]">فایل‌های پیوست مشتری:</p>
                  <div className="flex flex-wrap gap-2">
                    {selected.referenceFiles.map((f, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => f.storagePath && void handleOpenFile(f.storagePath)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#151519] px-3 py-1.5 text-xs text-[#F5F3EF] hover:border-[#C5A46D]"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#C5A46D]" />
                        <span>{f.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Internal Notes */}
              <div className="space-y-3 border-t border-[#29292E] pt-4">
                <h3 className="text-sm font-bold text-[#F5F3EF]">یادداشت‌های داخلی مدیر</h3>
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="ثبت یادداشت پیگیری..."
                    className="flex-1 rounded-xl border border-[#29292E] bg-[#151519] px-3.5 py-2 text-sm text-[#F5F3EF]"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#0B0B0D]"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                    <span>ثبت</span>
                  </button>
                </form>

                <div className="space-y-2">
                  {(selected.notes || []).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#29292E] bg-[#151519] px-3.5 py-2.5 text-xs"
                    >
                      <p className="text-[#F5F3EF]">{n.note}</p>
                      <p className="mt-1 text-[10px] text-[#99999F]">
                        {new Date(n.createdAt).toLocaleString('fa-IR')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-8 text-center text-sm text-[#99999F]">
              یک سفارش را برای مشاهده جزئیات انتخاب کنید.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
