import { useEffect } from 'react';
import type { User } from 'firebase/auth';
import { ADMIN_EMAIL } from '../lib/firebase';
import type { ContributionItem } from '../lib/contributions';
import { ContributionCard } from './ContributionCard';
import type { UploadModalDefaults } from './UploadModal';

interface CommunitySubjectModalProps {
  subject: {
    subjectKey: string;
    subjectTitle: string;
    year: '1' | '2' | '3' | '4';
    branchId: string;
  } | null;
  items: ContributionItem[];
  user: User | null;
  deletingId: string | null;
  onClose: () => void;
  onOpenUpload: (defaults: UploadModalDefaults) => void;
  onPreview: (item: ContributionItem) => void;
  onDownload: (item: ContributionItem) => void;
  onDelete: (item: ContributionItem) => void;
}

export function CommunitySubjectModal({
  subject,
  items,
  user,
  deletingId,
  onClose,
  onOpenUpload,
  onPreview,
  onDownload,
  onDelete,
}: CommunitySubjectModalProps) {
  useEffect(() => {
    if (!subject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subject, onClose]);

  if (!subject) return null;

  const isAdminUser =
    Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  const pyqs = items.filter((item) => item.kind === 'pyq');

  return (
    <div
      className="es-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${subject.subjectTitle} community vault`}
    >
      <header className="es-header">
        <nav className="es-nav sm">
          <button
            type="button"
            className="bg-transparent border-0 p-0 cursor-pointer flex items-center gap-3 text-left"
            onClick={onClose}
          >
            <img src="/images/medicaps-logo-nav.webp" alt="Medicaps University" />
          </button>
          <span className="flex-1" />
          <button
            type="button"
            className="es-btn es-btn-p py-2! px-4! text-[14px]!"
            onClick={() =>
              onOpenUpload({
                year: subject.year,
                branchId: subject.branchId,
                subjectKey: subject.subjectKey,
                subjectTitle: subject.subjectTitle,
              })
            }
          >
            + Upload PYQ
          </button>
        </nav>
      </header>

      <button
        type="button"
        className="es-homeb"
        aria-label="Back to subjects"
        onClick={onClose}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />
        </svg>
        Home
      </button>

      <section className="es-hero pb-14!">
        <div className="es-in">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b9bdff] mb-3">
            YEAR {subject.year} · COMMUNITY VAULT
          </div>
          <h1>{subject.subjectTitle}</h1>
          <p className="es-hero-lead">
            Question papers uploaded by Medicaps students. Everything added here stays permanently
            accessible to everyone.
          </p>
          <div className="flex gap-3 flex-wrap mt-6">
            <button
              type="button"
              className="es-btn es-btn-w"
              onClick={() =>
                onOpenUpload({
                  year: subject.year,
                  branchId: subject.branchId,
                  subjectKey: subject.subjectKey,
                  subjectTitle: subject.subjectTitle,
                })
              }
            >
              + Upload Question Paper
            </button>
          </div>
        </div>
      </section>

      <main className="es-sec pt-12!">
        <div className="es-in">
          <div>
            <div className="mb-sec-bar">
              <div>
                <h2 className="text-[28px]!">Question Papers (PYQs)</h2>
                <p className="es-sub mb-0!">
                  Past MST and End Sem papers shared by seniors and classmates.
                </p>
              </div>
              <button
                type="button"
                className="es-btn es-btn-o"
                onClick={() =>
                  onOpenUpload({
                    year: subject.year,
                    branchId: subject.branchId,
                    subjectKey: subject.subjectKey,
                    subjectTitle: subject.subjectTitle,
                  })
                }
              >
                + Upload PYQ
              </button>
            </div>

            {pyqs.length > 0 ? (
              <div className="es-grid mt-6">
                {pyqs.map((item, idx) => (
                  <ContributionCard
                    key={item.id}
                    item={item}
                    index={idx}
                    canDelete={isAdminUser || user?.uid === item.uploaderUid}
                    deleting={deletingId === item.id}
                    onPreview={onPreview}
                    onDownload={onDownload}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            ) : (
              <div className="mb-empty mt-5">
                <p>
                  No question papers uploaded for <strong>{subject.subjectTitle}</strong> yet.
                </p>
                <button
                  type="button"
                  className="es-btn es-btn-p"
                  onClick={() =>
                    onOpenUpload({
                      year: subject.year,
                      branchId: subject.branchId,
                      subjectKey: subject.subjectKey,
                      subjectTitle: subject.subjectTitle,
                    })
                  }
                >
                  Upload first PYQ
                </button>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
