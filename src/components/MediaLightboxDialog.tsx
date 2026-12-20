import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Monitor, Smartphone, X } from 'lucide-react';
import { resolveAssetPath } from '../utils/assetPath';

export interface LightboxPayload {
  title: string;
  subtitle?: string;
  kind: 'image' | 'embed' | 'website';
  url: string;
}

interface Props {
  item: LightboxPayload | null;
  onClose: () => void;
}

export function MediaLightboxDialog({ item, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const [viewMode, setViewMode] = useState<'mobile' | 'desktop'>('mobile');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (item && !dialog.open) {
      setViewMode('mobile');
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  const isWebsiteMobile = item?.kind === 'website' && viewMode === 'mobile';

  function isOutside(e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lightbox-title"
      onClose={onClose}
      onPointerDown={(e) => {
        if (dialogRef.current) {
          pressedOutsideRef.current = isOutside(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (dialogRef.current && pressedOutsideRef.current && isOutside(e, dialogRef.current)) {
          onClose();
        }
      }}
      className={`${
        isWebsiteMobile ? 'w-[min(95vw,520px)]' : 'w-[min(94vw,980px)]'
      } rounded-2xl border border-[#29292E] bg-[#151519] text-[#F5F3EF] shadow-2xl transition-[width] duration-300`}
    >
      {item && (
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#29292E] px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <h1 id="lightbox-title" className="truncate text-base sm:text-lg font-bold text-[#F5F3EF]">
                {item.title}
              </h1>
              {item.subtitle && (
                <p className="truncate text-xs sm:text-sm text-[#99999F] mt-0.5">{item.subtitle}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {item.kind === 'website' && (
                <>
                  <div
                    role="group"
                    aria-label="حالت نمایش وب‌سایت"
                    className="inline-flex items-center rounded-lg border border-[#29292E] bg-[#0B0B0D] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('mobile')}
                      aria-pressed={viewMode === 'mobile'}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        viewMode === 'mobile'
                          ? 'bg-[#C5A46D] text-[#0B0B0D]'
                          : 'text-[#99999F] hover:text-[#F5F3EF]'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>موبایل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('desktop')}
                      aria-pressed={viewMode === 'desktop'}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        viewMode === 'desktop'
                          ? 'bg-[#C5A46D] text-[#0B0B0D]'
                          : 'text-[#99999F] hover:text-[#F5F3EF]'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>دسکتاپ</span>
                    </button>
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5A46D]/50 px-3 py-1.5 text-xs text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>باز کردن سایت</span>
                  </a>
                </>
              )}
              <button
                type="button"
                autoFocus
                onClick={onClose}
                aria-label="بستن پیش‌نمایش"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="bg-[#0B0B0D] p-3 sm:p-5">
            {item.kind === 'image' ? (
              <img
                src={resolveAssetPath(item.url)}
                alt={item.title}
                className="mx-auto max-h-[72dvh] w-auto rounded-xl object-contain"
              />
            ) : isWebsiteMobile ? (
              <div className="mx-auto flex flex-col items-center">
                <div className="flex w-[min(100%,390px)] flex-col overflow-hidden rounded-[2.25rem] border-[6px] border-[#29292E] bg-[#151519] shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-1 ring-[#C5A46D]/25">
                  <div className="flex items-center justify-center bg-[#151519] py-2">
                    <span className="h-1.5 w-16 rounded-full bg-[#29292E]" aria-hidden="true" />
                  </div>
                  <div className="h-[min(68dvh,680px)] w-full overflow-hidden bg-white">
                    <iframe
                      src={item.url}
                      title={`${item.title} (نمای موبایل)`}
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex items-center justify-center bg-[#151519] py-2">
                    <span className="h-1 w-24 rounded-full bg-[#29292E]" aria-hidden="true" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#29292E] bg-[#0B0B0D]">
                <iframe
                  src={item.url}
                  title={item.title}
                  className="h-full w-full border-0"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
