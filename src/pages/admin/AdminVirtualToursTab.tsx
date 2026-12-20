import { lazy, Suspense, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2, Upload } from 'lucide-react';
import {
  deleteVirtualTourAdmin,
  uploadStudioMediaAdmin,
  upsertVirtualTourAdmin,
} from '../../services/studioApi';
import type { HotspotType, VirtualTourHotspot, VirtualTourItem, VirtualTourScene } from '../../types/studio';

const PanoramaViewer = lazy(() =>
  import('../../components/PanoramaViewer').then((m) => ({ default: m.PanoramaViewer })),
);

interface Props {
  tours: VirtualTourItem[];
  onReload: () => Promise<void>;
}

export function AdminVirtualToursTab({ tours, onReload }: Props) {
  const [editing, setEditing] = useState<VirtualTourItem>(() =>
    tours[0]
      ? structuredClone(tours[0])
      : {
          id: '',
          slug: 'new-tour-360',
          title: 'تور مجازی جدید',
          subtitle: '',
          description: '',
          location: '',
          category: 'املاک و ساختمان‌ها',
          areaSqm: '',
          coverImage: 'assets/360/scene-1.jpg',
          defaultSceneKey: 'scene-1',
          scenes: [],
          isDemo: false,
          isFeatured: true,
          status: 'draft',
          sortOrder: 1,
          seoTitle: '',
          seoDescription: '',
        },
  );
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [newHsType, setNewHsType] = useState<HotspotType>('scene');
  const [newHsLabel, setNewHsLabel] = useState('');
  const [newHsDesc, setNewHsDesc] = useState('');
  const [newHsPitch, setNewHsPitch] = useState(-4);
  const [newHsYaw, setNewHsYaw] = useState(0);
  const [newHsTarget, setNewHsTarget] = useState('');
  const [newHsUrl, setNewHsUrl] = useState('');

  const currentScene: VirtualTourScene | undefined = editing.scenes[activeSceneIdx];

  function startNewTour() {
    setEditing({
      id: '',
      slug: `tour-${Date.now()}`,
      title: 'تور مجازی جدید',
      subtitle: 'تور تعاملی ۳۶۰ درجه',
      description: '',
      location: 'تهران، شهریار',
      category: 'املاک و ساختمان‌ها',
      areaSqm: '',
      coverImage: 'assets/360/scene-1.jpg',
      defaultSceneKey: 'scene-1',
      scenes: [
        {
          id: `sc-${Date.now()}`,
          sceneKey: 'scene-1',
          title: 'صحنه ۱: ورودی',
          description: '',
          panoramaUrl: 'assets/360/scene-1.jpg',
          initialYaw: 0,
          initialPitch: 0,
          initialHfov: 115,
          hotspots: [],
          sortOrder: 1,
        },
      ],
      isDemo: false,
      isFeatured: false,
      status: 'draft',
      sortOrder: tours.length + 1,
      seoTitle: '',
      seoDescription: '',
    });
    setActiveSceneIdx(0);
  }

  function addScene() {
    const key = `scene-${editing.scenes.length + 1}-${Date.now().toString().slice(-3)}`;
    const next: VirtualTourScene = {
      id: `sc-${Date.now()}`,
      sceneKey: key,
      title: `صحنه ${editing.scenes.length + 1}`,
      description: '',
      panoramaUrl: 'assets/360/scene-2.jpg',
      initialYaw: 0,
      initialPitch: 0,
      initialHfov: 115,
      hotspots: [],
      sortOrder: editing.scenes.length + 1,
    };
    setEditing((prev) => ({ ...prev, scenes: [...prev.scenes, next] }));
    setActiveSceneIdx(editing.scenes.length);
  }

  function moveScene(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= editing.scenes.length) return;
    const copy = [...editing.scenes];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setEditing((prev) => ({ ...prev, scenes: copy }));
    setActiveSceneIdx(target);
  }

  async function handleUploadPanorama(file: File, forCover = false) {
    setSaving(true);
    setFeedback(null);
    try {
      const uploaded = await uploadStudioMediaAdmin(file, 'panoramas', editing.title);
      if (forCover) {
        setEditing((prev) => ({ ...prev, coverImage: uploaded.publicUrl }));
      } else if (currentScene) {
        setEditing((prev) => ({
          ...prev,
          scenes: prev.scenes.map((s, i) =>
            i === activeSceneIdx ? { ...s, panoramaUrl: uploaded.publicUrl } : s,
          ),
        }));
      }
      setFeedback('تصویر پانوراما با موفقیت در Supabase Storage بارگذاری شد.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'خطا در بارگذاری فایل.');
    } finally {
      setSaving(false);
    }
  }

  function addHotspotToCurrentScene() {
    if (!currentScene || !newHsLabel.trim()) return;
    const hs: VirtualTourHotspot = {
      id: `hs-${Date.now()}`,
      hotspotType: newHsType,
      pitch: newHsPitch,
      yaw: newHsYaw,
      label: newHsLabel.trim(),
      description: newHsDesc.trim(),
      targetSceneKey: newHsType === 'scene' ? newHsTarget || editing.scenes[0]?.sceneKey : undefined,
      imageUrl: newHsType === 'image' ? newHsUrl : undefined,
      linkUrl: newHsType === 'link' ? newHsUrl : undefined,
      productMeta:
        newHsType === 'product'
          ? { title: newHsLabel.trim(), detail: newHsDesc.trim() }
          : undefined,
      sortOrder: currentScene.hotspots.length + 1,
    };
    setEditing((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s, i) =>
        i === activeSceneIdx ? { ...s, hotspots: [...s.hotspots, hs] } : s,
      ),
    }));
    setNewHsLabel('');
    setNewHsDesc('');
    setNewHsUrl('');
  }

  async function handleSaveTour() {
    setSaving(true);
    setFeedback(null);
    try {
      await upsertVirtualTourAdmin(editing);
      await onReload();
      setFeedback('تور مجازی و صحنه‌ها و Hotspotها با موفقیت ذخیره شدند.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'خطا در ذخیره تور مجازی.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteTour(id: string) {
    if (!id || id.startsWith('vt-')) return;
    setSaving(true);
    try {
      await deleteVirtualTourAdmin(id);
      await onReload();
      startNewTour();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tours.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setEditing(structuredClone(t));
                setActiveSceneIdx(0);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-medium border ${
                editing.slug === t.slug
                  ? 'border-[#C5A46D] bg-[#1D1D22] text-[#C5A46D]'
                  : 'border-[#29292E] bg-[#0B0B0D] text-[#F5F3EF]'
              }`}
            >
              {t.title} ({t.status === 'published' ? 'منتشرشده' : 'پیش‌نویس'})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={startNewTour}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#0B0B0D]"
        >
          <Plus className="w-4 h-4" />
          <span>ساخت تور جدید</span>
        </button>
      </div>

      {/* Tour Metadata */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="text"
          value={editing.title}
          onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
          placeholder="عنوان تور"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2.5 text-sm text-[#F5F3EF]"
        />
        <input
          type="text"
          dir="ltr"
          value={editing.slug}
          onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))}
          placeholder="slug-360"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2.5 text-sm text-[#F5F3EF]"
        />
        <select
          value={editing.status}
          onChange={(e) =>
            setEditing((p) => ({ ...p, status: e.target.value as 'published' | 'draft' }))
          }
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2.5 text-sm text-[#F5F3EF]"
        >
          <option value="published">منتشرشده (Published)</option>
          <option value="draft">پیش‌نویس (Draft)</option>
        </select>
        <input
          type="text"
          value={editing.category}
          onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}
          placeholder="دسته‌بندی (املاک، هتل، نمایشگاه...)"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2.5 text-sm text-[#F5F3EF]"
        />
        <input
          type="text"
          value={editing.location}
          onChange={(e) => setEditing((p) => ({ ...p, location: e.target.value }))}
          placeholder="موقعیت"
          className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2.5 text-sm text-[#F5F3EF]"
        />
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
          <Upload className="w-4 h-4" />
          <span>آپلود تصویر شاخص تور</span>
          <input
            type="file"
            accept="image/*"
            className="visually-hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleUploadPanorama(f, true);
            }}
          />
        </label>
        <textarea
          rows={2}
          value={editing.description}
          onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
          placeholder="توضیحات تور مجازی"
          className="sm:col-span-2 lg:col-span-3 rounded-xl border border-[#29292E] bg-[#151519] p-3 text-sm text-[#F5F3EF]"
        />
      </div>

      {/* Scenes & Reordering */}
      <div className="rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#F5F3EF]">صحنه‌های تور (Multi-Scene)</h3>
          <button
            type="button"
            onClick={addScene}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5A46D]/50 px-3 py-1.5 text-xs text-[#C5A46D]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>افزودن صحنه</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {editing.scenes.map((sc, i) => (
            <div
              key={sc.id}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs ${
                i === activeSceneIdx
                  ? 'border-[#C5A46D] bg-[#1D1D22] text-[#C5A46D]'
                  : 'border-[#29292E] bg-[#151519] text-[#F5F3EF]'
              }`}
            >
              <button type="button" onClick={() => setActiveSceneIdx(i)} className="font-medium">
                {i + 1}. {sc.title}
              </button>
              <button type="button" onClick={() => moveScene(i, -1)} aria-label="انتقال به قبل">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => moveScene(i, 1)} aria-label="انتقال به بعد">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {currentScene && (
          <div className="grid grid-cols-1 gap-4 border-t border-[#29292E] pt-4 sm:grid-cols-3">
            <input
              type="text"
              value={currentScene.title}
              onChange={(e) =>
                setEditing((p) => ({
                  ...p,
                  scenes: p.scenes.map((s, idx) =>
                    idx === activeSceneIdx ? { ...s, title: e.target.value } : s,
                  ),
                }))
              }
              placeholder="نام فضا"
              className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
            />
            <input
              type="text"
              dir="ltr"
              value={currentScene.panoramaUrl}
              onChange={(e) =>
                setEditing((p) => ({
                  ...p,
                  scenes: p.scenes.map((s, idx) =>
                    idx === activeSceneIdx ? { ...s, panoramaUrl: e.target.value } : s,
                  ),
                }))
              }
              placeholder="URL تصویر پانورامای Equirectangular"
              className="rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
            />
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C5A46D]/50 bg-[#151519] px-3 py-2 text-xs text-[#C5A46D]">
              <Upload className="w-4 h-4" />
              <span>بارگذاری پانوراما ۳۶۰°</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="visually-hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUploadPanorama(f, false);
                }}
              />
            </label>
          </div>
        )}
      </div>

      {/* Interactive Hotspot Coordinate Picker + Preview */}
      {editing.scenes.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="h-[420px] rounded-2xl border border-[#29292E] bg-[#0B0B0D] grid place-items-center text-xs text-[#99999F]">
                  در حال بارگذاری پیش‌نمایش سازنده تور...
                </div>
              }
            >
              <PanoramaViewer
                tour={editing}
                initialSceneKey={currentScene?.sceneKey}
                heightClass="h-[420px]"
                pickerMode
                onPickCoords={(pitch, yaw) => {
                  setNewHsPitch(pitch);
                  setNewHsYaw(yaw);
                }}
              />
            </Suspense>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-5 space-y-4">
            <h3 className="text-base font-bold text-[#C5A46D]">افزودن Hotspot روی صحنه فعلی</h3>
            <p className="text-xs text-[#99999F]">
              برای انتخاب خودکار مختصات Pitch و Yaw، روی نقطه دلخواه در تصویر پانوراما کلیک کنید.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] text-[#99999F]">Pitch</label>
                <input
                  type="number"
                  step="0.5"
                  value={newHsPitch}
                  onChange={(e) => setNewHsPitch(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#29292E] bg-[#151519] px-2.5 py-1.5 text-sm text-[#F5F3EF]"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#99999F]">Yaw</label>
                <input
                  type="number"
                  step="0.5"
                  value={newHsYaw}
                  onChange={(e) => setNewHsYaw(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#29292E] bg-[#151519] px-2.5 py-1.5 text-sm text-[#F5F3EF]"
                />
              </div>
            </div>

            <select
              value={newHsType}
              onChange={(e) => setNewHsType(e.target.value as HotspotType)}
              className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
            >
              <option value="scene">انتقال به صحنه دیگر</option>
              <option value="info">نمایش توضیحات</option>
              <option value="image">نمایش تصویر</option>
              <option value="link">باز کردن لینک</option>
              <option value="product">معرفی محصول / فضا</option>
            </select>

            <input
              type="text"
              value={newHsLabel}
              onChange={(e) => setNewHsLabel(e.target.value)}
              placeholder="عنوان نقطه تعاملی (Hotspot)"
              className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
            />

            {newHsType === 'scene' && (
              <select
                value={newHsTarget}
                onChange={(e) => setNewHsTarget(e.target.value)}
                className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
              >
                {editing.scenes.map((sc) => (
                  <option key={sc.sceneKey} value={sc.sceneKey}>
                    مقصد: {sc.title}
                  </option>
                ))}
              </select>
            )}

            {(newHsType === 'image' || newHsType === 'link') && (
              <input
                type="text"
                dir="ltr"
                value={newHsUrl}
                onChange={(e) => setNewHsUrl(e.target.value)}
                placeholder={newHsType === 'image' ? 'URL تصویر' : 'URL لینک یا مسیر'}
                className="w-full rounded-xl border border-[#29292E] bg-[#151519] px-3 py-2 text-sm text-[#F5F3EF]"
              />
            )}

            <textarea
              rows={2}
              value={newHsDesc}
              onChange={(e) => setNewHsDesc(e.target.value)}
              placeholder="توضیحات Hotspot"
              className="w-full rounded-xl border border-[#29292E] bg-[#151519] p-2.5 text-sm text-[#F5F3EF]"
            />

            <button
              type="button"
              onClick={addHotspotToCurrentScene}
              className="w-full rounded-xl border border-[#C5A46D] bg-[#C5A46D]/15 py-2 text-xs font-semibold text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D]"
            >
              افزودن Hotspot به صحنه
            </button>

            {currentScene && currentScene.hotspots.length > 0 && (
              <div className="space-y-1.5 border-t border-[#29292E] pt-3 max-h-40 overflow-y-auto">
                {currentScene.hotspots.map((hs) => (
                  <div
                    key={hs.id}
                    className="flex items-center justify-between rounded-lg bg-[#151519] px-3 py-1.5 text-xs"
                  >
                    <span className="truncate text-[#F5F3EF]">
                      [{hs.hotspotType}] {hs.label}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing((p) => ({
                          ...p,
                          scenes: p.scenes.map((s, idx) =>
                            idx === activeSceneIdx
                              ? { ...s, hotspots: s.hotspots.filter((h) => h.id !== hs.id) }
                              : s,
                          ),
                        }))
                      }
                      aria-label={`حذف ${hs.label}`}
                      className="text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {feedback && (
        <div role="status" className="rounded-xl border border-[#C5A46D]/40 bg-[#0B0B0D] px-4 py-3 text-xs text-[#C5A46D]">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#29292E] pt-4">
        {editing.id && !editing.id.startsWith('vt-') ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleDeleteTour(editing.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 px-4 py-2.5 text-xs text-rose-300"
          >
            <Trash2 className="w-4 h-4" />
            <span>حذف تور</span>
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSaveTour()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-6 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#A9824D]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'در حال ذخیره...' : 'ذخیره کامل تور مجازی'}</span>
        </button>
      </div>
    </div>
  );
}
