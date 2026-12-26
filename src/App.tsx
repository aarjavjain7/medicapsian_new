import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BRANCHES,
  SUBJECT_PORTALS,
  YEARS,
  YEAR_2_AI_SUBJECTS,
  YEAR_3_AI_SUBJECTS,
  type LiveSubjectId,
} from './data/papers';
import { ADMIN_EMAIL, auth } from './lib/firebase';
import {
  deleteContribution,
  fetchContributionBlob,
  isSafeHttpUrl,
  slugifySubject,
  subscribeContributions,
  type ContributionItem,
} from './lib/contributions';
import { Snowflake } from 'lucide-react';
import { CursorAura } from './components/CursorAura';
import { CommunitySubjectModal } from './components/CommunitySubjectModal';
import { ContributionCard } from './components/ContributionCard';
import { FestiveLights } from './components/FestiveLights';
import { PaperLightbox, type PreviewTarget } from './components/PaperLightbox';
import { SnowField } from './components/SnowField';
import { SubjectPortalView } from './components/SubjectPortalView';
import { UploadModal, type UploadModalDefaults } from './components/UploadModal';
import { useInteractiveCard, useMagneticPull } from './lib/interactive';

type SectionId = 's0' | 's1' | 's2' | 's3' | 'community';

export default function App() {
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [yearNote, setYearNote] = useState('');
  const [branchNote, setBranchNote] = useState('');
  const [showBranchSection, setShowBranchSection] = useState(false);
  const [showSubjectsSection, setShowSubjectsSection] = useState(false);

  const [activeSection, setActiveSection] = useState<SectionId>('s0');
  const [homeVisible, setHomeVisible] = useState(false);
  const [activeSubjectId, setActiveSubjectId] = useState<LiveSubjectId | null>(null);

  // Firebase Auth & Community Contributions
  const [user, setUser] = useState<User | null>(null);
  const [contributions, setContributions] = useState<ContributionItem[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<ContributionItem | null>(null);

  // Modals & Community Browser State
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadDefaults, setUploadDefaults] = useState<UploadModalDefaults | undefined>(
    undefined,
  );
  const [communitySubject, setCommunitySubject] = useState<{
    subjectKey: string;
    subjectTitle: string;
    year: '1' | '2' | '3' | '4';
    branchId: string;
  } | null>(null);
  const [hubPreviewTarget, setHubPreviewTarget] = useState<PreviewTarget | null>(null);

  // Community Library Filters
  const [yearFilter, setYearFilter] = useState<'all' | '1' | '2' | '3' | '4'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Global Toast
  const [toastMsg, setToastMsg] = useState('');
  const [toastOpen, setToastOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const savedScrollYRef = useRef(0);
  const s0Ref = useRef<HTMLElement>(null);
  const s1Ref = useRef<HTMLElement>(null);
  const s2Ref = useRef<HTMLElement>(null);
  const s3Ref = useRef<HTMLElement>(null);
  const communityRef = useRef<HTMLElement>(null);

  const tiltHandlers = useInteractiveCard(9);
  const magneticHandlers = useMagneticPull(7);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOpen(false), 4500);
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => setUser(u));
    const unsubDocs = subscribeContributions(
      (items) => setContributions(items.filter((item) => item.kind === 'pyq')),
      () => {
        showToast('Could not sync community uploads right now.');
      },
    );
    return () => {
      unsubAuth();
      unsubDocs();
    };
  }, [showToast]);

  const scrollToSection = useCallback((id: SectionId) => {
    const map: Record<SectionId, React.RefObject<HTMLElement | null>> = {
      s0: s0Ref,
      s1: s1Ref,
      s2: s2Ref,
      s3: s3Ref,
      community: communityRef,
    };
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      map[id].current?.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
    }, 60);
  }, []);

  const openUpload = useCallback((defaults?: UploadModalDefaults) => {
    setUploadDefaults(defaults);
    setUploadOpen(true);
  }, []);

  const openSubjectPortal = useCallback((subjectId: LiveSubjectId) => {
    savedScrollYRef.current = window.scrollY;
    setActiveSubjectId(subjectId);
    try {
      window.history.pushState({ subject: subjectId }, '', SUBJECT_PORTALS[subjectId].hash);
    } catch {
      // Ignore history errors in restricted sandboxes
    }
  }, []);

  const closeSubjectPortal = useCallback(
    (fromPop = false) => {
      const currentHash = activeSubjectId ? SUBJECT_PORTALS[activeSubjectId].hash : '';
      setActiveSubjectId(null);
      window.scrollTo(0, savedScrollYRef.current);
      if (!fromPop && currentHash && window.location.hash === currentHash) {
        try {
          window.history.back();
        } catch {
          // Ignore history errors in restricted sandboxes
        }
      }
    },
    [activeSubjectId],
  );

  const handleDownloadContribution = useCallback(
    async (item: ContributionItem) => {
      if (item.storageMode === 'external-link') {
        if (!isSafeHttpUrl(item.externalUrl)) {
          showToast('Invalid external link.');
          return;
        }
        const a = document.createElement('a');
        a.href = item.externalUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.append(a);
        a.click();
        a.remove();
        return;
      }

      try {
        showToast(`Preparing ${item.filename}…`);
        const blob = await fetchContributionBlob(item);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.filename;
        document.body.append(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 6000);
        showToast(`Download started: ${item.filename}`);
      } catch {
        showToast('Could not download this file. Please try again.');
      }
    },
    [showToast],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!confirmDeleteItem) return;
    const item = confirmDeleteItem;
    setDeletingId(item.id);
    try {
      await deleteContribution(item);
      setConfirmDeleteItem(null);
      showToast(`Removed "${item.title}".`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete this upload.');
    } finally {
      setDeletingId(null);
    }
  }, [confirmDeleteItem, showToast]);

  const isOverlayOpen = Boolean(activeSubjectId || communitySubject);

  useEffect(() => {
    document.body.style.overflow = isOverlayOpen || uploadOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOverlayOpen, uploadOpen]);

  useEffect(() => {
    const onPopState = () => {
      if (activeSubjectId) {
        closeSubjectPortal(true);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activeSubjectId, closeSubjectPortal]);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafPending = false;

    const updateOnScroll = () => {
      rafPending = false;
      const sy = window.scrollY;
      const vh = window.innerHeight || 1;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const progress = Math.max(0, Math.min(1, sy / maxScroll));
      document.documentElement.style.setProperty('--hub-p', progress.toFixed(4));
      setHomeVisible(sy > 240);

      if (!rm && s0Ref.current) {
        const heroOut = Math.max(0, Math.min(1, sy / (vh * 0.85)));
        s0Ref.current.style.setProperty('--hero-out', heroOut.toFixed(4));
      }

      const mid = vh / 2;
      const sections: [SectionId, HTMLElement | null, boolean][] = [
        ['s0', s0Ref.current, true],
        ['s1', s1Ref.current, true],
        ['s2', s2Ref.current, showBranchSection],
        ['s3', s3Ref.current, showSubjectsSection],
        ['community', communityRef.current, true],
      ];

      let cur: SectionId = 's0';
      for (const [id, el, visible] of sections) {
        if (!visible || !el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          cur = id;
        }
        if (!rm && id !== 's0') {
          const centerOffset = (rect.top + rect.height / 2 - mid) / vh;
          const clamped = Math.max(-1, Math.min(1, centerOffset));
          el.style.setProperty('--sec-depth', clamped.toFixed(3));
        }
      }
      setActiveSection(cur);
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateOnScroll);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        }
      },
      { threshold: 0.1 },
    );

    const secEls = [s0Ref.current, s1Ref.current, s2Ref.current, s3Ref.current, communityRef.current];
    for (const el of secEls) {
      if (el) io.observe(el);
    }

    updateOnScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      io.disconnect();
    };
  }, [showBranchSection, showSubjectsSection]);

  const activeBranchTitle =
    BRANCHES.find((b) => b.id === selectedBranch)?.title ?? 'B.Tech AI';

  const isAdminUser =
    Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  const yearCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of contributions) {
      map[c.year] = (map[c.year] ?? 0) + 1;
    }
    return map;
  }, [contributions]);

  const branchCounts = useMemo(() => {
    const activeYear = selectedYear ?? '3';
    const map: Record<string, number> = {};
    for (const c of contributions) {
      if (c.year === activeYear) {
        map[c.branchId] = (map[c.branchId] ?? 0) + 1;
      }
    }
    return map;
  }, [contributions, selectedYear]);

  const subjectCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of contributions) {
      map[c.subjectKey] = (map[c.subjectKey] ?? 0) + 1;
    }
    return map;
  }, [contributions]);

  const filteredCommunity = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contributions.filter((item) => {
      if (yearFilter !== 'all' && item.year !== yearFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subjectTitle.toLowerCase().includes(q) ||
        item.uploaderName.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.examSession.toLowerCase().includes(q)
      );
    });
  }, [contributions, yearFilter, searchQuery]);

  const communitySubjectItems = useMemo(() => {
    if (!communitySubject) return [];
    return contributions.filter(
      (c) => c.subjectKey === communitySubject.subjectKey,
    );
  }, [contributions, communitySubject]);

  const railItems: { id: SectionId; label: string; enabled: boolean }[] = [
    { id: 's0', label: 'Start', enabled: true },
    { id: 's1', label: 'Year', enabled: true },
    { id: 's2', label: 'Branch', enabled: showBranchSection },
    { id: 's3', label: 'Subjects', enabled: showSubjectsSection },
    { id: 'community', label: 'Community Vault', enabled: true },
  ];

  return (
    <>
      <div className="hub-progress" aria-hidden="true" />
      <FestiveLights />
      <SnowField />
      <CursorAura />

      <button
        type="button"
        className={`hub-home${homeVisible ? ' vis' : ''}`}
        aria-label="Back to home"
        onClick={() => {
          const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />
        </svg>
        Home
      </button>

      <button
        type="button"
        className="mb-float-upload"
        {...magneticHandlers}
        onClick={() =>
          openUpload({
            year: (selectedYear as '1' | '2' | '3' | '4') ?? '3',
            branchId: selectedBranch ?? 'ai',
          })
        }
      >
        + Upload PYQ
      </button>

      <nav className="hub-rail" aria-label="Progress">
        <span className="hub-rail-track" aria-hidden="true" />
        {railItems.map((item) => (
          <button
            key={item.id}
            type="button"
            title={item.label}
            aria-label={item.label}
            disabled={!item.enabled}
            className={activeSection === item.id ? 'cur' : ''}
            onClick={() => scrollToSection(item.id)}
          >
            <span className="hub-rail-lbl" aria-hidden="true">
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      <main className="relative z-1">
        <section ref={s0Ref} className="hub-sec show hub-hero-sec" id="s0">
          <div className="hub-eye flex items-center gap-2">
            <span>MEDIBUDDY · Medicaps University · Winter Edition</span>
            <Snowflake size={13} strokeWidth={2} className="opacity-75 shrink-0" aria-hidden="true" />
          </div>
          <h1 className="hub-h1">
            Every past paper,
            <br />
            <em>four steps</em> away.
          </h1>
          <p className="hub-lead">
            Choose your year, your branch and your subject — or browse and upload question papers
            shared by students so they stay here for every future batch.
          </p>
          <div className="flex flex-wrap gap-3 mt-10">
            <button
              type="button"
              className="hub-cta mt-0!"
              {...magneticHandlers}
              onClick={() => scrollToSection('s1')}
            >
              Begin the journey
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M6 13l6 6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              className="hub-cta mt-0!"
              {...magneticHandlers}
              onClick={() => openUpload({ year: '3', branchId: 'ai' })}
            >
              + Upload question paper
            </button>
            <button
              type="button"
              className="hub-cta mt-0!"
              {...magneticHandlers}
              onClick={() => scrollToSection('community')}
            >
              Community vault ({contributions.length})
            </button>
          </div>
        </section>

        <section ref={s1Ref} className="hub-sec show" id="s1">
          <div className="hub-eye">Step 1</div>
          <h2 className="hub-h2">Which year are you in?</h2>
          <p className="hub-lead">
            Second and third year are live today. Students can also upload question papers for any
            year.
          </p>

          <div className="hub-grid">
            {YEARS.map((y) => {
              const count = yearCounts[y.id] ?? 0;
              return (
                <button
                  key={y.id}
                  type="button"
                  className={`hub-card${!y.live && count === 0 ? ' soon' : ''}${selectedYear === y.id ? ' on' : ''}`}
                  {...tiltHandlers}
                  onClick={() => {
                    setSelectedYear(y.id);
                    setSelectedBranch(null);
                    setShowSubjectsSection(false);
                    if (y.id !== '2' && y.id !== '3') {
                      setShowBranchSection(false);
                      setYearNote(
                        count > 0
                          ? `Year ${y.id} has ${count} community question paper${count > 1 ? 's' : ''} in the Community Vault below.`
                          : `Year ${y.id} curated pages are on the way — you can already upload Year ${y.id} question papers for your juniors!`,
                      );
                      return;
                    }
                    setYearNote('');
                    setShowBranchSection(true);
                    scrollToSection('s2');
                  }}
                >
                  <div>
                    <div className="n">{y.id}</div>
                    <div className="t">{y.title}</div>
                  </div>
                  <div>
                    <div className="s">
                      {y.subtitle}
                      {count > 0 ? ` · ${count} uploaded` : ''}
                    </div>
                  </div>
                  <span className={`hub-tag${y.live || count > 0 ? ' live' : ''}`}>
                    {y.live ? 'Live' : count > 0 ? `${count} Shared` : 'Community ready'}
                  </span>
                </button>
              );
            })}
          </div>

          {yearNote && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="hub-note m-0!" role="status">
                {yearNote}
              </p>
              {selectedYear && selectedYear !== '2' && selectedYear !== '3' && (
                <>
                  <button
                    type="button"
                    className="mb-inline-btn"
                    onClick={() =>
                      openUpload({
                        year: selectedYear as '1' | '2' | '4',
                        branchId: 'all',
                      })
                    }
                  >
                    + Upload for Year {selectedYear}
                  </button>
                  <button
                    type="button"
                    className="mb-inline-btn"
                    onClick={() => {
                      setYearFilter(selectedYear as '1' | '2' | '4');
                      scrollToSection('community');
                    }}
                  >
                    View Year {selectedYear} uploads →
                  </button>
                </>
              )}
            </div>
          )}
        </section>

        {showBranchSection && (
          <section ref={s2Ref} className="hub-sec show" id="s2">
            <div className="hub-crumb">
              <span>Year {selectedYear ?? '3'}</span>
            </div>
            <div className="hub-eye">Step 2</div>
            <h2 className="hub-h2">Pick your branch.</h2>
            <p className="hub-lead">
              {selectedYear === '2'
                ? 'Second year AI branch is open now.'
                : 'Branches begin in third year. B.Tech AI is open now.'}
            </p>

            <div className="hub-grid">
              {BRANCHES.map((b) => {
                const count = branchCounts[b.id] ?? 0;
                return (
                  <button
                    key={b.id}
                    type="button"
                    className={`hub-card${!b.live && count === 0 ? ' soon' : ''}${selectedBranch === b.id ? ' on' : ''}`}
                    {...tiltHandlers}
                    onClick={() => {
                      setSelectedBranch(b.id);
                      if (!b.live) {
                        setShowSubjectsSection(false);
                        setBranchNote(
                          `${b.title} curated subjects are being added. You can upload ${b.title} question papers right away!`,
                        );
                        return;
                      }
                      setBranchNote('');
                      setShowSubjectsSection(true);
                      scrollToSection('s3');
                    }}
                  >
                    <div>
                      <div className="n">{b.code}</div>
                      <div className="t">{b.title}</div>
                    </div>
                    <div>
                      <div className="s">
                        {b.subtitle}
                        {count > 0 ? ` · ${count} uploaded` : ''}
                      </div>
                    </div>
                    <span className={`hub-tag${b.live || count > 0 ? ' live' : ''}`}>
                      {b.live ? 'Live' : count > 0 ? `${count} Shared` : 'Upload open'}
                    </span>
                  </button>
                );
              })}
            </div>

            {branchNote && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <p className="hub-note m-0!" role="status">
                  {branchNote}
                </p>
                {selectedBranch && selectedBranch !== 'ai' && (
                  <button
                    type="button"
                    className="mb-inline-btn"
                    onClick={() =>
                      openUpload({
                        year: (selectedYear as '1' | '2' | '3' | '4') ?? '3',
                        branchId: selectedBranch,
                      })
                    }
                  >
                    + Upload for {activeBranchTitle}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              className="hub-back"
              onClick={() => scrollToSection('s1')}
            >
              ← Change year
            </button>
          </section>
        )}

        {showSubjectsSection && (
          <section ref={s3Ref} className="hub-sec show" id="s3">
            <div className="hub-crumb">
              <span>Year {selectedYear ?? '3'}</span>
              <span>{activeBranchTitle}</span>
            </div>
            <div className="hub-eye">Step 3</div>
            <h2 className="hub-h2">Your subjects.</h2>
            <p className="hub-lead">
              Open a subject to view previous year papers, repeat topics, and upload your own PYQs.
            </p>

            <div className="hub-grid">
              {(selectedYear === '2' ? YEAR_2_AI_SUBJECTS : YEAR_3_AI_SUBJECTS).map((sub, i) => {
                const subKey = sub.id ?? slugifySubject(sub.title);
                const pyqCount = subjectCounts[subKey] ?? 0;

                return (
                  <button
                    key={sub.shortCode}
                    type="button"
                    className="hub-card"
                    {...tiltHandlers}
                    onClick={() => {
                      if (sub.live && sub.id) {
                        openSubjectPortal(sub.id);
                      } else {
                        setCommunitySubject({
                          subjectKey: subKey,
                          subjectTitle: sub.title,
                          year: (selectedYear as '1' | '2' | '3' | '4') ?? '3',
                          branchId: selectedBranch ?? 'ai',
                        });
                      }
                    }}
                  >
                    <div>
                      <div className="n">{String(i + 1).padStart(2, '0')}</div>
                      <div className="t">{sub.title}</div>
                    </div>
                    <div>
                      <div className="s">
                        {sub.live && sub.papersSummary
                          ? `${sub.papersSummary}${pyqCount > 0 ? ` · +${pyqCount} Community PYQ${pyqCount > 1 ? 's' : ''}` : ''}`
                          : pyqCount > 0
                            ? `${pyqCount} community PYQ${pyqCount > 1 ? 's' : ''}`
                            : `${sub.shortCode} · Open to upload PYQs`}
                      </div>
                    </div>
                    <span className={`hub-tag${sub.live || pyqCount > 0 ? ' live' : ''}`}>
                      {sub.live
                        ? 'Open papers'
                        : pyqCount > 0
                          ? `Open (${pyqCount})`
                          : 'Upload PYQs'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="hub-back"
              onClick={() => scrollToSection('s2')}
            >
              ← Change branch
            </button>
          </section>
        )}

        {/* Community Library Section: persists across batches & graduations */}
        <section ref={communityRef} className="hub-sec show pt-24!" id="community">
          <div className="hub-eye">COMMUNITY VAULT · PERMANENT ARCHIVE</div>
          <div className="mb-sec-bar">
            <div>
              <h2 className="hub-h2 mb-2!">Student-uploaded question papers.</h2>
              <p className="hub-lead mt-2!">
                Anyone can upload previous year question papers here. Every contribution stays
                saved permanently for future batches — {contributions.length} PYQ
                {contributions.length === 1 ? '' : 's'} shared so far.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                className="es-btn es-btn-p"
                onClick={() => openUpload({ year: '3', branchId: 'ai' })}
              >
                + Upload PYQ
              </button>
            </div>
          </div>

          <div className="mb-toolbar">
            <div className="flex flex-wrap gap-2 items-center">
              <select
                aria-label="Filter by year"
                className="mb-select"
                value={yearFilter}
                onChange={(e) =>
                  setYearFilter(e.target.value as 'all' | '1' | '2' | '3' | '4')
                }
              >
                <option value="all">All years</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>

              <input
                type="search"
                aria-label="Search uploaded question papers"
                className="mb-search"
                placeholder="Search subject, title, or senior..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredCommunity.length > 0 ? (
            <div className="es-grid mt-7">
              {filteredCommunity.map((item, idx) => (
                <ContributionCard
                  key={item.id}
                  item={item}
                  index={idx}
                  showSubjectBadge
                  canDelete={isAdminUser || user?.uid === item.uploaderUid}
                  deleting={deletingId === item.id}
                  onPreview={(entry) => setHubPreviewTarget({ type: 'contribution', item: entry })}
                  onDownload={handleDownloadContribution}
                  onDelete={(entry) => setConfirmDeleteItem(entry)}
                />
              ))}
            </div>
          ) : (
            <div className="mb-empty mt-7">
              <p>
                {contributions.length === 0
                  ? 'No community question papers yet. Upload the first question paper — it will stay here permanently for every Medicaps student.'
                  : 'No question papers match your current search or filters.'}
              </p>
              <button
                type="button"
                className="es-btn es-btn-p"
                onClick={() => openUpload({ year: '3', branchId: 'ai' })}
              >
                + Upload question paper
              </button>
            </div>
          )}
        </section>
      </main>

      {activeSubjectId && (
        <SubjectPortalView
          config={SUBJECT_PORTALS[activeSubjectId]}
          user={user}
          contributions={contributions}
          deletingId={deletingId}
          onClose={() => closeSubjectPortal(false)}
          onOpenUpload={openUpload}
          onDownloadContribution={handleDownloadContribution}
          onDeleteContribution={(entry) => setConfirmDeleteItem(entry)}
        />
      )}

      {communitySubject && !activeSubjectId && (
        <CommunitySubjectModal
          subject={communitySubject}
          items={communitySubjectItems}
          user={user}
          deletingId={deletingId}
          onClose={() => setCommunitySubject(null)}
          onOpenUpload={openUpload}
          onPreview={(entry) => setHubPreviewTarget({ type: 'contribution', item: entry })}
          onDownload={handleDownloadContribution}
          onDelete={(entry) => setConfirmDeleteItem(entry)}
        />
      )}

      <UploadModal
        open={uploadOpen}
        user={user}
        defaults={uploadDefaults}
        onClose={() => setUploadOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <PaperLightbox
        target={hubPreviewTarget}
        onClose={() => setHubPreviewTarget(null)}
        onDownloadStatic={() => {}}
        onDownloadContribution={handleDownloadContribution}
      />

      {confirmDeleteItem && (
        <div
          className="mb-modal-backdrop z-[220]!"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm removal"
        >
          <div className="mb-modal max-w-[420px]!">
            <h3 className="font-[var(--f1)] font-extrabold text-xl mb-2">
              Remove this upload?
            </h3>
            <p className="text-sm text-[var(--mut)] mb-5">
              “{confirmDeleteItem.title}” will be removed from MEDIBUDDY for all students.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                className="es-btn es-btn-o flex-1 justify-center"
                disabled={Boolean(deletingId)}
                onClick={() => setConfirmDeleteItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="es-btn es-btn-p flex-1 justify-center"
                disabled={Boolean(deletingId)}
                onClick={() => void handleConfirmDelete()}
              >
                {deletingId ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className={`es-toast${toastOpen ? ' on' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>

      <footer className="relative z-1 text-center text-[var(--mut)] text-[14px] pt-7.5 px-6 pb-14">
        Happy Holidays · MEDIBUDDY · Made by students, for students. This site is not run by the
        university. Papers belong to their original owners.
      </footer>
    </>
  );
}
