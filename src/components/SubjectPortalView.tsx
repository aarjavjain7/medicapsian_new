import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import JSZip from 'jszip';
import type { PaperItem, SubjectPortalConfig } from '../data/papers';
import { ADMIN_EMAIL } from '../lib/firebase';
import type { ContributionItem } from '../lib/contributions';
import { useInteractiveCard } from '../lib/interactive';
import { ContributionCard } from './ContributionCard';
import { MeshCanvas } from './MeshCanvas';
import { PaperLightbox, type PreviewTarget } from './PaperLightbox';
import type { UploadModalDefaults } from './UploadModal';

interface SubjectPortalViewProps {
  config: SubjectPortalConfig;
  user: User | null;
  contributions: ContributionItem[];
  deletingId: string | null;
  onClose: () => void;
  onOpenUpload: (defaults: UploadModalDefaults) => void;
  onDownloadContribution: (item: ContributionItem) => void;
  onDeleteContribution: (item: ContributionItem) => void;
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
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

export function SubjectPortalView({
  config,
  user,
  contributions,
  deletingId,
  onClose,
  onOpenUpload,
  onDownloadContribution,
  onDeleteContribution,
}: SubjectPortalViewProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const zipBannerRef = useRef<HTMLDivElement>(null);
  const thumbImgRefs = useRef<(HTMLImageElement | null)[]>([]);

  const [previewTarget, setPreviewTarget] = useState<PreviewTarget | null>(null);
  const [zipping, setZipping] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOpen, setToastOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const [activeNavSection, setActiveNavSection] = useState<string>('subject-papers');
  const ruleTiltHandlers = useInteractiveCard(5);
  const paperCardHandlers = useInteractiveCard(6);

  const isAdminUser =
    Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  const subjectPyqs = useMemo(
    () =>
      contributions.filter(
        (item) => item.subjectKey === config.id && item.kind === 'pyq',
      ),
    [contributions, config.id],
  );

  const { allRepeatCount, totalTopicCount } = useMemo(() => {
    const allMatch = '1'.repeat(config.paperYearLabels.length);
    let all = 0;
    let total = 0;
    for (const sec of config.repeatTopics) {
      for (const [, flags] of sec.topics) {
        total++;
        if (flags === allMatch) all++;
      }
    }
    return { allRepeatCount: all, totalTopicCount: total };
  }, [config.repeatTopics, config.paperYearLabels.length]);

  const showToast = (text: string) => {
    setToastMsg(text);
    setToastOpen(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOpen(false), 4500);
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 6000);
  };

  const handleDownloadPaper = async (paper: PaperItem) => {
    try {
      const res = await fetch(paper.pdfUrl);
      if (!res.ok) throw new Error('Failed to fetch paper');
      const blob = await res.blob();
      triggerDownload(blob, paper.filename);
      showToast(`Download started: ${paper.filename}`);
    } catch {
      showToast('The file could not be saved. Please try again.');
    }
  };

