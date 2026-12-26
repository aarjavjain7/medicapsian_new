import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  chunksToBlob,
  fileToBase64Chunks,
  generateThumbnailFromFile,
} from './pdfUtils';

export type ContributionKind = 'pyq' | 'notes';
export type StorageMode = 'firestore-chunks' | 'external-link';

export const CONTRIBUTION_LIMITS = {
  MAX_FILE_BYTES: 5_242_880, // 5 MB
  MAX_CHUNKS: 12,
  MAX_BRANCH_LEN: 32,
  MAX_SUBJECT_KEY_LEN: 80,
  MAX_SUBJECT_TITLE_LEN: 120,
  MAX_TITLE_LEN: 140,
  MAX_TAG_LEN: 40,
  MAX_SESSION_LEN: 40,
  MAX_DESC_LEN: 300,
  MAX_URL_LEN: 500,
  MAX_FILENAME_LEN: 180,
  MAX_THUMB_LEN: 120_000,
  MAX_NAME_LEN: 80,
  SLUG_PATTERN: /^[a-z0-9-]+$/,
  ALLOWED_MIME_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/uri-list',
  ] as const,
} as const;

export interface ContributionItem {
  id: string;
  kind: ContributionKind;
  year: '1' | '2' | '3' | '4';
  branchId: string;
  subjectKey: string;
  subjectTitle: string;
  title: string;
  tag: string;
  examSession: string;
  description: string;
  storageMode: StorageMode;
  externalUrl: string;
  filename: string;
  mimeType: string;
  fileSizeBytes: number;
  chunkCount: number;
  thumbDataUrl: string;
  uploaderUid: string;
  uploaderName: string;
  createdAtMs: number;
}

export interface CreateContributionInput {
  kind: ContributionKind;
  year: '1' | '2' | '3' | '4';
  branchId: string;
  subjectKey: string;
  subjectTitle: string;
  title: string;
  tag: string;
  examSession: string;
  description: string;
  storageMode: StorageMode;
  file?: File | null;
  externalUrl?: string;
  uploaderName: string;
}

const blobCache = new Map<string, Blob>();

export function slugifySubject(input: string): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, CONTRIBUTION_LIMITS.MAX_SUBJECT_KEY_LEN);
  if (slug.length >= 2) return slug;
  return 'subject-note';
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeFilename(name: string): string {
  const cleaned = name.trim().replace(/[^\w.\-() ]+/g, '_');
  return (cleaned || 'document.pdf').slice(0, CONTRIBUTION_LIMITS.MAX_FILENAME_LEN);
}

function makeSafeId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `c_${rand}`.slice(0, 48);
}

