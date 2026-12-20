import { useEffect, useId, useRef, useState } from 'react';
import {
  Compass,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Maximize2,
  Package,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { PannellumHotSpot, PannellumSceneConfig, PannellumViewerInstance } from '../types/pannellum';
import type { VirtualTourHotspot, VirtualTourItem, VirtualTourScene } from '../types/studio';
import { resolveAssetPath } from '../utils/assetPath';

interface PanoramaViewerProps {
  tour: VirtualTourItem;
  initialSceneKey?: string;
  heightClass?: string;
  pickerMode?: boolean;
  onPickCoords?: (pitch: number, yaw: number) => void;
  onSceneChange?: (sceneKey: string) => void;
}

export function PanoramaViewer({
  tour,
  initialSceneKey,
  heightClass = 'h-[440px] sm:h-[540px] lg:h-[620px]',
  pickerMode = false,
  onPickCoords,
  onSceneChange,
}: PanoramaViewerProps) {
  const viewerDomId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<PannellumViewerInstance | null>(null);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  const onSceneChangeRef = useRef(onSceneChange);
  const tourRef = useRef(tour);
  const initialSceneKeyRef = useRef(initialSceneKey);

  useEffect(() => {
    navigateRef.current = navigate;
    onSceneChangeRef.current = onSceneChange;
    tourRef.current = tour;
    initialSceneKeyRef.current = initialSceneKey;
  });

  const startScene =
    tour.scenes.find((s) => s.sceneKey === initialSceneKey) ||
    tour.scenes.find((s) => s.sceneKey === tour.defaultSceneKey) ||
    tour.scenes[0];

  const [activeSceneKey, setActiveSceneKey] = useState<string>(startScene?.sceneKey || '');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [activeHotspotModal, setActiveHotspotModal] = useState<VirtualTourHotspot | null>(null);
  const hotspotDialogRef = useRef<HTMLDialogElement>(null);

  const activeScene: VirtualTourScene | undefined =
    tour.scenes.find((s) => s.sceneKey === activeSceneKey) || startScene;

  useEffect(() => {
    if (activeHotspotModal && hotspotDialogRef.current && !hotspotDialogRef.current.open) {
      hotspotDialogRef.current.showModal();
    } else if (!activeHotspotModal && hotspotDialogRef.current?.open) {
      hotspotDialogRef.current.close();
    }
  }, [activeHotspotModal]);

  const scenesSignature = JSON.stringify(
    tour.scenes.map((s) => ({
      k: s.sceneKey,
      t: s.title,
      u: s.panoramaUrl,
      y: s.initialYaw,
      p: s.initialPitch,
      h: s.initialHfov,
      hs: s.hotspots,
    })),
  );

  useEffect(() => {
    let disposed = false;

    async function initViewer() {
      const currentTour = tourRef.current;
      const requestedSceneKey = initialSceneKeyRef.current;
      const firstMatch =
        currentTour.scenes.find((s) => s.sceneKey === requestedSceneKey) ||
        currentTour.scenes.find((s) => s.sceneKey === currentTour.defaultSceneKey) ||
        currentTour.scenes[0];

      if (!containerRef.current || currentTour.scenes.length === 0) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setLoadError(null);

      try {
        await Promise.all([
          import('pannellum/build/pannellum.css'),
          import('pannellum/build/pannellum.js'),
        ]);
      } catch {
        if (!disposed) {
          setLoadError('بارگذاری موتور نمایشگر ۳۶۰ درجه با خطا مواجه شد.');
          setIsLoading(false);
        }
        return;
      }

      if (disposed || !containerRef.current || !window.pannellum) return;

      const scenesConfig: Record<string, PannellumSceneConfig> = {};

      for (const sc of currentTour.scenes) {
        const hotSpots: PannellumHotSpot[] = sc.hotspots.map((hs) => {
          const isSceneLink = hs.hotspotType === 'scene' && Boolean(hs.targetSceneKey);
          return {
            pitch: hs.pitch,
            yaw: hs.yaw,
            type: isSceneLink ? 'scene' : 'info',
            text: hs.label,
            sceneId: isSceneLink ? hs.targetSceneKey : undefined,
            cssClass: 'hns-hotspot',
            clickHandlerFunc: isSceneLink
              ? undefined
              : () => {
                  if (hs.hotspotType === 'link' && hs.linkUrl) {
                    if (hs.linkUrl.startsWith('/')) {
                      navigateRef.current(hs.linkUrl);
                    } else {
                      window.open(hs.linkUrl, '_blank', 'noopener,noreferrer');
                    }
                    return;
                  }
                  setActiveHotspotModal(hs);
                },
          };
        });

        scenesConfig[sc.sceneKey] = {
          title: sc.title,
          type: 'equirectangular',
          panorama: resolveAssetPath(sc.panoramaUrl),
          yaw: sc.initialYaw,
          pitch: sc.initialPitch,
          hfov: sc.initialHfov || 115,
          hotSpots,
        };
      }

      if (viewerRef.current) {
        try {
          viewerRef.current.destroy();
        } catch {
          // ignore destroy errors
        }
        viewerRef.current = null;
      }

      const firstKey = firstMatch?.sceneKey || currentTour.scenes[0].sceneKey;
      setActiveSceneKey(firstKey);

      const instance = window.pannellum.viewer(containerRef.current, {
        default: {
          firstScene: firstKey,
          sceneFadeDuration: 700,
          autoLoad: true,
          hfov: firstMatch?.initialHfov || 115,
          minHfov: 45,
          maxHfov: 140,
          showControls: false,
          compass: true,
        },
        scenes: scenesConfig,
      });

      instance.on('load', () => {
        if (!disposed) setIsLoading(false);
      });

      instance.on('scenechange', (nextSceneKey: string) => {
        if (!disposed) {
          setActiveSceneKey(nextSceneKey);
          onSceneChangeRef.current?.(nextSceneKey);
        }
      });

      instance.on('error', () => {
        if (!disposed) {
          setLoadError('امکان بارگذاری تصویر پانوراما وجود ندارد.');
          setIsLoading(false);
        }
      });

      viewerRef.current = instance;
    }

    void initViewer();

    return () => {
      disposed = true;
      if (viewerRef.current) {
        try {
          viewerRef.current.destroy();
        } catch {
          // ignore cleanup
        }
        viewerRef.current = null;
      }
    };
  }, [tour.id, tour.slug, tour.defaultSceneKey, scenesSignature, initialSceneKey]);

  function handleSelectScene(sceneKey: string) {
    if (!viewerRef.current || sceneKey === activeSceneKey) return;
    setIsLoading(true);
    setActiveSceneKey(sceneKey);
    viewerRef.current.loadScene(sceneKey);
    onSceneChange?.(sceneKey);
  }

  function handleResetView() {
    if (!viewerRef.current || !activeScene) return;
    viewerRef.current.setPitch(activeScene.initialPitch || 0);
    viewerRef.current.setYaw(activeScene.initialYaw || 0);
    viewerRef.current.setHfov(activeScene.initialHfov || 115);
  }

  function handleZoom(delta: number) {
    if (!viewerRef.current) return;
    const current = viewerRef.current.getHfov();
    const next = Math.max(45, Math.min(140, current + delta));
    viewerRef.current.setHfov(next);
  }

  function handleFullscreen() {
    viewerRef.current?.toggleFullscreen();
  }

  function handleContainerClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!pickerMode || !onPickCoords || !viewerRef.current) return;
    const coords = viewerRef.current.mouseEventToCoords(e.nativeEvent);
    if (Array.isArray(coords) && coords.length === 2) {
      onPickCoords(Number(coords[0].toFixed(2)), Number(coords[1].toFixed(2)));
    }
  }

  return (
    <div className="rounded-2xl border border-[#29292E] bg-[#151519] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
      {/* Top Info & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#29292E] bg-[#151519] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D1D22] border border-[#C5A46D]/40 text-[#C5A46D]">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#F5F3EF]">
              {activeScene?.title || tour.title}
            </p>
            <p className="truncate text-xs text-[#99999F]">
              {activeScene?.description || tour.subtitle}
            </p>
          </div>
          {tour.isDemo && (
            <span className="shrink-0 rounded-full border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#C5A46D]">
              محیط آزمایشی Demo
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5" role="toolbar" aria-label="کنترل‌های نمایشگر ۳۶۰ درجه">
          <button
            type="button"
            onClick={() => handleZoom(-15)}
            aria-label="بزرگ‌نمایی"
            title="بزرگ‌نمایی"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(15)}
            aria-label="کوچک‌نمایی"
            title="کوچک‌نمایی"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="بازگشت به نمای اولیه"
            title="بازگشت به نمای اولیه"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#29292E] bg-[#1D1D22] px-2.5 text-xs text-[#F5F3EF] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">نمای اولیه</span>
          </button>
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            aria-expanded={showHelp}
            aria-label="راهنمای استفاده از تور ۳۶۰ درجه"
            title="راهنمای استفاده"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs transition-colors ${
              showHelp
                ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                : 'border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">راهنما</span>
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="نمایش تمام‌صفحه"
            title="تمام‌صفحه"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Help Guide Strip */}
      {showHelp && (
        <div className="border-b border-[#29292E] bg-[#1D1D22] px-4 py-3 text-xs sm:text-sm text-[#F5F3EF]/90 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            <span>• چرخش ۳۶۰ درجه: کشیدن با ماوس یا لمس انگشت</span>
            <span>• زوم: اسکرول ماوس، دو انگشت در موبایل یا دکمه‌های +/-</span>
            <span>• جابه‌جایی: کلیک روی نقاط طلایی (Hotspot) یا نوار صحنه‌های پایین</span>
          </div>
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="text-xs text-[#C5A46D] hover:underline"
          >
            بستن راهنما
          </button>
        </div>
      )}

      {/* 360 Viewport Canvas */}
      <div className={`relative w-full ${heightClass} bg-[#0B0B0D]`}>
        <div
          id={viewerDomId}
          ref={containerRef}
          onClick={handleContainerClick}
          className={`h-full w-full ${pickerMode ? 'cursor-crosshair' : ''}`}
          aria-label={`نمایشگر تعاملی ۳۶۰ درجه ${tour.title}`}
        />

        {pickerMode && (
          <div className="pointer-events-none absolute top-3 right-3 z-20 rounded-lg border border-[#C5A46D] bg-[#0B0B0D]/85 px-3 py-1.5 text-xs text-[#C5A46D]">
            حالت انتخاب مختصات: روی نقطه دلخواه در تصویر کلیک کنید
          </div>
        )}

        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0B0B0D]/80 backdrop-blur-sm"
          >
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#29292E] border-t-[#C5A46D]" />
            <p className="text-sm text-[#F5F3EF]">در حال بارگذاری تصویر پانورامای ۳۶۰ درجه...</p>
          </div>
        )}

        {loadError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#0B0B0D]/90 p-6 text-center">
            <p className="text-sm text-[#F5F3EF]">{loadError}</p>
            <p className="text-xs text-[#99999F]">
              لطفاً اتصال اینترنت یا پشتیبانی WebGL مرورگر خود را بررسی کنید.
            </p>
          </div>
        )}
      </div>

      {/* Multi-Scene Switcher */}
      <div
        className="flex flex-wrap items-center gap-2 border-t border-[#29292E] bg-[#151519] px-4 py-3"
        role="group"
        aria-label="فهرست صحنه‌های تور مجازی"
      >
        <span className="text-xs text-[#99999F] ml-1">فضاهای تور:</span>
        {tour.scenes.map((scene, index) => {
          const isActive = scene.sceneKey === activeSceneKey;
          return (
            <button
              key={scene.id || scene.sceneKey}
              type="button"
              onClick={() => handleSelectScene(scene.sceneKey)}
              aria-pressed={isActive}
              className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#C5A46D] text-[#0B0B0D] font-semibold'
                  : 'border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D]/60'
              }`}
            >
              {index + 1}. {scene.title}
            </button>
          );
        })}
      </div>

      {/* Hotspot Detail Native Dialog (info / image / product) */}
      <dialog
        ref={hotspotDialogRef}
        aria-labelledby="hs-dialog-title"
        onClose={() => setActiveHotspotModal(null)}
        onClick={(e) => {
          if (e.target === hotspotDialogRef.current) setActiveHotspotModal(null);
        }}
        className="w-[min(92vw,540px)] rounded-2xl border border-[#29292E] bg-[#151519] text-[#F5F3EF] shadow-2xl"
      >
        {activeHotspotModal && (
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#29292E] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D1D22] border border-[#C5A46D]/50 text-[#C5A46D]">
                  {activeHotspotModal.hotspotType === 'image' ? (
                    <ImageIcon className="w-4 h-4" aria-hidden="true" />
                  ) : activeHotspotModal.hotspotType === 'product' ? (
                    <Package className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Info className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
                <h1 id="hs-dialog-title" className="text-base font-bold text-[#F5F3EF]">
                  {activeHotspotModal.label}
                </h1>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setActiveHotspotModal(null)}
                aria-label="بستن جزئیات نقطه تعاملی"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {activeHotspotModal.imageUrl && (
              <img
                src={resolveAssetPath(activeHotspotModal.imageUrl)}
                alt={activeHotspotModal.label}
                className="w-full max-h-64 rounded-xl object-cover border border-[#29292E]"
              />
            )}

            {activeHotspotModal.productMeta?.title && (
              <div className="rounded-xl border border-[#C5A46D]/30 bg-[#1D1D22] p-3.5">
                <p className="text-sm font-semibold text-[#C5A46D]">
                  {activeHotspotModal.productMeta.title}
                </p>
                {activeHotspotModal.productMeta.detail && (
                  <p className="text-xs text-[#99999F] mt-1">
                    {activeHotspotModal.productMeta.detail}
                  </p>
                )}
              </div>
            )}

            <p className="text-sm leading-7 text-[#F5F3EF]/90">
              {activeHotspotModal.description}
            </p>

            {activeHotspotModal.linkUrl && (
              <a
                href={activeHotspotModal.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#0B0B0D]"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>مشاهده لینک مرتبط</span>
              </a>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