  const handleDownloadZip = async () => {
    if (zipping) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      await Promise.all(
        config.papers.map(async (paper) => {
          const res = await fetch(paper.pdfUrl);
          if (!res.ok) throw new Error(`Failed to fetch ${paper.filename}`);
          const buf = await res.arrayBuffer();
          zip.file(paper.filename, buf);
        }),
      );
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      triggerDownload(blob, config.zipFilename);
      showToast(config.zipSuccessMessage);
    } catch {
      showToast('The ZIP could not be created. Please try again.');
    } finally {
      setZipping(false);
    }
  };

  useEffect(() => {
    const container = overlayRef.current;
    if (!container) return;

    container.scrollTop = 0;
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafPending = false;

    const updateScrollFx = () => {
      rafPending = false;
      const y = container.scrollTop;
      const vh = container.clientHeight || window.innerHeight;
      const maxScroll = container.scrollHeight - vh;

      container.style.setProperty('--p', maxScroll > 0 ? String(y / maxScroll) : '0');
      if (heroRef.current) {
        const s = Math.min(1, y / (heroRef.current.offsetHeight || 1));
        container.style.setProperty('--s', String(s));
        container.style.setProperty('--es-hero-shift', `${(s * -28).toFixed(1)}px`);
      }
      if (navRef.current) {
        navRef.current.classList.toggle('sm', y > 40);
      }

      const secIds = ['subject-papers', 'subject-topics', 'subject-syllabus'];
      const mid = vh * 0.42;
      let currentSec = 'subject-papers';
      for (const sid of secIds) {
        const secEl = container.querySelector(`#${sid}`) as HTMLElement | null;
        if (secEl && secEl.getBoundingClientRect().top <= mid) {
          currentSec = sid;
        }
      }
      setActiveNavSection(currentSec);

      if (rm) return;

      if (marqueeRef.current && marqueeRef.current.offsetWidth > 0) {
        marqueeRef.current.style.transform = `translateX(${-((y * 0.72) % (marqueeRef.current.offsetWidth / 2))}px)`;
      }

      thumbImgRefs.current.forEach((img) => {
        if (!img || !img.parentElement) return;
        const rect = img.parentElement.getBoundingClientRect();
        const c = Math.max(0, Math.min(1, (rect.top + rect.height / 2) / vh));
        img.style.transform = `translateY(${(0.5 - c) * 14}%)`;
      });

      if (zipBannerRef.current) {
        zipBannerRef.current.style.setProperty(
          '--s2',
          String(Math.max(0, Math.min(1, 1 - zipBannerRef.current.getBoundingClientRect().top / vh))),
        );
      }
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateScrollFx);
      }
    };

    updateScrollFx();
    container.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScrollFx);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('on');
            io.unobserve(entry.target);
          }
        }
      },
      { root: container, threshold: 0.15 },
    );

    const targets = container.querySelectorAll('.es-rv, .es-row');
    targets.forEach((el) => io.observe(el));

    return () => {
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScrollFx);
      io.disconnect();
    };
  }, [config.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !previewTarget) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, previewTarget]);

  const scrollToSection = (id: string) => {
    const el = overlayRef.current?.querySelector(`#${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      ref={overlayRef}
      className="es-overlay"
      role="dialog"
      aria-label={config.dialogLabel}
      aria-modal="true"
    >
      <div className="es-progress" />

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

      <header className="es-header">
        <nav ref={navRef} className="es-nav">
          <button
            type="button"
            aria-label="Medicaps University"
            className="bg-transparent border-0 p-0 cursor-pointer"
            onClick={() => scrollToSection('subject-top')}
          >
            <img src="/images/medicaps-logo-nav.webp" alt="Medicaps University" />
          </button>
          <span className="flex-1" />
          <a
            className={`es-nl${activeNavSection === 'subject-papers' ? ' act' : ''}`}
            href="#subject-papers"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('subject-papers');
            }}
          >
            PYQs
          </a>
          <a
            className={`es-nl${activeNavSection === 'subject-topics' ? ' act' : ''}`}
            href="#subject-topics"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('subject-topics');
            }}
          >
            Repeat topics
          </a>
          {config.syllabus && (
            <a
              className={`es-nl${activeNavSection === 'subject-syllabus' ? ' act' : ''}`}
              href="#subject-syllabus"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('subject-syllabus');
              }}
            >
              Syllabus
            </a>
          )}
          <button
            type="button"
            className="es-btn es-btn-o py-2.5! px-4! text-[14px]!"
            onClick={() =>
              onOpenUpload({
                year: config.year ?? '3',
                branchId: 'ai',
                subjectKey: config.id,
                subjectTitle: config.heroTitle,
              })
            }
          >
            + Upload PYQ
          </button>
          <button
            type="button"
            className="es-btn es-btn-p py-2.5! px-4.5! text-[14px]!"
            disabled={zipping}
            onClick={handleDownloadZip}
          >
            <DownloadIcon />
            <span>{zipping ? 'Packing PDFs…' : 'Download ZIP'}</span>
          </button>
        </nav>
      </header>

      <section ref={heroRef} className="es-hero" id="subject-top">
        <MeshCanvas scrollContainerRef={overlayRef} />
        <div className="es-in es-hw">
          <div>
            <h1>{config.heroTitle}</h1>
            <p className="es-hero-lead">{config.heroLead}</p>
            <div className="flex gap-3 flex-wrap">
              <button
                type="button"
                className="es-btn es-btn-w"
                disabled={zipping}
                onClick={handleDownloadZip}
              >
                <DownloadIcon />
                <span>{zipping ? 'Packing PDFs…' : 'Download all as ZIP'}</span>
              </button>
              <a
                className="es-btn es-btn-g"
                href="#subject-papers"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('subject-papers');
                }}
              >
                See the PYQs
              </a>
              {config.syllabus && (
                <a
                  className="es-btn es-btn-g"
                  href="#subject-syllabus"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('subject-syllabus');
                  }}
                >
                  Syllabus
                </a>
              )}
              <button
                type="button"
                className="es-btn es-btn-g"
                onClick={() =>
                  onOpenUpload({
                    year: config.year ?? '3',
                    branchId: 'ai',
                    subjectKey: config.id,
                    subjectTitle: config.heroTitle,
                  })
                }
              >
                + Upload PYQ
              </button>
            </div>
            <small className="block mt-4 text-[#bcbee8] text-[13px]">
              {config.fileSizeNote}
            </small>
          </div>

          <pre className="es-rule" aria-label={config.ruleAriaLabel} {...ruleTiltHandlers}>
            {config.ruleLines.map((line, i) => (
              <i
                key={`${config.id}-rule-${i}`}
                style={{ '--n': line.length, '--i': i } as React.CSSProperties}
              >
                <b>{line.keyword}</b>
                {line.text}
              </i>
            ))}
          </pre>
        </div>
      </section>

      <div className="es-mq-wrap" aria-hidden="true">
        <div ref={marqueeRef} className="es-mq">
          {[...config.marqueeWords, ...config.marqueeWords].map((word, idx) => (
            <span key={`${word}-${idx}`}>{word}</span>
          ))}
        </div>
      </div>

      <main>
        <section id="subject-papers" className="es-sec">
          <div className="es-in">
            <div className="mb-sec-bar">
              <div>
                <h2 className="es-rv">Pick a paper</h2>
                <p className="es-sub es-rv mb-0!">
                  Preview any paper here, then save it as a PDF. Newest first.
                </p>
              </div>
              <button
                type="button"
                className="es-btn es-btn-o"
                onClick={() =>
                  onOpenUpload({
                    year: config.year ?? '3',
                    branchId: 'ai',
                    subjectKey: config.id,
                    subjectTitle: config.heroTitle,
                  })
                }
              >
                + Upload question paper
              </button>
            </div>

            <div className="es-grid mt-9">
              {subjectPyqs.map((item, idx) => (
                <ContributionCard
                  key={item.id}
                  item={item}
                  index={idx}
                  canDelete={isAdminUser || user?.uid === item.uploaderUid}
                  deleting={deletingId === item.id}
                  onPreview={(entry) => setPreviewTarget({ type: 'contribution', item: entry })}
                  onDownload={onDownloadContribution}
                  onDelete={onDeleteContribution}
                />
              ))}

              {config.papers.map((paper, idx) => (
                <article
                  key={paper.id}
                  className="es-card es-rv"
                  style={{ '--d': idx * 120 } as React.CSSProperties}
                  {...paperCardHandlers}
                >
                  <button
                    type="button"
                    className="es-th"
                    aria-label={`Preview ${paper.title}`}
                    onClick={() => setPreviewTarget({ type: 'static', paper })}
                    onPointerMove={(e) => {
                      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                      const r = e.currentTarget.getBoundingClientRect();
                      const x = (e.clientX - r.left) / r.width - 0.5;
                      const y = (e.clientY - r.top) / r.height - 0.5;
                      e.currentTarget.style.transform = `perspective(700px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) scale(1.015)`;
                    }}
                    onPointerLeave={(e) => {
                      e.currentTarget.style.transform = '';
                    }}
                  >
                    <img
                      ref={(el) => {
                        thumbImgRefs.current[idx] = el;
                      }}
                      src={paper.thumbUrl}
                      alt=""
                    />
                    {paper.tag && <span className="es-tag">{paper.tag}</span>}
                  </button>

                  <div className="es-cb">
                    <h3>{paper.title}</h3>
                    <p>{paper.meta}</p>
                    <div className="es-ac">
                      <button
                        type="button"
                        className="es-btn es-btn-o"
                        onClick={() => setPreviewTarget({ type: 'static', paper })}
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        className="es-btn es-btn-p"
                        onClick={() => handleDownloadPaper(paper)}
                      >
                        <DownloadIcon />
                        Download PDF
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div ref={zipBannerRef} className="es-zip es-rv">
              <div>
                <h3>{config.zipBannerTitle}</h3>
                <p>{config.zipBannerDescription}</p>
              </div>
              <button
                type="button"
                className="es-btn es-btn-w"
                disabled={zipping}
                onClick={handleDownloadZip}
              >
                <DownloadIcon />
                <span>{zipping ? 'Packing PDFs…' : 'Download all as ZIP'}</span>
              </button>
            </div>
          </div>
        </section>

        <section id="subject-topics" className="es-sec">
          <div className="es-in">
            <h2 className="es-rv">Topics that keep coming back</h2>
            <p className="es-sub es-rv">
              <b>
                {allRepeatCount} of {totalTopicCount}
              </b>{' '}
              {config.topicsIntroSuffix}
            </p>

            <div className="es-tg">
              {config.repeatTopics.map((section) => {
                const isWideMatrix = config.paperYearShortHeaders.length > 5;
                const isTenColMatrix = config.paperYearShortHeaders.length > 8;
                return (
                  <div
                    key={section.heading}
                    className={`es-gr es-rv${isWideMatrix ? ' es-gr-wide' : ''}${isTenColMatrix ? ' es-gr-10' : ''}`}
                  >
                    <div className="es-gh">
                      <h3>{section.heading}</h3>
                      <div className="es-yr">
                        {config.paperYearShortHeaders.map((yr) => (
                          <u key={yr}>{yr}</u>
                        ))}
                      </div>
                    </div>

                    {section.topics.map(([label, flags], i) => {
                      const askedIn = [...flags]
                        .map((c, j) => (c === '1' ? config.paperYearLabels[j] : ''))
                        .filter(Boolean)
                        .join(', ');
                      return (
                        <div
                          key={label}
                          className="es-row"
                          style={{ '--d': i * 90 } as React.CSSProperties}
                          title={`Asked in: ${askedIn}`}
                        >
                          <span>{label}</span>
                          <div className="es-dots" aria-hidden="true">
                            {[...flags].map((c, j) => (
                              <u key={j} className={c === '1' ? 'y' : ''} />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <p className="mt-4.5 text-[13px] text-[var(--es-mut)]">
              {config.topicsFootnote}
            </p>
          </div>
        </section>

        {config.syllabus && (
          <section id="subject-syllabus" className="es-sec es-syl-sec">
            <div className="es-in">
              <h2 className="es-rv">Official syllabus</h2>
              <p className="es-sub es-rv">{config.syllabus.courseCodeNote}</p>

              <div className="es-syl-board es-rv">
                {config.syllabus.units.map((unit, uIdx) => (
                  <div
                    key={unit.unit}
                    className="es-syl-unit es-rv"
                    style={{ '--d': uIdx * 80 } as React.CSSProperties}
                  >
                    <div className="es-syl-head">
                      <span className="es-syl-kicker">{unit.unit}</span>
                      <h3>{unit.title}</h3>
                      {unit.hours && <p className="es-syl-hours">{unit.hours}</p>}
                    </div>
                    <ul className="es-syl-list">
                      {unit.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {(config.syllabus.textBooks?.length || config.syllabus.referenceBooks?.length) ? (
                <div className="es-syl-books">
                  {config.syllabus.textBooks && config.syllabus.textBooks.length > 0 && (
                    <div className="es-gr es-rv">
                      <div className="es-gh">
                        <h3>Text books</h3>
                      </div>
                      <ol className="es-book-list">
                        {config.syllabus.textBooks.map((book, idx) => (
                          <li key={book}>
                            <span className="es-book-num">{String(idx + 1).padStart(2, '0')}</span>
                            <span>{book}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {config.syllabus.referenceBooks && config.syllabus.referenceBooks.length > 0 && (
                    <div className="es-gr es-rv">
                      <div className="es-gh">
                        <h3>Reference books</h3>
                      </div>
                      <ol className="es-book-list">
                        {config.syllabus.referenceBooks.map((book, idx) => (
                          <li key={book}>
                            <span className="es-book-num">{String(idx + 1).padStart(2, '0')}</span>
                            <span>{book}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </section>
        )}
      </main>

      <footer className="es-footer">
        <div className="es-in">
          <span className="lg">
            <img src="/images/medicaps-logo-crest.webp" alt="Medicaps University" />
          </span>
          <p>{config.footerText}</p>
        </div>
      </footer>

      <PaperLightbox
        target={previewTarget}
        onClose={() => setPreviewTarget(null)}
        onDownloadStatic={handleDownloadPaper}
        onDownloadContribution={onDownloadContribution}
      />

      <div
        className={`es-toast${toastOpen ? ' on' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>
    </div>
  );
}
