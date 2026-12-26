import type { ContributionItem } from '../lib/contributions';
import { useInteractiveCard } from '../lib/interactive';
import { formatBytes } from '../lib/pdfUtils';

interface ContributionCardProps {
  item: ContributionItem;
  index?: number;
  canDelete: boolean;
  deleting?: boolean;
  showSubjectBadge?: boolean;
  onPreview: (item: ContributionItem) => void;
  onDownload: (item: ContributionItem) => void;
  onDelete: (item: ContributionItem) => void;
}

function DownloadIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        d="M14 4h6v6M10 14 20 4M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M3 6h18M9 6V4h6v2m-7 0v14a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ContributionCard({
  item,
  index = 0,
  canDelete,
  deleting = false,
  showSubjectBadge = false,
  onPreview,
  onDownload,
  onDelete,
}: ContributionCardProps) {
  const cardHandlers = useInteractiveCard(6);
  const isExternal = item.storageMode === 'external-link';
  const kindLabel = item.kind === 'notes' ? 'Notes' : 'PYQ';
  const badgeText = item.tag || (item.examSession ? item.examSession : kindLabel);
  const dateLabel = item.createdAtMs
    ? new Date(item.createdAtMs).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : 'Just added';

  const metaParts = [
    showSubjectBadge ? item.subjectTitle : null,
    item.examSession || null,
    isExternal ? 'External link' : formatBytes(item.fileSizeBytes),
    `By ${item.uploaderName}`,
    dateLabel,
  ].filter(Boolean);

  return (
    <article
      className="es-card mb-contrib-card"
      style={{ '--d': Math.min(index, 6) * 80 } as React.CSSProperties}
      {...cardHandlers}
    >
      <button
        type="button"
        className="es-th"
        aria-label={isExternal ? `Open ${item.title}` : `Preview ${item.title}`}
        onClick={() => (isExternal ? onDownload(item) : onPreview(item))}
      >
        {item.thumbDataUrl ? (
          <img src={item.thumbDataUrl} alt="" />
        ) : (
          <div className="mb-thumb-placeholder">
            <span className="mb-thumb-kicker">
              {item.kind === 'notes' ? 'NOTES' : 'QUESTION PAPER'}
            </span>
            <strong>{item.subjectTitle}</strong>
            <small>{isExternal ? 'Shared Cloud Link' : item.filename}</small>
          </div>
        )}
        <span className="es-tag">{badgeText}</span>
        <span className="mb-kind-chip">
          {item.kind === 'notes' ? 'Notes' : 'Community PYQ'}
        </span>
      </button>

      <div className="es-cb">
        <div className="flex items-start justify-between gap-2">
          <h3 className="flex-1 min-w-0 break-words">{item.title}</h3>
          {canDelete && (
            <button
              type="button"
              className="mb-del-btn"
              title="Remove upload"
              aria-label={`Remove ${item.title}`}
              disabled={deleting}
              onClick={() => onDelete(item)}
            >
              <TrashIcon />
            </button>
          )}
        </div>
        <p className="break-words">{metaParts.join(' · ')}</p>
        {item.description && (
          <p className="text-[13px]! opacity-90 line-clamp-2 break-words">
            {item.description}
          </p>
        )}

        <div className="es-ac">
          {!isExternal && (
            <button
              type="button"
              className="es-btn es-btn-o"
              onClick={() => onPreview(item)}
            >
              Preview
            </button>
          )}
          <button
            type="button"
            className="es-btn es-btn-p"
            onClick={() => onDownload(item)}
          >
            {isExternal ? <ExternalIcon /> : <DownloadIcon />}
            <span>
              {isExternal
                ? 'Open link'
                : item.mimeType === 'application/pdf'
                  ? 'Download PDF'
                  : 'Download'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
