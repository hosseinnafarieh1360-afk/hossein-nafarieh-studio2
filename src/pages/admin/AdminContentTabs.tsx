import { useState } from 'react';
import { Copy, Plus, Save, Trash2, Upload } from 'lucide-react';
import {
  ARTICLE_CATEGORIES,
  EQUIPMENT_CATEGORIES,
  PORTFOLIO_CATEGORIES,
} from '../../data/seedData';
import {
  deleteArticleAdmin,
  deleteEquipmentAdmin,
  deleteMediaAdmin,
  deletePortfolioAdmin,
  deleteServiceAdmin,
  updateSiteSettingsAdmin,
  uploadStudioMediaAdmin,
  upsertArticleAdmin,
  upsertEquipmentAdmin,
  upsertPortfolioAdmin,
  upsertServiceAdmin,
} from '../../services/studioApi';
import type {
  ArticleItem,
  EquipmentItem,
  MediaLibraryItem,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
} from '../../types/studio';

/* ==========================================================================
   1. PORTFOLIO MANAGER (with direct Image/Video Upload & Sort Order)
   ========================================================================== */
export function AdminPortfolioTab({
  items,
  onReload,
}: {
  items: PortfolioItem[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<Partial<PortfolioItem>>({
    title: '',
    subtitle: '',
    slug: '',
    categorySlug: 'video-reels',
    summary: '',
    coverImage: 'assets/og-image.png',
    videoEmbedUrl: '',
    externalUrl: '',
    virtualTourSlug: '',
    media: [],
    status: 'published',
    isFeatured: false,
    isDemo: false,
    sortOrder: items.length + 1,
  });
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaType, setNewMediaType] = useState<'image' | 'video' | 'embed'>('image');
  const [newMediaCaption, setNewMediaCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleUploadAsset(file: File, target: 'coverImage' | 'videoEmbedUrl' | 'gallery') {
    setUploading(true);
    setMsg(null);
    try {
      const uploaded = await uploadStudioMediaAdmin(file, 'portfolio', form.title || file.name);
      if (target === 'gallery') {
        const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
        setForm((f) => ({
          ...f,
          media: [
            ...(f.media || []),
            {
              id: `pm-${Date.now()}`,
              mediaType,
              url: uploaded.publicUrl,
              caption: file.name,
              altText: f.title || file.name,
              sortOrder: (f.media?.length || 0) + 1,
            },
          ],
        }));
      } else {
        setForm((f) => ({ ...f, [target]: uploaded.publicUrl }));
      }
      setMsg('فایل با موفقیت آپلود و به پروژه متصل شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا در آپلود فایل');
    } finally {
      setUploading(false);
    }
  }

  function addGalleryMediaItem() {
    if (!newMediaUrl.trim()) return;
    setForm((f) => ({
      ...f,
      media: [
        ...(f.media || []),
        {
          id: `pm-${Date.now()}`,
          mediaType: newMediaType,
          url: newMediaUrl.trim(),
          caption: newMediaCaption.trim(),
          altText: form.title || newMediaCaption.trim(),
          sortOrder: (f.media?.length || 0) + 1,
        },
      ],
    }));
    setNewMediaUrl('');
    setNewMediaCaption('');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await upsertPortfolioAdmin({
        ...form,
        slug: form.slug || `project-${Date.now()}`,
      });
      await onReload();
      setMsg('نمونه‌کار با موفقیت ذخیره شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا در ذخیره');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5 space-y-2 max-h-[600px] overflow-y-auto">
        <button
          type="button"
          onClick={() =>
            setForm({
              title: '',
              subtitle: '',
              slug: `project-${Date.now()}`,
              categorySlug: 'video-reels',
              summary: '',
              coverImage: 'assets/og-image.png',
              videoEmbedUrl: '',
              externalUrl: '',
              virtualTourSlug: '',
              status: 'published',
              sortOrder: items.length + 1,
            })
          }
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5A46D] py-2.5 text-xs font-semibold text-[#C5A46D]"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن پروژه جدید</span>
        </button>

        {items.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3"
          >
            <button
              type="button"
              onClick={() => setForm(p)}
              className="text-right flex-1 min-w-0"
            >
              <p className="truncate text-sm font-bold text-[#F5F3EF]">{p.title}</p>
              <p className="text-[11px] text-[#99999F]">
                {p.categoryLabel} · {p.status === 'published' ? 'منتشرشده' : 'پیش‌نویس'} · ترتیب {p.sortOrder}
              </p>
            </button>
            {!p.id.startsWith('pf-') && (
              <button
                type="button"
                onClick={() => void deletePortfolioAdmin(p.id).then(onReload)}
                aria-label={`حذف ${p.title}`}
                className="text-rose-400 p-1.5"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="lg:col-span-7 rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 space-y-3">
        <h3 className="text-base font-bold text-[#C5A46D]">ویرایش / افزودن نمونه‌کار</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="عنوان پروژه"
            value={form.title || ''}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <input
            required
            dir="ltr"
            placeholder="slug"
            value={form.slug || ''}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <select
            value={form.categorySlug || 'video-reels'}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                categorySlug: e.target.value as PortfolioItem['categorySlug'],
              }))
            }
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          >
            {PORTFOLIO_CATEGORIES.filter((c) => c.slug !== 'all').map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={form.status || 'published'}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value as 'published' | 'draft' }))
              }
              className="flex-1 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
            >
              <option value="published">منتشرشده</option>
              <option value="draft">پیش‌نویس</option>
            </select>
            <input
              type="number"
              aria-label="ترتیب نمایش"
              placeholder="ترتیب"
              value={form.sortOrder ?? 1}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
              className="w-20 rounded-xl border border-[#29292E] bg-[#151519] px-2.5 py-2 text-sm text-[#F5F3EF]"
            />
          </div>
        </div>

        <input
          placeholder="زیرعنوان کوتاه"
          value={form.subtitle || ''}
          onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
          <input
            dir="ltr"
            placeholder="آدرس تصویر شاخص (Cover Image URL)"
            value={form.coverImage || ''}
            onChange={(e) => setForm((f) => ({ ...f, coverImage: e.target.value }))}
            className="sm:col-span-8 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <label className="sm:col-span-4 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? '...' : 'آپلود تصویر'}</span>
            <input
              type="file"
              accept="image/*"
              className="visually-hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUploadAsset(f, 'coverImage');
              }}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
          <input
            dir="ltr"
            placeholder="لینک Embed یا فایل ویدئو (اختیاری)"
            value={form.videoEmbedUrl || ''}
            onChange={(e) => setForm((f) => ({ ...f, videoEmbedUrl: e.target.value }))}
            className="sm:col-span-8 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <label className="sm:col-span-4 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? '...' : 'آپلود ویدئو'}</span>
            <input
              type="file"
              accept="video/mp4,video/webm"
              className="visually-hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUploadAsset(f, 'videoEmbedUrl');
              }}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            dir="ltr"
            placeholder="لینک خارجی وب‌سایت (اختیاری)"
            value={form.externalUrl || ''}
            onChange={(e) => setForm((f) => ({ ...f, externalUrl: e.target.value }))}
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <input
            dir="ltr"
            placeholder="اسلاگ تور ۳۶۰ مرتبط (اختیاری)"
            value={form.virtualTourSlug || ''}
            onChange={(e) => setForm((f) => ({ ...f, virtualTourSlug: e.target.value }))}
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
        </div>

        <textarea
          rows={3}
          placeholder="خلاصه و توضیحات پروژه"
          value={form.summary || ''}
          onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
        />

        {/* Portfolio Gallery Media Editor */}
        <div className="rounded-xl border border-[#29292E] bg-[#151519] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#C5A46D]">گالری تصاویر و ویدئوهای پروژه</p>
            <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] text-[#C5A46D] hover:underline">
              <Upload className="w-3.5 h-3.5" />
              <span>آپلود به گالری</span>
              <input
                type="file"
                accept="image/*,video/mp4,video/webm"
                className="visually-hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUploadAsset(f, 'gallery');
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <select
              value={newMediaType}
              onChange={(e) => setNewMediaType(e.target.value as 'image' | 'video' | 'embed')}
              className="sm:col-span-3 rounded-lg border border-[#29292E] bg-[#0B0B0D] px-2.5 py-1.5 text-xs text-[#F5F3EF]"
            >
              <option value="image">تصویر</option>
              <option value="video">ویدئو</option>
              <option value="embed">Embed</option>
            </select>
            <input
              dir="ltr"
              placeholder="URL رسانه گالری"
              value={newMediaUrl}
              onChange={(e) => setNewMediaUrl(e.target.value)}
              className="sm:col-span-5 rounded-lg border border-[#29292E] bg-[#0B0B0D] px-2.5 py-1.5 text-xs text-[#F5F3EF]"
            />
            <input
              placeholder="توضیح کوتاه"
              value={newMediaCaption}
              onChange={(e) => setNewMediaCaption(e.target.value)}
              className="sm:col-span-3 rounded-lg border border-[#29292E] bg-[#0B0B0D] px-2.5 py-1.5 text-xs text-[#F5F3EF]"
            />
            <button
              type="button"
              onClick={addGalleryMediaItem}
              className="sm:col-span-1 rounded-lg border border-[#C5A46D]/60 text-xs text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D]"
              aria-label="افزودن به گالری"
            >
              +
            </button>
          </div>

          {(form.media || []).length > 0 && (
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {(form.media || []).map((m, idx) => (
                <div
                  key={m.id || idx}
                  className="flex items-center justify-between rounded-lg bg-[#0B0B0D] px-3 py-1.5 text-xs"
                >
                  <span className="truncate text-[#F5F3EF]">
                    [{m.mediaType}] {m.caption || m.url}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        media: (f.media || []).filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-rose-400"
                    aria-label="حذف آیتم گالری"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-[#F5F3EF]">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(form.isFeatured)}
              onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
              className="accent-[#C5A46D]"
            />
            نمایش در صفحه اصلی (منتخب)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(form.isDemo)}
              onChange={(e) => setForm((f) => ({ ...f, isDemo: e.target.checked }))}
              className="accent-[#C5A46D]"
            />
            برچسب نمونه آزمایشی (Demo)
          </label>
        </div>

        {msg && <p className="text-xs text-[#C5A46D]">{msg}</p>}
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]"
        >
          <Save className="w-4 h-4" />
          <span>ذخیره نمونه‌کار</span>
        </button>
      </form>
    </div>
  );
}

/* ==========================================================================
   2. SERVICES MANAGER
   ========================================================================== */
export function AdminServicesTab({
  items,
  onReload,
}: {
  items: ServiceItem[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<Partial<ServiceItem>>(items[0] || {});
  const [msg, setMsg] = useState<string | null>(null);

  async function handleUploadCover(file: File) {
    setMsg(null);
    try {
      const uploaded = await uploadStudioMediaAdmin(file, 'services', form.title || file.name);
      setForm((f) => ({ ...f, coverImage: uploaded.publicUrl }));
      setMsg('تصویر شاخص خدمت آپلود شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا در آپلود');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await upsertServiceAdmin(form);
      await onReload();
      setMsg('خدمت با موفقیت ذخیره شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-2">
        <button
          type="button"
          onClick={() =>
            setForm({
              title: 'خدمت جدید',
              slug: `service-${Date.now()}`,
              englishTitle: 'New Service',
              coverImage: 'assets/og-image.png',
              shortDesc: '',
              fullDesc: '',
              sortOrder: items.length + 1,
              isPublished: true,
            })
          }
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5A46D] py-2.5 text-xs font-semibold text-[#C5A46D]"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن خدمت</span>
        </button>
        {items.map((s) => (
          <div key={s.id} className="flex items-center justify-between rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3">
            <button type="button" onClick={() => setForm(s)} className="text-right flex-1">
              <p className="text-sm font-bold text-[#F5F3EF]">{s.title}</p>
              <p className="text-[11px] text-[#99999F]">
                ترتیب: {s.sortOrder} · {s.isPublished ? 'منتشرشده' : 'پیش‌نویس'}
              </p>
            </button>
            {!s.id.startsWith('srv-') && (
              <button type="button" onClick={() => void deleteServiceAdmin(s.id).then(onReload)} className="text-rose-400">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="lg:col-span-8 rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 space-y-3">
        <h3 className="text-base font-bold text-[#C5A46D]">ویرایش خدمت</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            value={form.title || ''}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="عنوان فارسی"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <input
            dir="ltr"
            value={form.englishTitle || ''}
            onChange={(e) => setForm((f) => ({ ...f, englishTitle: e.target.value }))}
            placeholder="English Title"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <input
            dir="ltr"
            value={form.slug || ''}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            placeholder="slug"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={form.sortOrder ?? 1}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
              placeholder="ترتیب نمایش"
              className="w-24 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
            />
            <label className="flex items-center gap-2 text-xs text-[#F5F3EF]">
              <input
                type="checkbox"
                checked={form.isPublished ?? true}
                onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                className="accent-[#C5A46D]"
              />
              منتشرشده در سایت
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
          <input
            dir="ltr"
            value={form.coverImage || ''}
            onChange={(e) => setForm((f) => ({ ...f, coverImage: e.target.value }))}
            placeholder="آدرس تصویر شاخص"
            className="sm:col-span-8 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <label className="sm:col-span-4 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
            <Upload className="w-3.5 h-3.5" />
            <span>آپلود تصویر</span>
            <input
              type="file"
              accept="image/*"
              className="visually-hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUploadCover(f);
              }}
            />
          </label>
        </div>

        <textarea
          rows={2}
          value={form.shortDesc || ''}
          onChange={(e) => setForm((f) => ({ ...f, shortDesc: e.target.value }))}
          placeholder="توضیح کوتاه"
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
        />
        <textarea
          rows={4}
          value={form.fullDesc || ''}
          onChange={(e) => setForm((f) => ({ ...f, fullDesc: e.target.value }))}
          placeholder="توضیحات کامل صفحه خدمت"
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
        />
        {msg && <p className="text-xs text-[#C5A46D]">{msg}</p>}
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]">
          <Save className="w-4 h-4" />
          <span>ذخیره خدمت</span>
        </button>
      </form>
    </div>
  );
}

/* ==========================================================================
   3. EQUIPMENT MANAGER
   ========================================================================== */
export function AdminEquipmentTab({
  items,
  onReload,
}: {
  items: EquipmentItem[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<Partial<EquipmentItem>>(items[0] || {});
  const [specsText, setSpecsText] = useState((items[0]?.specs || []).join('\n'));
  const [msg, setMsg] = useState<string | null>(null);

  async function handleUploadImg(file: File) {
    setMsg(null);
    try {
      const uploaded = await uploadStudioMediaAdmin(file, 'equipment', form.name || file.name);
      setForm((f) => ({ ...f, imageUrl: uploaded.publicUrl }));
      setMsg('تصویر تجهیز آپلود شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا در آپلود');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await upsertEquipmentAdmin({
        ...form,
        slug: form.slug || `eq-${Date.now()}`,
        specs: specsText.split('\n').map((l) => l.trim()).filter(Boolean),
      });
      await onReload();
      setMsg('تجهیز با موفقیت ذخیره شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-2">
        <button
          type="button"
          onClick={() => {
            setForm({
              name: '',
              model: '',
              slug: `eq-${Date.now()}`,
              categorySlug: 'cameras',
              imageUrl: 'assets/og-image.png',
              isVerified: true,
              isPublished: true,
              sortOrder: items.length + 1,
            });
            setSpecsText('');
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5A46D] py-2.5 text-xs font-semibold text-[#C5A46D]"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن تجهیز جدید</span>
        </button>
        {items.map((eq) => (
          <div key={eq.id} className="flex items-center justify-between rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3">
            <button
              type="button"
              onClick={() => {
                setForm(eq);
                setSpecsText(eq.specs.join('\n'));
              }}
              className="text-right flex-1"
            >
              <p className="text-sm font-bold text-[#F5F3EF]">{eq.name}</p>
              <p className="text-[11px] text-[#99999F]">{eq.model}</p>
            </button>
            {!eq.id.startsWith('eq-') && (
              <button type="button" onClick={() => void deleteEquipmentAdmin(eq.id).then(onReload)} className="text-rose-400">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="lg:col-span-8 rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 space-y-3">
        <h3 className="text-base font-bold text-[#C5A46D]">مشخصات تجهیز</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            value={form.name || ''}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="نام تجهیز"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <input
            value={form.model || ''}
            onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
            placeholder="مدل دقیق تأییدشده"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <select
            value={form.categorySlug || 'cameras'}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                categorySlug: e.target.value as EquipmentItem['categorySlug'],
              }))
            }
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          >
            {EQUIPMENT_CATEGORIES.filter((c) => c.slug !== 'all').map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            value={form.usageSummary || ''}
            onChange={(e) => setForm((f) => ({ ...f, usageSummary: e.target.value }))}
            placeholder="کاربرد اصلی"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
          <input
            dir="ltr"
            value={form.imageUrl || ''}
            onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
            placeholder="آدرس تصویر تجهیز"
            className="sm:col-span-8 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <label className="sm:col-span-4 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
            <Upload className="w-3.5 h-3.5" />
            <span>آپلود تصویر</span>
            <input
              type="file"
              accept="image/*"
              className="visually-hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUploadImg(f);
              }}
            />
          </label>
        </div>

        <textarea
          rows={3}
          value={specsText}
          onChange={(e) => setSpecsText(e.target.value)}
          placeholder="مشخصات فنی (هر خط یک مورد)"
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
        />
        <textarea
          rows={3}
          value={form.description || ''}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="توضیحات"
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
        />
        <div className="flex flex-wrap gap-4 text-xs text-[#F5F3EF]">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isVerified ?? true}
              onChange={(e) => setForm((f) => ({ ...f, isVerified: e.target.checked }))}
              className="accent-[#C5A46D]"
            />
            تأییدشده استودیو
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isPublished ?? true}
              onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
              className="accent-[#C5A46D]"
            />
            منتشرشده
          </label>
        </div>
        {msg && <p className="text-xs text-[#C5A46D]">{msg}</p>}
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]">
          <Save className="w-4 h-4" />
          <span>ذخیره تجهیز</span>
        </button>
      </form>
    </div>
  );
}

/* ==========================================================================
   4. ARTICLES CMS (with Cover Image Upload, Reading Time & SEO)
   ========================================================================== */
export function AdminArticlesTab({
  items,
  onReload,
}: {
  items: ArticleItem[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<Partial<ArticleItem>>(items[0] || {});
  const [msg, setMsg] = useState<string | null>(null);

  async function handleUploadCover(file: File) {
    setMsg(null);
    try {
      const uploaded = await uploadStudioMediaAdmin(file, 'articles', form.title || file.name);
      setForm((f) => ({ ...f, coverImage: uploaded.publicUrl }));
      setMsg('تصویر شاخص مقاله آپلود شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا در آپلود');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await upsertArticleAdmin({
        ...form,
        slug: form.slug || `article-${Date.now()}`,
      });
      await onReload();
      setMsg('مقاله با موفقیت ذخیره شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-2 max-h-[580px] overflow-y-auto">
        <button
          type="button"
          onClick={() =>
            setForm({
              title: '',
              slug: `article-${Date.now()}`,
              categorySlug: 'cinematography',
              authorName: 'حسین نفریه',
              coverImage: 'assets/og-image.png',
              readingTimeMin: 5,
              excerpt: '',
              content: '',
              status: 'draft',
            })
          }
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5A46D] py-2.5 text-xs font-semibold text-[#C5A46D]"
        >
          <Plus className="w-4 h-4" />
          <span>مقاله جدید</span>
        </button>
        {items.map((a) => (
          <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#29292E] bg-[#0B0B0D] p-3">
            <button type="button" onClick={() => setForm(a)} className="text-right flex-1 min-w-0">
              <p className="truncate text-sm font-bold text-[#F5F3EF]">{a.title}</p>
              <p className="text-[11px] text-[#99999F]">{a.categoryLabel} · {a.status}</p>
            </button>
            {!a.id.startsWith('art-') && (
              <button type="button" onClick={() => void deleteArticleAdmin(a.id).then(onReload)} className="text-rose-400">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="lg:col-span-8 rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 space-y-3">
        <h3 className="text-base font-bold text-[#C5A46D]">ویرایشگر مقاله و تنظیمات سئو</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            value={form.title || ''}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="عنوان مقاله"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <input
            required
            dir="ltr"
            value={form.slug || ''}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            placeholder="article-slug"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <select
            value={form.categorySlug || 'cinematography'}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                categorySlug: e.target.value as ArticleItem['categorySlug'],
              }))
            }
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          >
            {ARTICLE_CATEGORIES.filter((c) => c.slug !== 'all').map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={form.status || 'published'}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value as 'published' | 'draft' }))
              }
              className="flex-1 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
            >
              <option value="published">منتشرشده</option>
              <option value="draft">پیش‌نویس</option>
            </select>
            <input
              type="number"
              min={1}
              aria-label="زمان مطالعه (دقیقه)"
              value={form.readingTimeMin ?? 5}
              onChange={(e) => setForm((f) => ({ ...f, readingTimeMin: Number(e.target.value) }))}
              className="w-20 rounded-xl border border-[#29292E] bg-[#151519] px-2.5 py-2 text-sm text-[#F5F3EF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
          <input
            dir="ltr"
            value={form.coverImage || ''}
            onChange={(e) => setForm((f) => ({ ...f, coverImage: e.target.value }))}
            placeholder="تصویر شاخص مقاله (Cover Image URL)"
            className="sm:col-span-8 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <label className="sm:col-span-4 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
            <Upload className="w-3.5 h-3.5" />
            <span>آپلود تصویر شاخص</span>
            <input
              type="file"
              accept="image/*"
              className="visually-hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUploadCover(f);
              }}
            />
          </label>
        </div>

        <input
          value={form.excerpt || ''}
          onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
          placeholder="خلاصه مقاله"
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <textarea
          rows={6}
          value={form.content || ''}
          onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
          placeholder="متن مقاله (از ## برای تیترها استفاده کنید)"
          className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={form.seoTitle || ''}
            onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
            placeholder="عنوان سئو (SEO Title)"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
          <input
            value={form.seoDescription || ''}
            onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
            placeholder="توضیحات متا (Meta Description)"
            className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
          />
        </div>
        {msg && <p className="text-xs text-[#C5A46D]">{msg}</p>}
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]">
          <Save className="w-4 h-4" />
          <span>ذخیره مقاله</span>
        </button>
      </form>
    </div>
  );
}

/* ==========================================================================
   5. MEDIA LIBRARY
   ========================================================================== */
export function AdminMediaTab({
  media,
  onReload,
}: {
  media: MediaLibraryItem[];
  onReload: () => Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadStudioMediaAdmin(file, 'general', file.name);
      await onReload();
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[#F5F3EF]">کتابخانه رسانه (Media Library)</h3>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#0B0B0D]">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'در حال آپلود...' : 'آپلود تصویر یا ویدئو'}</span>
          <input
            type="file"
            accept="image/*,video/mp4,video/webm"
            className="visually-hidden"
            onChange={handleUpload}
          />
        </label>
      </div>

      {media.length === 0 ? (
        <p className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-8 text-center text-sm text-[#99999F]">
          هنوز فایلی در Media Library ذخیره نشده است.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {media.map((m) => (
            <div key={m.id} className="overflow-hidden rounded-2xl border border-[#29292E] bg-[#0B0B0D]">
              {m.mimeType.startsWith('image/') ? (
                <img src={m.publicUrl} alt={m.altText} className="h-36 w-full object-cover" />
              ) : (
                <div className="h-36 grid place-items-center text-xs text-[#C5A46D]">فایل ویدئویی</div>
              )}
              <div className="p-3 space-y-2">
                <p className="truncate text-xs text-[#F5F3EF]">{m.fileName}</p>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => void navigator.clipboard.writeText(m.publicUrl)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#C5A46D]"
                  >
                    <Copy className="w-3 h-3" />
                    کپی لینک
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteMediaAdmin(m.id, m.storagePath).then(onReload)}
                    className="text-rose-400"
                    aria-label="حذف فایل"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   6. SITE SETTINGS (Complete Brand, Socials, Logo Upload, Contact & SEO)
   ========================================================================== */
export function AdminSettingsTab({
  settings,
  onReload,
}: {
  settings: SiteSettings;
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleUploadLogo(file: File) {
    setMsg(null);
    try {
      const uploaded = await uploadStudioMediaAdmin(file, 'brand', 'studio-logo');
      setForm((f) => ({ ...f, logoUrl: uploaded.publicUrl }));
      setMsg('لوگوی جدید آپلود شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا در آپلود لوگو');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await updateSiteSettingsAdmin(form);
      await onReload();
      setMsg('تنظیمات سایت ذخیره شد.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'خطا');
    }
  }

  return (
    <form onSubmit={handleSave} className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-6 space-y-4">
      <h3 className="text-base font-bold text-[#C5A46D]">تنظیمات عمومی، لوگو، شبکه‌ها و سئوی سایت</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <input
          value={form.brandNameFa}
          onChange={(e) => setForm((f) => ({ ...f, brandNameFa: e.target.value }))}
          placeholder="نام فارسی برند"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <input
          dir="ltr"
          value={form.brandNameEn}
          onChange={(e) => setForm((f) => ({ ...f, brandNameEn: e.target.value }))}
          placeholder="English Brand Name"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <input
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          placeholder="شماره تماس"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <input
          value={form.whatsappNumber}
          onChange={(e) => setForm((f) => ({ ...f, whatsappNumber: e.target.value }))}
          placeholder="شماره واتساپ (989...)"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <input
          value={form.instagramHandle}
          onChange={(e) => setForm((f) => ({ ...f, instagramHandle: e.target.value }))}
          placeholder="شناسه اینستاگرام"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <input
          dir="ltr"
          value={form.instagramUrl}
          onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
          placeholder="لینک اینستاگرام"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <input
          dir="ltr"
          value={form.telegramUrl}
          onChange={(e) => setForm((f) => ({ ...f, telegramUrl: e.target.value }))}
          placeholder="لینک تلگرام"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <input
          dir="ltr"
          value={form.aparatUrl}
          onChange={(e) => setForm((f) => ({ ...f, aparatUrl: e.target.value }))}
          placeholder="لینک آپارات"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
        <input
          dir="ltr"
          value={form.logoUrl}
          onChange={(e) => setForm((f) => ({ ...f, logoUrl: e.target.value }))}
          placeholder="مسیر یا URL لوگو"
          className="sm:col-span-8 rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
        />
        <label className="sm:col-span-4 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
          <Upload className="w-3.5 h-3.5" />
          <span>آپلود لوگوی جدید</span>
          <input
            type="file"
            accept="image/*"
            className="visually-hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleUploadLogo(f);
            }}
          />
        </label>
      </div>

      <input
        value={form.footerCopyright}
        onChange={(e) => setForm((f) => ({ ...f, footerCopyright: e.target.value }))}
        placeholder="متن کپی‌رایت فوتر"
        className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
      />
      <textarea
        rows={2}
        value={form.address}
        onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
        placeholder="آدرس استودیو"
        className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
      />
      <input
        value={form.seoDefaultTitle}
        onChange={(e) => setForm((f) => ({ ...f, seoDefaultTitle: e.target.value }))}
        placeholder="عنوان پیش‌فرض سئو"
        className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
      />
      <textarea
        rows={2}
        value={form.seoDefaultDescription}
        onChange={(e) => setForm((f) => ({ ...f, seoDefaultDescription: e.target.value }))}
        placeholder="توضیحات پیش‌فرض سئو"
        className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
      />
      {msg && <p className="text-xs text-[#C5A46D]">{msg}</p>}
      <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]">
        <Save className="w-4 h-4" />
        <span>ذخیره تنظیمات</span>
      </button>
    </form>
  );
}