export function subscribeContributions(
  onData: (items: ContributionItem[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const path = 'contributions';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(200),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ContributionItem[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const ts = d.createdAt as Timestamp | undefined;
        return {
          id: docSnap.id,
          kind: d.kind === 'notes' ? 'notes' : 'pyq',
          year:
            d.year === '1' || d.year === '2' || d.year === '3' || d.year === '4'
              ? d.year
              : '3',
          branchId: String(d.branchId ?? 'ai'),
          subjectKey: String(d.subjectKey ?? 'general'),
          subjectTitle: String(d.subjectTitle ?? 'General'),
          title: String(d.title ?? 'Untitled'),
          tag: String(d.tag ?? ''),
          examSession: String(d.examSession ?? ''),
          description: String(d.description ?? ''),
          storageMode:
            d.storageMode === 'external-link' ? 'external-link' : 'firestore-chunks',
          externalUrl: String(d.externalUrl ?? ''),
          filename: String(d.filename ?? 'document.pdf'),
          mimeType: String(d.mimeType ?? 'application/pdf'),
          fileSizeBytes: Number(d.fileSizeBytes ?? 0),
          chunkCount: Number(d.chunkCount ?? 0),
          thumbDataUrl: String(d.thumbDataUrl ?? ''),
          uploaderUid: String(d.uploaderUid ?? ''),
          uploaderName: String(d.uploaderName ?? 'Student'),
          createdAtMs: ts ? ts.toMillis() : Date.now(),
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Already logged cleanly via handleFirestoreError
      }
    },
  );
}

export async function uploadContribution(
  input: CreateContributionInput,
  onProgress?: (stage: string) => void,
): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google first to upload.');
  }
  if (!user.emailVerified) {
    throw new Error('Please use a verified Google account to upload.');
  }

  const branchId = input.branchId
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .slice(0, CONTRIBUTION_LIMITS.MAX_BRANCH_LEN);
  const subjectKey = slugifySubject(input.subjectKey || input.subjectTitle);
  const subjectTitle = input.subjectTitle.trim().slice(0, CONTRIBUTION_LIMITS.MAX_SUBJECT_TITLE_LEN);
  const title = input.title.trim().slice(0, CONTRIBUTION_LIMITS.MAX_TITLE_LEN);
  const tag = input.tag.trim().slice(0, CONTRIBUTION_LIMITS.MAX_TAG_LEN);
  const examSession = input.examSession.trim().slice(0, CONTRIBUTION_LIMITS.MAX_SESSION_LEN);
  const description = input.description.trim().slice(0, CONTRIBUTION_LIMITS.MAX_DESC_LEN);
  const uploaderName = (input.uploaderName.trim() || user.displayName || 'Medicaps Student').slice(
    0,
    CONTRIBUTION_LIMITS.MAX_NAME_LEN,
  );

  if (branchId.length < 2 || !CONTRIBUTION_LIMITS.SLUG_PATTERN.test(branchId)) {
    throw new Error('Please choose a valid branch.');
  }
  if (subjectTitle.length < 2) {
    throw new Error('Please enter a subject name (at least 2 characters).');
  }
  if (title.length < 2) {
    throw new Error('Please enter a title (at least 2 characters).');
  }

  const contributionId = makeSafeId();
  const docPath = `contributions/${contributionId}`;

  if (input.storageMode === 'external-link') {
    const rawUrl = (input.externalUrl ?? '').trim().slice(0, CONTRIBUTION_LIMITS.MAX_URL_LEN);
    if (!isSafeHttpUrl(rawUrl)) {
      throw new Error('Please paste a valid https:// or http:// link.');
    }

    onProgress?.('Saving link to MEDIBUDDY...');
    const batch = writeBatch(db);
    batch.set(doc(db, 'contributions', contributionId), {
      kind: input.kind,
      year: input.year,
      branchId,
      subjectKey,
      subjectTitle,
      title,
      tag,
      examSession,
      description,
      storageMode: 'external-link',
      externalUrl: rawUrl,
      filename: sanitizeFilename(`${title}.link`),
      mimeType: 'text/uri-list',
      fileSizeBytes: 0,
      chunkCount: 0,
      thumbDataUrl: '',
      uploaderUid: user.uid,
      uploaderName,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return contributionId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }

  // Direct file storage in Firestore chunks
  const file = input.file;
  if (!file) {
    throw new Error('Please choose a PDF or image file to upload.');
  }
  if (file.size <= 0 || file.size > CONTRIBUTION_LIMITS.MAX_FILE_BYTES) {
    throw new Error('File must be under 5 MB. Use a Google Drive link for larger files.');
  }
  if (
    file.type !== 'application/pdf' &&
    file.type !== 'image/jpeg' &&
    file.type !== 'image/png' &&
    file.type !== 'image/webp'
  ) {
    throw new Error('Only PDF, JPG, PNG, or WebP files are supported.');
  }

  onProgress?.('Generating page preview...');
  const thumbDataUrl = await generateThumbnailFromFile(file);
  const safeThumb =
    thumbDataUrl.length <= CONTRIBUTION_LIMITS.MAX_THUMB_LEN ? thumbDataUrl : '';

  onProgress?.('Preparing file for permanent storage...');
  const { chunks, byteLength } = await fileToBase64Chunks(file);
  if (chunks.length < 1 || chunks.length > CONTRIBUTION_LIMITS.MAX_CHUNKS) {
    throw new Error('File exceeded chunk limit. Please keep files under 5 MB.');
  }

  onProgress?.(`Saving ${chunks.length} part${chunks.length > 1 ? 's' : ''} to cloud...`);
  const batch = writeBatch(db);
  batch.set(doc(db, 'contributions', contributionId), {
    kind: input.kind,
    year: input.year,
    branchId,
    subjectKey,
    subjectTitle,
    title,
    tag,
    examSession,
    description,
    storageMode: 'firestore-chunks',
    externalUrl: '',
    filename: sanitizeFilename(file.name),
    mimeType: file.type,
    fileSizeBytes: byteLength,
    chunkCount: chunks.length,
    thumbDataUrl: safeThumb,
    uploaderUid: user.uid,
    uploaderName,
    createdAt: serverTimestamp(),
  });

  chunks.forEach((dataBase64, index) => {
    batch.set(doc(db, 'contributions', contributionId, 'chunks', String(index)), {
      index,
      dataBase64,
      uploaderUid: user.uid,
    });
  });

  try {
    await batch.commit();
    return contributionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function fetchContributionBlob(item: ContributionItem): Promise<Blob> {
  const cached = blobCache.get(item.id);
  if (cached) return cached;

  const chunksPath = `contributions/${item.id}/chunks`;
  try {
    const snap = await getDocs(collection(db, 'contributions', item.id, 'chunks'));
    const sorted = snap.docs
      .map((d) => d.data() as { index: number; dataBase64: string })
      .sort((a, b) => a.index - b.index);

    if (sorted.length === 0) {
      throw new Error('Uploaded file data was not found.');
    }

    const blob = chunksToBlob(
      sorted.map((c) => c.dataBase64),
      item.mimeType || 'application/pdf',
    );
    blobCache.set(item.id, blob);
    return blob;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, chunksPath);
  }
}

export async function deleteContribution(item: ContributionItem): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in to remove your upload.');
  }

  const docPath = `contributions/${item.id}`;
  try {
    const batch = writeBatch(db);
    if (item.storageMode === 'firestore-chunks') {
      const chunkSnap = await getDocs(collection(db, 'contributions', item.id, 'chunks'));
      chunkSnap.docs.forEach((cDoc) => {
        batch.delete(cDoc.ref);
      });
    }
    batch.delete(doc(db, 'contributions', item.id));
    await batch.commit();
    blobCache.delete(item.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
