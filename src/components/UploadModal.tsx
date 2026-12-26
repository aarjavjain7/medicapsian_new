import { useEffect, useRef, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { BRANCHES, YEAR_2_AI_SUBJECTS, YEAR_3_AI_SUBJECTS, YEARS } from '../data/papers';
import { auth, googleProvider } from '../lib/firebase';
import {
  CONTRIBUTION_LIMITS,
  slugifySubject,
  uploadContribution,
  type StorageMode,
} from '../lib/contributions';
import { formatBytes } from '../lib/pdfUtils';

export interface UploadModalDefaults {
  year?: '1' | '2' | '3' | '4';
  branchId?: string;
  subjectKey?: string;
  subjectTitle?: string;
}

interface UploadModalProps {
  open: boolean;
  user: User | null;
  defaults?: UploadModalDefaults;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const KNOWN_SUBJECTS_BY_YEAR: Record<string, { key: string; title: string }[]> = {
  '2': YEAR_2_AI_SUBJECTS.map((s) => ({
    key: s.id ?? slugifySubject(s.title),
    title: s.title,
  })),
  '3': YEAR_3_AI_SUBJECTS.map((s) => ({
    key: s.id ?? slugifySubject(s.title),
    title: s.title,
  })),
};

export function UploadModal({
  open,
  user,
  defaults,
  onClose,
  onSuccess,
}: UploadModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [year, setYear] = useState<'1' | '2' | '3' | '4'>('3');
  const [branchId, setBranchId] = useState('ai');
  const [subjectSelect, setSubjectSelect] = useState('expert-systems');
  const [customSubject, setCustomSubject] = useState('');
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('');
  const [examSession, setExamSession] = useState('');
  const [description, setDescription] = useState('');
  const [uploaderName, setUploaderName] = useState('');
  const [storageMode, setStorageMode] = useState<StorageMode>('firestore-chunks');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState('');

  const [signingIn, setSigningIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!open) return;
    const defYear = defaults?.year ?? '3';
    const yearSubjects = KNOWN_SUBJECTS_BY_YEAR[defYear] ?? [];
    setYear(defYear);
    setBranchId(defaults?.branchId ?? 'ai');

    const defKey = defaults?.subjectKey ?? yearSubjects[0]?.key ?? '__custom__';
    const defTitle = defaults?.subjectTitle ?? '';
    const matchesKnown = yearSubjects.some((s) => s.key === defKey);
    if (matchesKnown) {
      setSubjectSelect(defKey);
      setCustomSubject('');
    } else if (defTitle) {
      setSubjectSelect('__custom__');
      setCustomSubject(defTitle);
    } else {
      setSubjectSelect(yearSubjects[0]?.key ?? '__custom__');
      setCustomSubject('');
    }

    setTitle('');
    setTag('');
    setExamSession('');
    setDescription('');
    setSelectedFile(null);
    setExternalUrl('');
    setStorageMode('firestore-chunks');
    setProgressText('');
    setErrorMsg('');
  }, [open, defaults]);

  useEffect(() => {
    if (user?.displayName && !uploaderName) {
      setUploaderName(user.displayName);
    }
  }, [user, uploaderName]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please allow popups and try again.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleFilePicked = (file: File | null) => {
    if (!file) return;
    setErrorMsg('');
    if (file.size > CONTRIBUTION_LIMITS.MAX_FILE_BYTES) {
      setErrorMsg(
        `This file is ${formatBytes(file.size)}. Direct uploads support up to 5 MB — switch to "Paste Drive Link" for bigger files.`,
      );
      return;
    }
    if (
      file.type !== 'application/pdf' &&
      file.type !== 'image/jpeg' &&
      file.type !== 'image/png' &&
      file.type !== 'image/webp'
    ) {
      setErrorMsg('Please select a PDF, JPG, PNG, or WebP file.');
      return;
    }
    setSelectedFile(file);
    if (!title.trim()) {
      const clean = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(clean.slice(0, CONTRIBUTION_LIMITS.MAX_TITLE_LEN));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');

    const yearSubjects = KNOWN_SUBJECTS_BY_YEAR[year] ?? [];
    const chosenKnown = yearSubjects.find((s) => s.key === subjectSelect);
    const subjectTitle =
      subjectSelect === '__custom__'
        ? customSubject.trim()
        : chosenKnown?.title ?? '';
    const subjectKey =
      subjectSelect === '__custom__'
        ? slugifySubject(customSubject)
        : chosenKnown?.key ?? 'general';

    if (subjectTitle.length < 2) {
      setErrorMsg('Please enter the subject name.');
      return;
    }

    setSubmitting(true);
    try {
      await uploadContribution(
        {
          kind: 'pyq',
          year,
          branchId,
          subjectKey,
          subjectTitle,
          title,
          tag,
          examSession,
          description,
          storageMode,
          file: selectedFile,
          externalUrl,
          uploaderName: uploaderName || user?.displayName || 'Medicaps Student',
        },
        (stage) => setProgressText(stage),
      );
      onSuccess(
        `Question paper uploaded to ${subjectTitle} — saved permanently for everyone!`,
      );
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setSubmitting(false);
      setProgressText('');
    }
  };

  return (
    <div
      ref={dialogRef}
      className="mb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Upload question paper"
      onClick={(e) => {
        if (e.target === dialogRef.current && !submitting) onClose();
      }}
    >
      <div className="mb-modal">
        <div className="mb-modal-head">
          <div>
            <span className="mb-modal-eye">MEDIBUDDY COMMUNITY VAULT</span>
            <h2>Share a question paper</h2>
            <p>
              Uploaded papers stay on MEDIBUDDY permanently so juniors and classmates can preview
              and download them anytime.
            </p>
          </div>
          <button
            type="button"
            className="mb-modal-x"
            aria-label="Close upload dialog"
            disabled={submitting}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {!user ? (
          <div className="mb-signin-box">
            <h3>Sign in once to contribute</h3>
            <p>
              Anyone on the internet can browse and download papers without an account. A quick
              Google sign-in keeps uploads spam-free and lets you remove your own files later.
            </p>
            {errorMsg && <p className="mb-err">{errorMsg}</p>}
            <button
              type="button"
              className="es-btn es-btn-p w-full justify-center"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
            >
              {signingIn ? 'Opening Google Sign-In…' : 'Continue with Google'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mb-form">
            <div className="mb-user-bar">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="mb-avatar">
                  {(user.displayName || user.email || 'M').slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold truncate">
                    Signed in as {user.displayName || user.email}
                  </div>
                  <div className="text-[12px] opacity-70 truncate">{user.email}</div>
                </div>
              </div>
              <button
                type="button"
                className="mb-text-btn"
                disabled={submitting}
                onClick={() => void signOut(auth)}
              >
                Switch account
              </button>
            </div>

            <div className="mb-row-2">
              <label className="mb-field">
                <span>Academic Year</span>
                <select
                  value={year}
                  onChange={(e) => {
                    const nextYear = e.target.value as '1' | '2' | '3' | '4';
                    setYear(nextYear);
                    const nextList = KNOWN_SUBJECTS_BY_YEAR[nextYear] ?? [];
                    if (
                      subjectSelect !== '__custom__' &&
                      !nextList.some((s) => s.key === subjectSelect)
                    ) {
                      setSubjectSelect(nextList[0]?.key ?? '__custom__');
                    }
                  }}
                >
                  {YEARS.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.title} · {y.subtitle}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mb-field">
                <span>Branch</span>
                <select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                  {BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                  <option value="all">All Branches / Common</option>
                </select>
              </label>
            </div>

            <div className="mb-row-2">
              <label className="mb-field">
                <span>Subject</span>
                <select
                  value={subjectSelect}
                  onChange={(e) => setSubjectSelect(e.target.value)}
                >
                  {(KNOWN_SUBJECTS_BY_YEAR[year] ?? []).map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.title}
                    </option>
                  ))}
                  <option value="__custom__">+ Other / Custom subject…</option>
                </select>
              </label>

              <label className="mb-field">
                <span>Your credit name</span>
                <input
                  type="text"
                  maxLength={CONTRIBUTION_LIMITS.MAX_NAME_LEN}
                  placeholder="e.g. Aarjav · Batch 2026"
                  value={uploaderName}
                  onChange={(e) => setUploaderName(e.target.value)}
                  required
                />
              </label>
            </div>

            {subjectSelect === '__custom__' && (
              <label className="mb-field">
                <span>Custom Subject Name</span>
                <input
                  type="text"
                  maxLength={CONTRIBUTION_LIMITS.MAX_SUBJECT_TITLE_LEN}
                  placeholder="e.g. Operating Systems, Machine Learning, DBMS..."
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  required
                />
              </label>
            )}

            <label className="mb-field">
              <span>Question Paper Title</span>
              <input
                type="text"
                maxLength={CONTRIBUTION_LIMITS.MAX_TITLE_LEN}
                placeholder="e.g. End Sem Dec 2026 / MST-1 May 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>

            <div className="mb-row-2">
              <label className="mb-field">
                <span>Short Badge (optional)</span>
                <input
                  type="text"
                  maxLength={CONTRIBUTION_LIMITS.MAX_TAG_LEN}
                  placeholder="e.g. End Sem, MST-1"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                />
              </label>

              <label className="mb-field">
                <span>Exam / Batch Session (optional)</span>
                <input
                  type="text"
                  maxLength={CONTRIBUTION_LIMITS.MAX_SESSION_LEN}
                  placeholder="e.g. Dec 2026"
                  value={examSession}
                  onChange={(e) => setExamSession(e.target.value)}
                />
              </label>
            </div>

            <label className="mb-field">
              <span>Quick Note for Students (optional)</span>
              <input
                type="text"
                maxLength={CONTRIBUTION_LIMITS.MAX_DESC_LEN}
                placeholder="e.g. Clear scan, includes important Unit 4 derivations"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            {/* Storage source mode */}
            <div className="mb-seg mb-seg-sm" role="group" aria-label="Upload source">
              <button
                type="button"
                className={storageMode === 'firestore-chunks' ? 'on' : ''}
                onClick={() => setStorageMode('firestore-chunks')}
              >
                Upload PDF / Image (up to 5 MB)
              </button>
              <button
                type="button"
                className={storageMode === 'external-link' ? 'on' : ''}
                onClick={() => setStorageMode('external-link')}
              >
                Paste Drive Link (&gt; 5 MB)
              </button>
            </div>

            {storageMode === 'firestore-chunks' ? (
              <div
                className={`mb-drop${dragOver ? ' over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const dropped = e.dataTransfer.files?.[0] ?? null;
                  handleFilePicked(dropped);
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => handleFilePicked(e.target.files?.[0] ?? null)}
                />
                {selectedFile ? (
                  <div>
                    <strong className="block text-[14px] break-all">{selectedFile.name}</strong>
                    <span className="text-[12px] opacity-75">
                      {formatBytes(selectedFile.size)} · Click to replace file
                    </span>
                  </div>
                ) : (
                  <div>
                    <strong className="block text-[14px]">
                      Drop a PDF or photo here, or click to browse
                    </strong>
                    <span className="text-[12px] opacity-75">
                      PDF, JPG, PNG, WebP · Max 5 MB · Stored permanently in MEDIBUDDY
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <label className="mb-field">
                <span>Google Drive / Cloud URL</span>
                <input
                  type="url"
                  maxLength={CONTRIBUTION_LIMITS.MAX_URL_LEN}
                  placeholder="https://drive.google.com/file/d/..."
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  required
                />
              </label>
            )}

            {errorMsg && <p className="mb-err">{errorMsg}</p>}
            {progressText && <p className="mb-progress-msg">{progressText}</p>}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                className="es-btn es-btn-o flex-1 justify-center"
                disabled={submitting}
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="es-btn es-btn-p flex-[1.5] justify-center"
                disabled={submitting}
              >
                {submitting ? 'Uploading…' : 'Publish Question Paper'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
