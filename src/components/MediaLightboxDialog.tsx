import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  const isWebsite = item?.kind === 'website';

  function isOutside(e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={item?.title || 'پیش‌نمایش'}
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
      className={
        isWebsite
          ? 'relative h-[min(92dvh,844px)] w-[min(95vw,412px)] overflow-hidden rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-0 text-[#F5F3EF] shadow-2xl'
          : 'w-[min(94vw,980px)] rounded-2xl border border-[#29292E] bg-[#151519] text-[#F5F3EF] shadow-2xl'
      }
    >
      {item && isWebsite && (
        <div className="relative h-full w-full bg-[#0B0B0D]">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="خروج"
            title="خروج"
            className="absolute top-3 left-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A46D]/70 bg-[#0B0B0D]/90 text-[#F5F3EF] shadow-lg backdrop-blur-sm hover:bg-[#C5A46D] hover:text-[#0B0B0D] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <iframe
            src={item.url}
            title={item.title}
            className="h-full w-full border-0 bg-[#0B0B0D]"
            allowFullScreen
          />
        </div>
      )}

      {item && !isWebsite && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-[#29292E] px-5 py-4">
            <div className="min-w-0">
              <h1 id="lightbox-title" className="truncate text-base sm:text-lg font-bold text-[#F5F3EF]">
                {item.title}
              </h1>
              {item.subtitle && (
                <p className="truncate text-xs sm:text-sm text-[#99999F] mt-0.5">{item.subtitle}</p>
              )}
            </div>
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label="بستن پیش‌نمایش"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-[#0B0B0D] p-3 sm:p-5">
            {item.kind === 'image' ? (
              <img
                src={resolveAssetPath(item.url)}
                alt={item.title}
                className="mx-auto max-h-[72dvh] w-auto rounded-xl object-contain"
              />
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
