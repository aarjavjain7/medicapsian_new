import { useEffect, useRef, useState } from 'react';
import type { PaperItem } from '../data/papers';
import { fetchContributionBlob, type ContributionItem } from '../lib/contributions';
import { renderPdfBlobToPageUrls } from '../lib/pdfUtils';

export type PreviewTarget =
  | { type: 'static'; paper: PaperItem }
  | { type: 'contribution'; item: ContributionItem };

interface PaperLightboxProps {
  target: PreviewTarget | null;
  onClose: () => void;
  onDownloadStatic: (paper: PaperItem) => void;
  onDownloadContribution: (item: ContributionItem) => void;
}

export function PaperLightbox({
  target,
  onClose,
  onDownloadStatic,
  onDownloadContribution,
}: PaperLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const [dynamicPages, setDynamicPages] = useState<string[]>([]);
  const [loadingPages, setLoadingPages] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!target) {
      setDynamicPages([]);
      setLoadingPages(false);
      setLoadError('');
      return;
    }

    if (backdropRef.current) backdropRef.current.scrollTop = 0;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  useEffect(() => {
    if (!target || target.type !== 'contribution') return;

    let cancelled = false;
    let objectUrlToRevoke: string | null = null;

    const load = async () => {
      setLoadingPages(true);
      setLoadError('');
      setDynamicPages([]);

      try {
        const blob = await fetchContributionBlob(target.item);
        if (cancelled) return;

        if (target.item.mimeType.startsWith('image/')) {
          objectUrlToRevoke = URL.createObjectURL(blob);
          setDynamicPages([objectUrlToRevoke]);
        } else if (target.item.mimeType === 'application/pdf') {
          const pages = await renderPdfBlobToPageUrls(blob);
          if (cancelled) return;
          if (pages.length === 0) {
            setLoadError('Could not render pages in browser. Use Download PDF to open it.');
          } else {
            setDynamicPages(pages);
          }
        } else {
          setLoadError('Preview is not available for this file type. Use Download to open it.');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Could not load document preview.',
          );
        }
      } finally {
        if (!cancelled) setLoadingPages(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
      if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
    };
  }, [target]);

  if (!target) return null;

  const title =
    target.type === 'static' ? target.paper.title : target.item.title;
  const pageUrls =
    target.type === 'static' ? target.paper.pageUrls : dynamicPages;
  const downloadLabel =
    target.type === 'static' || target.item.mimeType === 'application/pdf'
      ? 'Download PDF'
      : 'Download';

  return (
    <div
      ref={backdropRef}
      className="es-lb"
      role="dialog"
      aria-modal="true"
      aria-label="Document preview"
      onClick={(e) => {
        if (
          e.target === backdropRef.current ||
          (e.target as HTMLElement).dataset.pg === 'true'
        ) {
          onClose();
        }
      }}
    >
      <div className="es-lbt">
        <b className="truncate">{title}</b>
        <span className="flex-1" />
        <button
          type="button"
          className="es-btn es-btn-p"
          onClick={() => {
            if (target.type === 'static') {
              onDownloadStatic(target.paper);
            } else {
              onDownloadContribution(target.item);
            }
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {downloadLabel}
        </button>
        <button
          ref={closeBtnRef}
          type="button"
          className="es-btn es-btn-g"
          onClick={onClose}
        >
          Close
        </button>
      </div>

      <div className="es-pg" data-pg="true">
        {loadingPages && (
          <div className="rounded-2xl bg-white/10 border border-white/20 text-white p-10 text-center">
            <p className="font-semibold text-base">Loading pages from MEDIBUDDY...</p>
            <p className="text-sm text-white/75 mt-1">Preparing preview for you</p>
          </div>
        )}

        {loadError && !loadingPages && (
          <div className="rounded-2xl bg-white/10 border border-white/20 text-white p-8 text-center">
            <p className="text-sm text-white/90">{loadError}</p>
          </div>
        )}

        {pageUrls.map((src, index) => (
          <img
            key={`${title}-${index}`}
            src={src}
            alt={`${title}, page ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
