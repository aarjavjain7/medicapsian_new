export interface YearItem {
  id: string;
  title: string;
  subtitle: string;
  live: boolean;
}

export interface BranchItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  live: boolean;
}

export type LiveSubjectId =
  | 'csa'
  | 'data-structures'
  | 'expert-systems'
  | 'fmea'
  | 'ai'
  | 'python-essentials'
  | 'computer-networks';

export interface SubjectItem {
  id?: LiveSubjectId;
  title: string;
  shortCode: string;
  papersSummary?: string;
  live: boolean;
}

export interface PaperItem {
  id: string;
  title: string;
  meta: string;
  tag: string;
  filename: string;
  pdfUrl: string;
  thumbUrl: string;
  pageUrls: string[];
}

export interface TopicSection {
  heading: string;
  topics: [string, string][];
}

export interface RuleLine {
  keyword: string;
  text: string;
  length: number;
}

export interface SyllabusUnit {
  unit: string;
  title: string;
  hours?: string;
  topics: string[];
}

export interface SubjectSyllabus {
  courseCodeNote: string;
  units: SyllabusUnit[];
  textBooks?: string[];
  referenceBooks?: string[];
}

export interface SubjectPortalConfig {
  id: LiveSubjectId;
  year?: '1' | '2' | '3' | '4';
  hash: string;
  dialogLabel: string;
  heroTitle: string;
  heroLead: string;
  fileSizeNote: string;
  ruleAriaLabel: string;
  ruleLines: RuleLine[];
  marqueeWords: string[];
  papers: PaperItem[];
  zipFilename: string;
  zipSuccessMessage: string;
  zipBannerTitle: string;
  zipBannerDescription: string;
  paperYearLabels: string[];
  paperYearShortHeaders: string[];
  topicsIntroSuffix: string;
  repeatTopics: TopicSection[];
  topicsFootnote: string;
  syllabus?: SubjectSyllabus;
  footerText: string;
}

export const YEARS: YearItem[] = [
  { id: '1', title: 'Year 1', subtitle: 'Foundations', live: false },
  { id: '2', title: 'Year 2', subtitle: 'Core engineering', live: true },
  { id: '3', title: 'Year 3', subtitle: 'Branches begin', live: true },
  { id: '4', title: 'Year 4', subtitle: 'Final stretch', live: false },
];

export const BRANCHES: BranchItem[] = [
  { id: 'ai', code: 'AI', title: 'B.Tech AI', subtitle: 'Artificial Intelligence', live: true },
  { id: 'core', code: 'CSE', title: 'B.Tech CSE (Core)', subtitle: 'Computer Science', live: false },
  { id: 'cyber', code: 'SEC', title: 'B.Tech Cybersecurity', subtitle: 'Security and defence', live: false },
  { id: 'ds', code: 'DS', title: 'B.Tech Data Science', subtitle: 'Data and analytics', live: false },
];

export const YEAR_2_AI_SUBJECTS: SubjectItem[] = [
  {
    id: 'csa',
    title: 'Computer System Architecture',
    shortCode: 'CSA',
    papersSummary: 'Previous year papers: Dec 2022 – Dec 2025 (5 papers)',
    live: true,
  },
  {
    id: 'data-structures',
    title: 'Data Structures',
    shortCode: 'DS',
    papersSummary: 'Previous year papers: Dec 2022 – Dec 2025 (4 papers) + Syllabus',
    live: true,
  },
];

export const YEAR_3_AI_SUBJECTS: SubjectItem[] = [
  { title: 'Software Engineering', shortCode: 'SE', live: false },
  {
    id: 'expert-systems',
    title: 'Expert Systems',
    shortCode: 'ES',
    papersSummary: 'Previous year papers: Dec 2024, Dec 2025, May 2026',
    live: true,
  },
  {
    id: 'fmea',
    title: 'Fundamentals of Management, Economics and Accountancy',
    shortCode: 'FMEA',
    papersSummary: 'Previous year papers: Dec 2022 – May 2026 (5 papers)',
    live: true,
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    shortCode: 'AI',
    papersSummary: 'Previous year papers: May 2023 – May 2026 (8 papers) + Syllabus',
    live: true,
  },
  {
    id: 'python-essentials',
    title: 'Python Essentials',
    shortCode: 'PY',
    papersSummary: 'Previous year papers: Dec 2022 – May 2026 (8 papers) + Syllabus',
    live: true,
  },
  {
    id: 'computer-networks',
    title: 'Computer Networks',
    shortCode: 'CN',
    papersSummary: 'Previous year papers: May 2022 – Sep 2026 (10 papers) + PYQ Module & Syllabus',
    live: true,
  },
];

export const SUBJECT_PORTALS: Record<LiveSubjectId, SubjectPortalConfig> = {
  'expert-systems': {
    id: 'expert-systems',
    hash: '#expert-systems',
    dialogLabel: 'Expert Systems question papers',
    heroTitle: 'Every Expert Systems paper, ready to download.',
    heroLead:
      'CS3EA16 for B.Tech CSE (AI), year 3. Three end-sem papers from Dec 2024, Dec 2025 and May 2026, as separate PDFs or in one ZIP.',
    fileSizeNote: '3 PDFs, about 1.0 MB, no sign-in needed.',
    ruleAriaLabel:
      'A production rule: if the subject is Expert Systems and there are 3 papers, then zip the papers and download.',
    ruleLines: [
      { keyword: 'IF', text: '    subject = "Expert Systems"', length: 32 },
      { keyword: 'AND', text: '   papers = 3', length: 16 },
      { keyword: 'THEN', text: '  zip(papers)', length: 17 },
      { keyword: 'AND', text: '   download()', length: 16 },
    ],
    marqueeWords: [
      'Components',
      'Knowledge acquisition',
      'Ontologies',
      'Forward chaining',
      'Blackboard',
      'CLIPS',
      'Validation',
      'IoT',
      'Ethics',
    ],
    papers: [
      {
        id: 'm26',
        title: 'End Sem, May 2026',
        meta: '60 marks, 3 hours. Question paper.',
        tag: 'Latest',
        filename: 'CS3EA16_Expert-Systems_May-2026_Paper.pdf',
        pdfUrl: '/papers/m26.pdf',
        thumbUrl: '/papers/m26-thumb.jpg',
        pageUrls: ['/papers/m26-p1.jpg', '/papers/m26-p2.jpg'],
      },
      {
        id: 'd25',
        title: 'End Sem, Dec 2025',
        meta: '60 marks, 3 hours. Question paper.',
        tag: '',
        filename: 'CS3EA16_Expert-Systems_Dec-2025_Paper.pdf',
        pdfUrl: '/papers/d25.pdf',
        thumbUrl: '/papers/d25-thumb.jpg',
        pageUrls: ['/papers/d25-p1.jpg', '/papers/d25-p2.jpg'],
      },
      {
        id: 'd24',
        title: 'End Sem, Dec 2024',
        meta: '60 marks, 3 hours. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3EA16_Expert-Systems_Dec-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/d24.pdf',
        thumbUrl: '/papers/d24-thumb.jpg',
        pageUrls: [
          '/papers/d24-p1.jpg',
          '/papers/d24-p2.jpg',
          '/papers/d24-p3.jpg',
          '/papers/d24-p4.jpg',
          '/papers/d24-p5.jpg',
          '/papers/d24-p6.jpg',
        ],
      },
    ],
    zipFilename: 'Medicaps_CS3EA16_Expert-Systems_Papers.zip',
    zipSuccessMessage: 'Saved the ZIP with 3 papers.',
    zipBannerTitle: 'Take all three papers with you',
    zipBannerDescription: 'One ZIP with the three PDFs, ready for offline revision.',
    paperYearLabels: ['Dec 2024', 'Dec 2025', 'May 2026'],
    paperYearShortHeaders: ['’24', '’25', '’26'],
    topicsIntroSuffix:
      'topics came up in all three papers. Each dot marks a paper that asked about the topic: Dec 2024, Dec 2025 and May 2026, left to right.',
    repeatTopics: [
      {
        heading: 'Basics',
        topics: [
          ['What an expert system is, and its role in AI', '111'],
          ['Components of an expert system', '111'],
          ['Expert vs conventional systems', '111'],
          ['Real-world applications', '111'],
          ['History and evolution', '110'],
        ],
      },
      {
        heading: 'Knowledge',
        topics: [
          ['Knowledge acquisition methods', '111'],
          ['Knowledge engineering process', '111'],
          ['Structured knowledge: rules, decision tables', '111'],
          ['Ontologies', '111'],
        ],
      },
      {
        heading: 'Reasoning',
        topics: [
          ['Inference: forward and backward chaining', '111'],
          ['Rule-based systems', '111'],
          ['Case-based reasoning', '110'],
          ['Modular and distributed architectures', '111'],
          ['Blackboard architecture', '101'],
        ],
      },
      {
        heading: 'Building',
        topics: [
          ['Shells: CLIPS, Jess, Drools', '111'],
          ['Steps to build an expert system', '111'],
          ['Evaluation and validation', '111'],
          ['Maintenance', '011'],
        ],
      },
      {
        heading: 'Beyond',
        topics: [
          ['Integration with IoT and big data', '111'],
          ['Ethics, trust and job displacement', '111'],
          ['Adaptive and self-learning systems', '111'],
        ],
      },
    ],
    topicsFootnote:
      'Topics are grouped by the five sections of the 2025 and 2026 papers and matched by reading each paper, so treat the chart as a study guide.',
    footerText:
      'CS3EA16 Expert Systems · Department of CSE (AI), Medicaps University. Papers belong to Medicaps University and are shared here for students preparing for end-sem exams.',
  },
  fmea: {
    id: 'fmea',
    hash: '#fmea',
    dialogLabel: 'FMEA question papers',
    heroTitle: 'Every FMEA paper, ready to download.',
    heroLead:
      'EN3HS04 / BC3HS05 for B.Tech, year 3. Five end-sem papers from Dec 2022 to May 2026 with marking schemes, as separate PDFs or in one ZIP.',
    fileSizeNote: '5 PDFs, about 3.2 MB, no sign-in needed.',
    ruleAriaLabel:
      'A rule: if the subject is FMEA and there are 5 papers, then zip the papers and download.',
    ruleLines: [
      { keyword: 'IF', text: '    subject = "FMEA"', length: 22 },
      { keyword: 'AND', text: '   papers = 5', length: 16 },
      { keyword: 'THEN', text: '  zip(papers)', length: 17 },
      { keyword: 'AND', text: '   download()', length: 16 },
    ],
    marqueeWords: [
      'Management',
      'Marketing Mix',
      'Elasticity',
      'Cost Sheet',
      'Break-Even',
      'Balance Sheet',
      'Wealth Max',
      'HRM',
      'Inflation',
    ],
    papers: [
      {
        id: 'fmea-2026',
        title: 'End Sem, May 2026',
        meta: '60 marks, 3 hours. Question paper.',
        tag: 'Latest',
        filename: 'EN3HS04_FMEA_May-2026_Paper.pdf',
        pdfUrl: '/papers/fmea/fmea-2026.pdf',
        thumbUrl: '/papers/fmea/fmea-2026-thumb.jpg',
        pageUrls: ['/papers/fmea/fmea-2026-p1.jpg', '/papers/fmea/fmea-2026-p2.jpg'],
      },
      {
        id: 'fmea-2025',
        title: 'End Sem, Dec 2025',
        meta: '60 marks, 3 hours. Question paper.',
        tag: '',
        filename: 'EN3HS04_FMEA_Dec-2025_Paper.pdf',
        pdfUrl: '/papers/fmea/fmea-2025.pdf',
        thumbUrl: '/papers/fmea/fmea-2025-thumb.jpg',
        pageUrls: ['/papers/fmea/fmea-2025-p1.jpg', '/papers/fmea/fmea-2025-p2.jpg'],
      },
      {
        id: 'fmea-2024',
        title: 'End Sem, May 2024',
        meta: '60 marks, 3 hours. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'EN3HS04_FMEA_May-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/fmea/fmea-2024.pdf',
        thumbUrl: '/papers/fmea/fmea-2024-thumb.jpg',
        pageUrls: [
          '/papers/fmea/fmea-2024-p1.jpg',
          '/papers/fmea/fmea-2024-p2.jpg',
          '/papers/fmea/fmea-2024-p3.jpg',
          '/papers/fmea/fmea-2024-p4.jpg',
        ],
      },
      {
        id: 'fmea-2023',
        title: 'End Sem, May 2023',
        meta: '60 marks, 3 hours. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'EN3HS04_FMEA_May-2023_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/fmea/fmea-2023.pdf',
        thumbUrl: '/papers/fmea/fmea-2023-thumb.jpg',
        pageUrls: [
          '/papers/fmea/fmea-2023-p1.jpg',
          '/papers/fmea/fmea-2023-p2.jpg',
          '/papers/fmea/fmea-2023-p3.jpg',
        ],
      },
      {
        id: 'fmea-2022',
        title: 'End Sem, Dec 2022',
        meta: '60 marks, 3 hours. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'EN3HS04_FMEA_Dec-2022_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/fmea/fmea-2022.pdf',
        thumbUrl: '/papers/fmea/fmea-2022-thumb.jpg',
        pageUrls: [
          '/papers/fmea/fmea-2022-p1.jpg',
          '/papers/fmea/fmea-2022-p2.jpg',
          '/papers/fmea/fmea-2022-p3.jpg',
        ],
      },
    ],
    zipFilename: 'Medicaps_EN3HS04_FMEA_Papers.zip',
    zipSuccessMessage: 'Saved the ZIP with 5 papers.',
    zipBannerTitle: 'Take all five papers with you',
    zipBannerDescription: 'One ZIP with all five PDFs and marking schemes, ready for offline revision.',
    paperYearLabels: ['Dec 2022', 'May 2023', 'May 2024', 'Dec 2025', 'May 2026'],
    paperYearShortHeaders: ['’22', '’23', '’24', '’25', '’26'],
    topicsIntroSuffix:
      'topics came up across all five papers. Each dot marks a paper that asked about the topic: Dec 2022 through May 2026, left to right.',
    repeatTopics: [
      {
        heading: 'Management',
        topics: [
          ['Management vs administration', '11111'],
          ['Managerial skills, roles & functions', '11111'],
          ['Decision making & rational process', '10111'],
          ['Cross-cultural issues in management', '10111'],
        ],
      },
      {
        heading: 'Marketing & HRM',
        topics: [
          ['Human Resource Management & functions', '11111'],
          ['Marketing Mix (4Ps) & pricing', '11111'],
          ['Marketing philosophies & orientations', '10111'],
          ['Human Resource Planning & recruitment', '01101'],
        ],
      },
      {
        heading: 'Economics',
        topics: [
          ['Inflation, market structures & national income', '11111'],
          ['Price elasticity & demand/supply', '11110'],
          ['Law of variable proportions & marginal utility', '01111'],
          ['Micro vs macroeconomics & scope', '10101'],
        ],
      },
      {
        heading: 'Accounting & Costing',
        topics: [
          ['Accounting principles & double-entry', '11111'],
          ['Trading, P&L Account & Balance Sheet', '11111'],
          ['Cost accounting, cost sheet & allocation', '11111'],
          ['Break-even analysis & P/V ratio', '11001'],
        ],
      },
      {
        heading: 'Financial Management',
        topics: [
          ['Goals & scope (profit vs wealth max)', '11111'],
          ['Investment, financing & modern FM', '11111'],
          ['Dividend policy decisions', '11101'],
        ],
      },
    ],
    topicsFootnote:
      'Topics are grouped by the five sections of the 2025 and 2026 papers and matched by reading each paper, so treat the chart as a study guide.',
    footerText:
      'EN3HS04 Fundamentals of Management, Economics & Accountancy · Medicaps University. Papers belong to Medicaps University and are shared here for students preparing for end-sem exams.',
  },
  ai: {
    id: 'ai',
    hash: '#ai',
    dialogLabel: 'Artificial Intelligence question papers and syllabus',
    heroTitle: 'Every AI paper, plus the syllabus.',
    heroLead:
      'CS3EA10 / IT3CO30 for B.Tech, year 3. Eight end-sem papers from May 2023 to May 2026 with marking schemes and the complete five-unit syllabus.',
    fileSizeNote: '8 PDFs, about 8.0 MB, no sign-in needed.',
    ruleAriaLabel:
      'A production rule: if the subject is Artificial Intelligence and there are 8 papers, then zip the papers and download.',
    ruleLines: [
      { keyword: 'IF', text: '    subject = "Artificial Intelligence"', length: 41 },
      { keyword: 'AND', text: '   papers = 8', length: 16 },
      { keyword: 'THEN', text: '  zip(papers)', length: 17 },
      { keyword: 'AND', text: '   download()', length: 16 },
    ],
    marqueeWords: [
      'Production Systems',
      'BFS & DFS',
      'A* Search',
      'Hill Climbing',
      'Predicate Logic',
      'Resolution',
      "Bayes' Theorem",
      'Minimax',
      'Alpha-Beta',
      'Block World',
    ],
    papers: [
      {
        id: 'ai-may-2026-ra',
        title: 'End Sem (RA), May 2026',
        meta: '60 marks, 3 hours · RA3EL07 (B.Tech RA). Question paper.',
        tag: 'Latest',
        filename: 'RA3EL07_AI_May-2026_RA_Paper.pdf',
        pdfUrl: '/papers/ai/ai-may-2026-ra.pdf',
        thumbUrl: '/papers/ai/ai-may-2026-ra-thumb.jpg',
        pageUrls: ['/papers/ai/ai-may-2026-ra-p1.jpg', '/papers/ai/ai-may-2026-ra-p2.jpg'],
      },
      {
        id: 'ai-may-2026-csbs',
        title: 'End Sem (CSBS), May 2026',
        meta: '60 marks · CB3CO14 (B.Tech CSBS). Question paper.',
        tag: 'Latest',
        filename: 'CB3CO14_AI_May-2026_CSBS_Paper.pdf',
        pdfUrl: '/papers/ai/ai-may-2026-csbs.pdf',
        thumbUrl: '/papers/ai/ai-may-2026-csbs-thumb.jpg',
        pageUrls: ['/papers/ai/ai-may-2026-csbs-p1.jpg', '/papers/ai/ai-may-2026-csbs-p2.jpg'],
      },
      {
        id: 'ai-dec-2025',
        title: 'End Sem, Dec 2025',
        meta: '60 marks, 3 hours · CS3EA10 (CSE All). Question paper.',
        tag: '',
        filename: 'CS3EA10_AI_Dec-2025_Paper.pdf',
        pdfUrl: '/papers/ai/ai-dec-2025.pdf',
        thumbUrl: '/papers/ai/ai-dec-2025-thumb.jpg',
        pageUrls: ['/papers/ai/ai-dec-2025-p1.jpg', '/papers/ai/ai-dec-2025-p2.jpg'],
      },
      {
        id: 'ai-may-2025',
        title: 'End Sem, May 2025',
        meta: '60 marks, 3 hours · IT3CO30 (IT). Question paper with marking rubric.',
        tag: 'Marking scheme included',
        filename: 'IT3CO30_AI_May-2025_Paper-and-Rubric.pdf',
        pdfUrl: '/papers/ai/ai-may-2025.pdf',
        thumbUrl: '/papers/ai/ai-may-2025-thumb.jpg',
        pageUrls: [
          '/papers/ai/ai-may-2025-p1.jpg',
          '/papers/ai/ai-may-2025-p2.jpg',
          '/papers/ai/ai-may-2025-p3.jpg',
          '/papers/ai/ai-may-2025-p4.jpg',
        ],
      },
      {
        id: 'ai-dec-2024',
        title: 'End Sem, Dec 2024',
        meta: '60 marks, 3 hours · CS3EA10 (CSE All). Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3EA10_AI_Dec-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/ai/ai-dec-2024.pdf',
        thumbUrl: '/papers/ai/ai-dec-2024-thumb.jpg',
        pageUrls: [
          '/papers/ai/ai-dec-2024-p1.jpg',
          '/papers/ai/ai-dec-2024-p2.jpg',
          '/papers/ai/ai-dec-2024-p3.jpg',
          '/papers/ai/ai-dec-2024-p4.jpg',
          '/papers/ai/ai-dec-2024-p5.jpg',
        ],
      },
      {
        id: 'ai-may-2024',
        title: 'End Sem, May 2024',
        meta: '60 marks, 3 hours · IT3CO30 (IT). Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'IT3CO30_AI_May-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/ai/ai-may-2024.pdf',
        thumbUrl: '/papers/ai/ai-may-2024-thumb.jpg',
        pageUrls: [
          '/papers/ai/ai-may-2024-p1.jpg',
          '/papers/ai/ai-may-2024-p2.jpg',
          '/papers/ai/ai-may-2024-p3.jpg',
        ],
      },
      {
        id: 'ai-dec-2023',
        title: 'End Sem, Dec 2023',
        meta: '60 marks, 3 hours · CS3EA10 (CSE All). Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3EA10_AI_Dec-2023_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/ai/ai-dec-2023.pdf',
        thumbUrl: '/papers/ai/ai-dec-2023-thumb.jpg',
        pageUrls: [
          '/papers/ai/ai-dec-2023-p1.jpg',
          '/papers/ai/ai-dec-2023-p2.jpg',
          '/papers/ai/ai-dec-2023-p3.jpg',
        ],
      },
      {
        id: 'ai-may-2023',
        title: 'End Sem, May 2023',
        meta: '60 marks, 3 hours · IT3CO30 (IT). Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'IT3CO30_AI_May-2023_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/ai/ai-may-2023.pdf',
        thumbUrl: '/papers/ai/ai-may-2023-thumb.jpg',
        pageUrls: [
          '/papers/ai/ai-may-2023-p1.jpg',
          '/papers/ai/ai-may-2023-p2.jpg',
          '/papers/ai/ai-may-2023-p3.jpg',
          '/papers/ai/ai-may-2023-p4.jpg',
          '/papers/ai/ai-may-2023-p5.jpg',
        ],
      },
    ],
    zipFilename: 'Medicaps_CS3EA10_Artificial-Intelligence_Papers.zip',
    zipSuccessMessage: 'Saved the ZIP with 8 papers.',
    zipBannerTitle: 'Take all eight papers with you',
    zipBannerDescription: 'One ZIP with all eight PDFs and marking schemes, ready for offline revision.',
    paperYearLabels: [
      'May 2023',
      'Dec 2023',
      'May 2024',
      'Dec 2024',
      'May 2025',
      'Dec 2025',
      'May 2026 (CSBS)',
      'May 2026 (RA)',
    ],
    paperYearShortHeaders: ['M23', 'D23', 'M24', 'D24', 'M25', 'D25', '26C', '26R'],
    topicsIntroSuffix:
      'topics came up across all eight papers. Each dot marks a paper that asked about the topic: May 2023 through May 2026 (CSBS & RA), left to right.',
    repeatTopics: [
      {
        heading: 'Unit I · Basics & Uninformed Search',
        topics: [
          ['AI definition, applications & task domains', '11111111'],
          ['Production systems: types & characteristics', '11111100'],
          ['Breadth-First Search (BFS) vs Depth-First Search (DFS)', '11111110'],
          ['State-space & problem formulation (Water Jug, 8-Puzzle)', '01100110'],
        ],
      },
      {
        heading: 'Unit II · Heuristic Search & Optimization',
        topics: [
          ['Heuristic functions & Hill Climbing limitations', '11011111'],
          ['Best-First Search & A* algorithm', '01111110'],
          ['AO* algorithm & control strategies', '10111001'],
          ['Constraint Satisfaction Problem (CSP)', '00100110'],
        ],
      },
      {
        heading: 'Unit III · Knowledge Representation',
        topics: [
          ['Knowledge representation approaches & issues', '11111111'],
          ['Predicate logic vs Propositional logic & FOL', '11111111'],
          ['Resolution theorem proving & refutation', '10111101'],
          ['Semantic nets, Frames, Scripts & Conceptual Dependency', '10111111'],
        ],
      },
      {
        heading: 'Unit IV · Uncertainty & Planning',
        topics: [
          ['Forward vs Backward reasoning / chaining', '11110110'],
          ['Monotonic vs Non-Monotonic reasoning', '11111100'],
          ["Probabilistic reasoning, Bayes' theorem & Bayesian Networks", '11101111'],
          ['Decision Tree learning & Planning', '11111011'],
        ],
      },
      {
        heading: 'Unit V · Game Playing & Robotics',
        topics: [
          ['Minimax algorithm & game tree', '11111111'],
          ['Alpha-Beta pruning cutoffs', '11111111'],
          ['Block World problem & Robotics', '11111100'],
          ['AI in game playing, Neural Nets & Expert Systems', '10011111'],
        ],
      },
    ],
    topicsFootnote:
      'Topics are mapped to the five units of the Artificial Intelligence syllabus across IT3CO30, CS3EA10, CB3CO14 (CSBS), and RA3EL07 (RA) papers.',
    syllabus: {
      courseCodeNote: 'CS3EA10 / IT3CO30 · Five prescribed units, two textbooks, and four reference books.',
      units: [
        {
          unit: 'Unit I',
          title: 'Introduction to Artificial Intelligence and Search Techniques',
          topics: [
            'Introduction to artificial intelligence',
            'Various types of production systems',
            'Characteristics of production systems',
            'Study and comparison of breadth first search and depth first search techniques',
          ],
        },
        {
          unit: 'Unit II',
          title: 'Heuristic Search and Optimization Techniques',
          topics: [
            'Optimization problems: Hill-climbing search',
            'Simulated annealing like hill climbing',
            'Best first search',
            'A* algorithm, AO* algorithms, and various types of control strategies',
            'Heuristic functions',
            'Constraint Satisfaction Problem',
          ],
        },
        {
          unit: 'Unit III',
          title: 'Knowledge Representation and Reasoning',
          topics: [
            'Knowledge representation and structures',
            'Predicate logic, resolution, refutation, deduction, theorem proving, and inferencing',
            'Semantic networks, scripts, schemas, frames, and conceptual dependency',
          ],
        },
        {
          unit: 'Unit IV',
          title: 'Reasoning Under Uncertainty and Planning',
          topics: [
            'Uncertain knowledge and reasoning',
            'Forward and backward reasoning',
            'Monotonic and nonmonotonic reasoning',
            "Probabilistic reasoning and Bayes' theorem",
            'Decision tree, understanding, common sense, and planning',
          ],
        },
        {
          unit: 'Unit V',
          title: 'Game Playing and Robotics in Artificial Intelligence',
          topics: [
            'Game playing techniques: minimax procedure, alpha-beta cut-offs',
            'Study of the block world problem in robotics',
          ],
        },
      ],
      textBooks: [
        'Elaine Rich, Kevin Knight and Nair, Artificial Intelligence, TMH.',
        'Stuart Russell and Peter Norvig, Artificial Intelligence: A Modern Approach, Pearson.',
      ],
      referenceBooks: [
        'Saroj Kaushik, Artificial Intelligence, Cengage Learning.',
        'N. P. Padhy, Artificial Intelligence and Intelligent Systems, Oxford University Press.',
        'Nils J. Nilsson, Artificial Intelligence: A New Synthesis, Morgan Kaufmann.',
        'David Poole and Alan Mackworth, Artificial Intelligence: Foundations for Computational Agents, Cambridge University Press.',
      ],
    },
    footerText:
      'CS3EA10 Artificial Intelligence · Department of CSE (AI), Medicaps University. Papers belong to Medicaps University and are shared here for students preparing for end-sem exams.',
  },
  'python-essentials': {
    id: 'python-essentials',
    hash: '#python-essentials',
    dialogLabel: 'Python Essentials question papers and syllabus',
    heroTitle: 'Every Python paper, plus the syllabus.',
    heroLead:
      'OE00018 for B.Tech, year 3. Eight End Sem and Mid Sem question papers from Dec 2022 to May 2026 with marking schemes and the complete five-unit syllabus.',
    fileSizeNote: '8 PDFs, about 5.5 MB, no sign-in needed.',
    ruleAriaLabel:
      'A Python function: def get_papers(subject="Python") loads 8 papers, packs a zip archive, and downloads it.',
    ruleLines: [
      { keyword: 'def', text: ' get_papers(subject="Python"):', length: 33 },
      { keyword: '    papers', text: ' = load(count=8)', length: 26 },
      { keyword: '    archive', text: ' = pack_zip(papers)', length: 30 },
      { keyword: '    return', text: ' download(archive)', length: 28 },
    ],
    marqueeWords: [
      'IDLE',
      'Functions',
      'Recursion',
      'Lambda',
      'File I/O',
      'seek() & tell()',
      'OOPS',
      'Inheritance',
      'Polymorphism',
      'Comprehensions',
      'Exceptions',
    ],
    papers: [
      {
        id: 'pe-may-2026',
        title: 'End Sem, May 2026',
        meta: '60 marks, 3 hours · OE00018 (T). Question paper.',
        tag: 'Latest',
        filename: 'OE00018_Python-Essentials_May-2026_Paper.pdf',
        pdfUrl: '/papers/python-essentials/pe-may-2026.pdf',
        thumbUrl: '/papers/python-essentials/pe-may-2026-thumb.jpg',
        pageUrls: [
          '/papers/python-essentials/pe-may-2026-p1.jpg',
          '/papers/python-essentials/pe-may-2026-p2.jpg',
        ],
      },
      {
        id: 'pe-dec-2025',
        title: 'End Sem, Dec 2025',
        meta: '60 marks, 3 hours · OE00018 (T). Question paper.',
        tag: '',
        filename: 'OE00018_Python-Essentials_Dec-2025_Paper.pdf',
        pdfUrl: '/papers/python-essentials/pe-dec-2025.pdf',
        thumbUrl: '/papers/python-essentials/pe-dec-2025-thumb.jpg',
        pageUrls: [
          '/papers/python-essentials/pe-dec-2025-p1.jpg',
          '/papers/python-essentials/pe-dec-2025-p2.jpg',
        ],
      },
      {
        id: 'pe-mst-2025',
        title: 'Mid Sem Test-I, Sep 2025',
        meta: '20 marks, 50 mins · OE00018 (Units 1–2). Question paper.',
        tag: 'Mid Sem',
        filename: 'OE00018_Python-Essentials_MST-1_Sep-2025_Paper.pdf',
        pdfUrl: '/papers/python-essentials/pe-mst-2025.pdf',
        thumbUrl: '/papers/python-essentials/pe-mst-2025-thumb.jpg',
        pageUrls: ['/papers/python-essentials/pe-mst-2025-p1.jpg'],
      },
      {
        id: 'pe-dec-2024',
        title: 'End Sem, Dec 2024',
        meta: '60 marks, 3 hours · OE00018. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'OE00018_Python-Essentials_Dec-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/python-essentials/pe-dec-2024.pdf',
        thumbUrl: '/papers/python-essentials/pe-dec-2024-thumb.jpg',
        pageUrls: [
          '/papers/python-essentials/pe-dec-2024-p1.jpg',
          '/papers/python-essentials/pe-dec-2024-p2.jpg',
          '/papers/python-essentials/pe-dec-2024-p3.jpg',
        ],
      },
      {
        id: 'pe-mst-2024',
        title: 'Mid Sem I & II, 2024',
        meta: '30 marks each, 1.5 hours · Sep & Nov 2024 combined MST papers.',
        tag: 'Mid Sem I & II',
        filename: 'OE00018_Python-Essentials_MST-1-and-2_2024_Papers.pdf',
        pdfUrl: '/papers/python-essentials/pe-mst-2024.pdf',
        thumbUrl: '/papers/python-essentials/pe-mst-2024-thumb.jpg',
        pageUrls: [
          '/papers/python-essentials/pe-mst-2024-p1.jpg',
          '/papers/python-essentials/pe-mst-2024-p2.jpg',
          '/papers/python-essentials/pe-mst-2024-p3.jpg',
          '/papers/python-essentials/pe-mst-2024-p4.jpg',
          '/papers/python-essentials/pe-mst-2024-p5.jpg',
        ],
      },
      {
        id: 'pe-dec-2023',
        title: 'End Sem, Dec 2023',
        meta: '60 marks, 3 hours · OE00018. Question paper.',
        tag: '',
        filename: 'OE00018_Python-Essentials_Dec-2023_Paper.pdf',
        pdfUrl: '/papers/python-essentials/pe-dec-2023.pdf',
        thumbUrl: '/papers/python-essentials/pe-dec-2023-thumb.jpg',
        pageUrls: [
          '/papers/python-essentials/pe-dec-2023-p1.jpg',
          '/papers/python-essentials/pe-dec-2023-p2.jpg',
        ],
      },
      {
        id: 'pe-mst-2023',
        title: 'Mid Sem I & II, 2023',
        meta: '1.5 hours each · Sep & Nov 2023 combined MST papers.',
        tag: 'Mid Sem I & II',
        filename: 'OE00018_Python-Essentials_MST-1-and-2_2023_Papers.pdf',
        pdfUrl: '/papers/python-essentials/pe-mst-2023.pdf',
        thumbUrl: '/papers/python-essentials/pe-mst-2023-thumb.jpg',
        pageUrls: [
          '/papers/python-essentials/pe-mst-2023-p1.jpg',
          '/papers/python-essentials/pe-mst-2023-p2.jpg',
          '/papers/python-essentials/pe-mst-2023-p3.jpg',
          '/papers/python-essentials/pe-mst-2023-p4.jpg',
        ],
      },
      {
        id: 'pe-dec-2022',
        title: 'End Sem, Dec 2022',
        meta: '60 marks, 3 hours · OE00018. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'OE00018_Python-Essentials_Dec-2022_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/python-essentials/pe-dec-2022.pdf',
        thumbUrl: '/papers/python-essentials/pe-dec-2022-thumb.jpg',
        pageUrls: [
          '/papers/python-essentials/pe-dec-2022-p1.jpg',
          '/papers/python-essentials/pe-dec-2022-p2.jpg',
          '/papers/python-essentials/pe-dec-2022-p3.jpg',
          '/papers/python-essentials/pe-dec-2022-p4.jpg',
        ],
      },
    ],
    zipFilename: 'Medicaps_OE00018_Python-Essentials_Papers.zip',
    zipSuccessMessage: 'Saved the ZIP with 8 papers.',
    zipBannerTitle: 'Take all eight papers with you',
    zipBannerDescription:
      'One ZIP with all five End Sem and three Mid Sem PDFs, ready for offline revision.',
    paperYearLabels: [
      'Dec 2022',
      'MST I & II 2023',
      'Dec 2023',
      'MST I & II 2024',
      'Dec 2024',
      'MST I Sep 2025',
      'Dec 2025',
      'May 2026',
    ],
    paperYearShortHeaders: ['22D', '23M', '23D', '24M', '24D', '25M', '25D', '26M'],
    topicsIntroSuffix:
      'topics came up across every single paper (including Mid-Sem tests). Each dot marks a paper that asked about the topic: Dec 2022 through May 2026, left to right.',
    repeatTopics: [
      {
        heading: 'Unit I · Basic Introduction',
        topics: [
          ['Python features, applications & Python 2 vs 3', '01111111'],
          ['IDLE, program structure, indentation & quoting', '01110111'],
          ['Operators, precedence (/ vs //) & arithmetic programs', '11111111'],
          ['Basic data types, variables & built-in objects', '11011001'],
        ],
      },
      {
        heading: 'Unit II · Functions & Sequences',
        topics: [
          ['Functions, arguments, scope & recursion (factorial / Fibonacci)', '11101101'],
          ['Lambda functions & built-ins (globals, locals, vars, eval, exec, repr)', '11101111'],
          ['Strings, tuples & lists (slicing, methods, differences)', '11111011'],
          ['Conditionals, loops & control flow', '11111010'],
        ],
      },
      {
        heading: 'Unit III · File Operations',
        topics: [
          ['read(), readline(), readlines() & write() / writelines()', '11111011'],
          ['File access modes, open/close & word frequency programs', '11111001'],
          ['File pointer manipulation using seek() & tell()', '01110011'],
          ['Reading config files & writing log files', '00010010'],
        ],
      },
      {
        heading: 'Unit IV · OOPS Concepts',
        topics: [
          ['Classes, objects, constructors (__init__) & destructors (__del__)', '11111001'],
          ['Inheritance, multiple inheritance (MRO) & method overriding', '11111010'],
          ['Encapsulation & private / protected attributes', '10110011'],
          ['Polymorphism & operator overloading (__add__, special methods)', '11011011'],
        ],
      },
      {
        heading: 'Unit V · Mutable Types, Exceptions & Modules',
        topics: [
          ['Dictionaries, sets & mutable vs immutable data types', '11111011'],
          ['Exception handling (try, except, else, finally & built-in errors)', '10101011'],
          ['List & dictionary comprehensions', '01011010'],
          ['Standard modules (math, random, datetime)', '10100001'],
        ],
      },
    ],
    topicsFootnote:
      'Topics are mapped to the five units of the OE00018 Python Essentials syllabus across End Sem (Dec 2022 – May 2026) and Mid Sem (2023 – 2025) papers. Note: MST-I Sep 2025 covers Units 1–2 only.',
    syllabus: {
      courseCodeNote:
        'OE00018 Python Essentials · Five prescribed units (45 total hours: 37 CT + 8 SL).',
      units: [
        {
          unit: 'Unit-1',
          title: 'Basic Introduction',
          hours: '9 hrs (CT: 7 hrs, SL: 2 hrs)',
          topics: [
            'Introduction to Python, history, and features',
            'Command interpreter and development environment — IDLE',
            'Applications of Python and Python 2 vs Python 3 differences',
            'Basic program structure — quotation and indentation',
            'Operators, basic data types, and in-built objects',
          ],
        },
        {
          unit: 'Unit-2',
          title: 'Function and Sequence',
          hours: '10 hrs (CT: 8 hrs, SL: 2 hrs)',
          topics: [
            'Functions: definition and use, arguments, argument passing, block structure, scope, and recursion',
            'Conditionals and Boolean expressions, lambda function',
            'In-built functions: str(), globals(), locals(), vars(), eval(), exec(), execfile(), repr(), ascii()',
            'Sequences: strings, tuples, and lists — iteration, looping and control flow, string methods and formatting',
          ],
        },
        {
          unit: 'Unit-3',
          title: 'File Operation & OOPS Concepts',
          hours: '9 hrs (CT: 8 hrs, SL: 1 hr)',
          topics: [
            'Reading config files in Python and writing log files in Python',
            'Understanding read functions: read(), readline(), and readlines()',
            'Understanding write functions: write() and writelines()',
            'Manipulating the file pointer using seek()',
          ],
        },
        {
          unit: 'Unit-4',
          title: 'OOPS Concepts',
          hours: '9 hrs (CT: 8 hrs, SL: 1 hr)',
          topics: [
            'Object-oriented concepts: encapsulation, polymorphism, classes, and class instances',
            'Constructors & destructors: __init__ and __del__',
            'Multiple inheritance and operator overloading',
            'Properties, special methods, and emulating built-in types',
          ],
        },
        {
          unit: 'Unit-5',
          title: 'Mutable Data Types, Exception and Standard Modules',
          hours: '8 hrs (CT: 6 hrs, SL: 2 hrs)',
          topics: [
            'Dictionaries, sets, and mutability',
            'Exceptions and exception handling',
            'List and dict comprehensions',
            'Standard modules — math, random, and packages',
          ],
        },
      ],
    },
    footerText:
      'OE00018 Python Essentials · Medicaps University. Papers belong to Medicaps University and are shared here for students preparing for mid-sem and end-sem exams.',
  },
  'computer-networks': {
    id: 'computer-networks',
    hash: '#computer-networks',
    dialogLabel: 'Computer Networks question papers, PYQ module, and syllabus',
    heroTitle: 'Every CN paper, PYQ module, and syllabus.',
    heroLead:
      'CS3CO43 / CS3CO41 / BC3CO67 (plus CB3CO12 CSBS) for B.Tech, year 3. Ten End Sem and Mid Sem papers from May 2022 to Sep 2026 alongside the 44-page unit-wise PYQ Module and official five-unit syllabus.',
    fileSizeNote: '11 PDFs (10 papers + PYQ Module), about 9.4 MB, no sign-in needed.',
    ruleAriaLabel:
      'A routing rule: match subject="Computer Networks", pack 10 papers plus the PYQ Module into a ZIP, and download.',
    ruleLines: [
      { keyword: 'ROUTE', text: ' subject = "Computer Networks"', length: 35 },
      { keyword: 'MATCH', text: ' papers = 10 + "PYQ Module"', length: 33 },
      { keyword: 'PACK', text: '  zip(pdfs)', length: 15 },
      { keyword: 'SEND', text: '  download()', length: 16 },
    ],
    marqueeWords: [
      'ALOHA & CSMA',
      'Ethernet',
      'Subnetting',
      'CIDR & VLSM',
      'DHCP & ARP',
      'Dijkstra',
      'Bellman-Ford',
      'Token Bucket',
      'QoS & RSVP',
      'TCP / UDP',
      'Three-Way Handshake',
      'SMTP & DNS',
    ],
    papers: [
      {
        id: 'cn-pyq-module',
        title: 'Complete PYQ Module',
        meta: '44 pages · CS3CO43 Units 1–5 (199 consolidated entries) + CSBS & numerical index.',
        tag: 'PYQ Module',
        filename: 'CS3CO43_Computer-Networks_PYQ-Module.pdf',
        pdfUrl: '/papers/computer-networks/cn-pyq-module.pdf',
        thumbUrl: '/papers/computer-networks/cn-pyq-module-thumb.jpg',
        pageUrls: Array.from(
          { length: 44 },
          (_, i) => `/papers/computer-networks/cn-pyq-module-p${i + 1}.jpg`,
        ),
      },
      {
        id: 'cn-mst1-2026',
        title: 'Mid Sem Test-I, Sep 2026',
        meta: '30 marks, 2 hours · CS3CO43 (T) All branches (Units 1–2). Question paper.',
        tag: 'Latest',
        filename: 'CS3CO43_Computer-Networks_MST-1_Sep-2026_Paper.pdf',
        pdfUrl: '/papers/computer-networks/cn-mst1-2026.pdf',
        thumbUrl: '/papers/computer-networks/cn-mst1-2026-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-mst1-2026-p1.jpg',
          '/papers/computer-networks/cn-mst1-2026-p2.jpg',
        ],
      },
      {
        id: 'cn-may-2026',
        title: 'End Sem, May 2026',
        meta: '60 marks, 3 hours · CS3CO43 (T) B.Tech CSE & CSE-AI. Question paper.',
        tag: 'Latest',
        filename: 'CS3CO43_Computer-Networks_May-2026_Paper.pdf',
        pdfUrl: '/papers/computer-networks/cn-may-2026.pdf',
        thumbUrl: '/papers/computer-networks/cn-may-2026-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-may-2026-p1.jpg',
          '/papers/computer-networks/cn-may-2026-p2.jpg',
        ],
      },
      {
        id: 'cn-may-2026-csbs',
        title: 'End Sem (CSBS), May 2026',
        meta: '60 marks, 3 hours · CB3CO12 (T) B.Tech CSBS. Question paper.',
        tag: 'Latest',
        filename: 'CB3CO12_Computer-Networks_May-2026_CSBS_Paper.pdf',
        pdfUrl: '/papers/computer-networks/cn-may-2026-csbs.pdf',
        thumbUrl: '/papers/computer-networks/cn-may-2026-csbs-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-may-2026-csbs-p1.jpg',
          '/papers/computer-networks/cn-may-2026-csbs-p2.jpg',
          '/papers/computer-networks/cn-may-2026-csbs-p3.jpg',
        ],
      },
      {
        id: 'cn-dec-2025',
        title: 'End Sem, Dec 2025',
        meta: '60 marks, 3 hours · CS3CO43 / CS3CO41 / BC3CO67 (CSE All). Question paper with rubric.',
        tag: 'Marking scheme included',
        filename: 'CS3CO43_Computer-Networks_Dec-2025_Paper-and-Rubric.pdf',
        pdfUrl: '/papers/computer-networks/cn-dec-2025.pdf',
        thumbUrl: '/papers/computer-networks/cn-dec-2025-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-dec-2025-p1.jpg',
          '/papers/computer-networks/cn-dec-2025-p2.jpg',
          '/papers/computer-networks/cn-dec-2025-p3.jpg',
        ],
      },
      {
        id: 'cn-mst1-2025',
        title: 'Mid Sem Test-I, Sep 2025',
        meta: '20 marks, 50 mins · CS3CO43 / BC3CO67 (Units 1–2). Question paper.',
        tag: 'Mid Sem',
        filename: 'CS3CO43_Computer-Networks_MST-1_Sep-2025_Paper.pdf',
        pdfUrl: '/papers/computer-networks/cn-mst1-2025.pdf',
        thumbUrl: '/papers/computer-networks/cn-mst1-2025-thumb.jpg',
        pageUrls: ['/papers/computer-networks/cn-mst1-2025-p1.jpg'],
      },
      {
        id: 'cn-dec-2024',
        title: 'End Sem, Dec 2024',
        meta: '60 marks, 3 hours · CS3CO43 / BC3CO41 / BC3CO67 (CSE All). Paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3CO43_Computer-Networks_Dec-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/computer-networks/cn-dec-2024.pdf',
        thumbUrl: '/papers/computer-networks/cn-dec-2024-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-dec-2024-p1.jpg',
          '/papers/computer-networks/cn-dec-2024-p2.jpg',
          '/papers/computer-networks/cn-dec-2024-p3.jpg',
          '/papers/computer-networks/cn-dec-2024-p4.jpg',
        ],
      },
      {
        id: 'cn-mst-2024',
        title: 'Mid Sem I & II, 2024',
        meta: '30 marks each, 1.5 hours · CS3CO43 / BC3CO67 Sep & Nov 2024 combined MST papers.',
        tag: 'Mid Sem I & II',
        filename: 'CS3CO43_Computer-Networks_MST-1-and-2_2024_Papers.pdf',
        pdfUrl: '/papers/computer-networks/cn-mst-2024.pdf',
        thumbUrl: '/papers/computer-networks/cn-mst-2024-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-mst-2024-p1.jpg',
          '/papers/computer-networks/cn-mst-2024-p2.jpg',
          '/papers/computer-networks/cn-mst-2024-p3.jpg',
          '/papers/computer-networks/cn-mst-2024-p4.jpg',
          '/papers/computer-networks/cn-mst-2024-p5.jpg',
        ],
      },
      {
        id: 'cn-mst-2023',
        title: 'Mid Sem I & II, 2023',
        meta: '30 marks each, 1.5 hours · CS3CO41 Sep & Nov 2023 combined MST papers.',
        tag: 'Mid Sem I & II',
        filename: 'CS3CO41_Computer-Networks_MST-1-and-2_2023_Papers.pdf',
        pdfUrl: '/papers/computer-networks/cn-mst-2023.pdf',
        thumbUrl: '/papers/computer-networks/cn-mst-2023-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-mst-2023-p1.jpg',
          '/papers/computer-networks/cn-mst-2023-p2.jpg',
          '/papers/computer-networks/cn-mst-2023-p3.jpg',
          '/papers/computer-networks/cn-mst-2023-p4.jpg',
        ],
      },
      {
        id: 'cn-dec-2022',
        title: 'End Sem (CSBS), Dec 2022',
        meta: '60 marks, 3 hours · CB3CO12 B.Tech CSBS. Question paper.',
        tag: '',
        filename: 'CB3CO12_Computer-Networks_Dec-2022_CSBS_Paper.pdf',
        pdfUrl: '/papers/computer-networks/cn-dec-2022.pdf',
        thumbUrl: '/papers/computer-networks/cn-dec-2022-thumb.jpg',
        pageUrls: ['/papers/computer-networks/cn-dec-2022-p1.jpg'],
      },
      {
        id: 'cn-may-2022',
        title: 'End Sem (CSBS), May 2022',
        meta: '60 marks, 3 hours · CB3CO12 B.Tech CSBS. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CB3CO12_Computer-Networks_May-2022_CSBS_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/computer-networks/cn-may-2022.pdf',
        thumbUrl: '/papers/computer-networks/cn-may-2022-thumb.jpg',
        pageUrls: [
          '/papers/computer-networks/cn-may-2022-p1.jpg',
          '/papers/computer-networks/cn-may-2022-p2.jpg',
          '/papers/computer-networks/cn-may-2022-p3.jpg',
        ],
      },
    ],
    zipFilename: 'Medicaps_CS3CO43_Computer-Networks_Papers_and_Module.zip',
    zipSuccessMessage: 'Saved the ZIP with 10 papers + PYQ Module.',
    zipBannerTitle: 'Take all 10 papers + PYQ module with you',
    zipBannerDescription:
      'One ZIP containing all six End Sem papers, four combined Mid Sem sets, and the 44-page PYQ Module.',
    paperYearLabels: [
      'May 2022 (CSBS)',
      'Dec 2022 (CSBS)',
      'MST I & II 2023',
      'MST I & II 2024',
      'Dec 2024',
      'MST I Sep 2025',
      'Dec 2025',
      'May 2026 (CSBS)',
      'May 2026',
      'MST I Sep 2026',
    ],
    paperYearShortHeaders: ['22M', '22D', '23T', '24T', '24D', '25T', '25D', '26C', '26M', '26T'],
    topicsIntroSuffix:
      'topic group appeared in every single exam paper (CSMA/CD vs CSMA/CA). Each dot marks a paper that asked about the topic: May 2022 through Sep 2026, left to right.',
    repeatTopics: [
      {
        heading: 'Unit 1 · MAC Sublayer & Ethernet',
        topics: [
          ['ALOHA, Slotted ALOHA & channel allocation', '0111111010'],
          ['CSMA, CSMA/CD vs CSMA/CA & NAV', '1111111111'],
          ['Ethernet frame format & MAC address', '0011001111'],
          ['Binary exponential backoff, Ethernet perf & Fast/Gigabit', '1001110011'],
        ],
      },
      {
        heading: 'Unit 2 · Internetworking & IP',
        topics: [
          ['IPv4 classes, subnetting numericals & VLSM', '1011111111'],
          ['NAT, CIDR, supernetting, IPv4 header & fragmentation', '0011111111'],
          ['ARP, RARP, BOOTP & DHCP allocation/format', '1111111001'],
          ['IPv4 vs IPv6, ICMP & traceroute', '1111001011'],
        ],
      },
      {
        heading: 'Unit 3 · Routing, Congestion & QoS',
        topics: [
          ['Dijkstra, Bellman-Ford, Distance Vector & Link State', '0111101010'],
          ['Congestion control & Leaky / Token Bucket', '1111001010'],
          ['Quality of Service (QoS), IntServ, DiffServ & RSVP', '0001101010'],
        ],
      },
      {
        heading: 'Unit 4 · Transport & Session Layers',
        topics: [
          ['TCP vs UDP, transport services & socket addressing', '1111101110'],
          ['TCP connection management & three-way handshake', '1011100110'],
          ['TCP & UDP header formats, flags & urgent pointer', '0111101100'],
          ['TCP flow control, slow start, congestion & timers', '0011100110'],
          ['Session layer: authentication, authorization & setup', '0010001000'],
        ],
      },
      {
        heading: 'Unit 5 · Presentation & Application',
        topics: [
          ['Presentation layer, WWW, URL & static/dynamic web', '1100101010'],
          ['Email architecture, SMTP & mail protocols', '1100101110'],
          ['DNS, Resource Records & DDNS', '1000101110'],
          ['FTP, SSH & SNMP', '0100100010'],
        ],
      },
      {
        heading: 'Supplementary · CSBS Syllabus Topics',
        topics: [
          ['OSI vs TCP/IP model, LAN/MAN/WAN & topologies', '1100000100'],
          ['Transmission media & multiplexing (TDM, FDM, WDM)', '1100000100'],
          ['Error control & ARQ (CRC, Hamming, Stop-Wait, GBN)', '1100000100'],
          ['Firewalls, cryptography & network security', '1100000100'],
        ],
      },
    ],
    topicsFootnote:
      'Topics are mapped from the 44-page Computer Networks PYQ Module across all 10 exam PDFs (May 2022 – Sep 2026). Note: 25T (Sep 2025) & 26T (Sep 2026) are MST-I papers covering Units 1–2 only; 22M, 22D & 26C are CSBS papers.',
    syllabus: {
      courseCodeNote:
        'CS3CO43 / CS3CO41 / BC3CO67 (with CSBS CB3CO12 supplementary alignment) · Five prescribed units.',
      units: [
        {
          unit: 'Unit 1',
          title: 'MAC Sublayer',
          topics: [
            'Static and dynamic channel allocation in LAN',
            'MAC protocols — ALOHA and Slotted ALOHA, CSMA, CSMA/CD, CSMA/CA',
            'Collision-free protocols and Limited Contention Protocols',
            'Ethernet: Ethernet cabling, Frame Format, Binary Exponential Back-off Algorithm, Ethernet Performance, Fast and Gigabit Ethernet, MAC address',
          ],
        },
        {
          unit: 'Unit 2',
          title: 'Internetworking',
          topics: [
            'Internetworking, tunnelling, fragmentation and reassembly',
            'IP protocol and IPv4 addresses, subnet addressing, subnet mask, supernetting and CIDR, NAT',
            'ICMP header, message types, and traceroute',
            'ARP & RARP; BOOTP and DHCP: address allocation, configuration & packet format',
            'OSPF and BGP; comparative study of IPv4 & IPv6',
          ],
        },
        {
          unit: 'Unit 3',
          title: 'Network Layer',
          topics: [
            'Design issues and routing algorithms: Dijkstra’s algorithm, Bellman-Ford algorithm, Link State Routing, Hierarchical Routing',
            'Congestion Control Algorithms: general principles of congestion control, prevention policies, congestion control in virtual-circuit subnets, congestion control in datagram subnets',
            'QoS — techniques for achieving good QoS, traffic management, Integrated and Differentiated Services, RSVP',
          ],
        },
        {
          unit: 'Unit 4',
          title: 'Transport Layer',
          topics: [
            'Design issues, transport service primitives, and socket programming',
            'TCP: connection management, reliability of data transfers, TCP flow control, TCP congestion control, TCP header format, TCP timer management',
            'UDP: header format, RPC, and RTP',
            'Session layer: authentication, authorization, and session layer protocols (PAP, SCP, H.245)',
          ],
        },
        {
          unit: 'Unit 5',
          title: 'Presentation Layer and Application Layer',
          topics: [
            'Presentation layer: data conversion, character code translation, presentation layer protocol',
            'Application layer: WWW architectural overview, URL — static and dynamic web, FTP, SSH',
            'Email — architecture and services, SMTP',
            'DNS — name system, resource records, name servers, and Network Management (SNMP)',
          ],
        },
      ],
    },
    footerText:
      'CS3CO43 Computer Networks · Department of CSE / CSE (AI), Medicaps University. Papers belong to Medicaps University and are shared here for students preparing for mid-sem and end-sem exams.',
  },
  csa: {
    id: 'csa',
    year: '2',
    hash: '#computer-system-architecture',
    dialogLabel: 'Computer System Architecture question papers',
    heroTitle: 'Every CSA paper, ready to download.',
    heroLead:
      'CS3CO34 / CS3CO22 / BC3CO54 for B.Tech CSE (AI), year 2. Five End Sem and Mid Sem papers from Dec 2022 to Dec 2025 with marking schemes, as separate PDFs or in one ZIP.',
    fileSizeNote: '5 PDFs (4 End Sem + MST I & II 2025), about 3.9 MB, no sign-in needed.',
    ruleAriaLabel:
      'An RTL instruction: IF subject = CSA AND papers = 5 THEN zip(papers) AND download().',
    ruleLines: [
      { keyword: 'IF', text: '    subject = "CSA"', length: 21 },
      { keyword: 'AND', text: '   papers = 5', length: 16 },
      { keyword: 'THEN', text: '  zip(papers)', length: 17 },
      { keyword: 'AND', text: '   download()', length: 16 },
    ],
    marqueeWords: [
      'Common Bus',
      'RTL & Micro-ops',
      'Instruction Cycle',
      'Addressing Modes',
      'Booth’s Algorithm',
      'Restoring Division',
      'DMA Controller',
      'Cache Mapping',
      'Pipelining',
      'RISC vs CISC',
    ],
    papers: [
      {
        id: 'csa-dec-2025',
        title: 'End Sem, Dec 2025',
        meta: '60 marks, 3 hours · CS3CO34 / BC3CO54 (T). Question paper with marking rubric.',
        tag: 'Latest',
        filename: 'CS3CO34_CSA_Dec-2025_Paper-and-Rubric.pdf',
        pdfUrl: '/papers/csa/csa-dec-2025.pdf',
        thumbUrl: '/papers/csa/csa-dec-2025-thumb.jpg',
        pageUrls: [
          '/papers/csa/csa-dec-2025-p1.jpg',
          '/papers/csa/csa-dec-2025-p2.jpg',
          '/papers/csa/csa-dec-2025-p3.jpg',
        ],
      },
      {
        id: 'csa-mst-2025',
        title: 'Mid Sem I & II, 2025',
        meta: '20 marks each, 50 mins · CS3CO34 Sep & Nov 2025 combined MST papers.',
        tag: 'Mid Sem I & II',
        filename: 'CS3CO34_CSA_MST-1-and-2_2025_Papers.pdf',
        pdfUrl: '/papers/csa/csa-mst-2025.pdf',
        thumbUrl: '/papers/csa/csa-mst-2025-thumb.jpg',
        pageUrls: [
          '/papers/csa/csa-mst-2025-p1.jpg',
          '/papers/csa/csa-mst-2025-p2.jpg',
        ],
      },
      {
        id: 'csa-dec-2024',
        title: 'End Sem, Dec 2024',
        meta: '60 marks, 3 hours · CS3CO34 / BC3CO54. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3CO34_CSA_Dec-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/csa/csa-dec-2024.pdf',
        thumbUrl: '/papers/csa/csa-dec-2024-thumb.jpg',
        pageUrls: [
          '/papers/csa/csa-dec-2024-p1.jpg',
          '/papers/csa/csa-dec-2024-p2.jpg',
          '/papers/csa/csa-dec-2024-p3.jpg',
        ],
      },
      {
        id: 'csa-dec-2023',
        title: 'End Sem, Dec 2023',
        meta: '60 marks, 3 hours · CS3CO34 / BC3CO54. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3CO34_CSA_Dec-2023_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/csa/csa-dec-2023.pdf',
        thumbUrl: '/papers/csa/csa-dec-2023-thumb.jpg',
        pageUrls: [
          '/papers/csa/csa-dec-2023-p1.jpg',
          '/papers/csa/csa-dec-2023-p2.jpg',
          '/papers/csa/csa-dec-2023-p3.jpg',
        ],
      },
      {
        id: 'csa-dec-2022',
        title: 'End Sem, Dec 2022',
        meta: '60 marks, 3 hours · CS3CO22 / CS3CO34 / IT3CO20. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3CO34_CSA_Dec-2022_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/csa/csa-dec-2022.pdf',
        thumbUrl: '/papers/csa/csa-dec-2022-thumb.jpg',
        pageUrls: [
          '/papers/csa/csa-dec-2022-p1.jpg',
          '/papers/csa/csa-dec-2022-p2.jpg',
        ],
      },
    ],
    zipFilename: 'Medicaps_CS3CO34_Computer-System-Architecture_Papers.zip',
    zipSuccessMessage: 'Saved the ZIP with 5 papers.',
    zipBannerTitle: 'Take all five papers with you',
    zipBannerDescription:
      'One ZIP with all four End Sem papers (with marking schemes) and the 2025 Mid Sem I & II set.',
    paperYearLabels: ['Dec 2022', 'Dec 2023', 'Dec 2024', 'MST I & II 2025', 'Dec 2025'],
    paperYearShortHeaders: ['’22', '’23', '’24', '25M', '’25'],
    topicsIntroSuffix:
      'topics came up across every single paper set. Each dot marks a paper that asked about the topic: Dec 2022 through Dec 2025, left to right.',
    repeatTopics: [
      {
        heading: 'Unit 1 · Basics, Buses & Micro-operations',
        topics: [
          ['Computer architecture vs organization, types & generations', '10111'],
          ['Basic functional units & common bus system', '11111'],
          ['Register Transfer Language (RTL) & micro-operations', '11111'],
        ],
      },
      {
        heading: 'Unit 2 · CPU Control & Addressing Modes',
        topics: [
          ['Instruction cycle, registers & memory/register instructions', '11111'],
          ['Addressing modes with examples & diagrams', '11111'],
          ['Microprogrammed control unit & address sequencing', '00011'],
        ],
      },
      {
        heading: 'Unit 3 · Computer Arithmetic',
        topics: [
          ['Signed-magnitude addition/subtraction & hardware', '11111'],
          ['Booth’s multiplication algorithm & flowchart', '11111'],
          ['Restoring binary division & divide overflow', '11111'],
        ],
      },
      {
        heading: 'Unit 4 · Memory & Input-Output',
        topics: [
          ['Priority interrupts & Direct Memory Access (DMA)', '11111'],
          ['Associative memory, memory hierarchy & cache mapping', '11111'],
          ['Asynchronous data transfer, handshaking & serial I/O', '10110'],
        ],
      },
      {
        heading: 'Unit 5 · Pipelining, RISC/CISC & Parallelism',
        topics: [
          ['Pipelining, hazards & arithmetic pipeline', '11001'],
          ['Array & Vector processors / Flynn’s classification', '11101'],
          ['Multiprocessor, multicore & interprocess communication', '10101'],
          ['RISC vs CISC architecture', '01100'],
        ],
      },
    ],
    topicsFootnote:
      'Topics are grouped across the five CSA units from CS3CO22 / CS3CO34 / BC3CO54 End Sem (Dec 2022 – Dec 2025) and Mid Sem (Sep & Nov 2025) papers. Note: MST I & II 2025 cover Units 1–4 only.',
    footerText:
      'CS3CO34 Computer System Architecture · Department of CSE (AI), Medicaps University. Papers belong to Medicaps University and are shared here for students preparing for mid-sem and end-sem exams.',
  },
  'data-structures': {
    id: 'data-structures',
    year: '2',
    hash: '#data-structures',
    dialogLabel: 'Data Structures question papers and syllabus',
    heroTitle: 'Every Data Structures paper, plus the syllabus.',
    heroLead:
      'CS3CO31 / BC3CO36 for B.Tech CSE (AI), year 2. Four End Sem papers from Dec 2022 to Dec 2025 with marking schemes and the complete five-unit syllabus.',
    fileSizeNote: '4 PDFs (Dec 2022 – Dec 2025), about 3.4 MB, no sign-in needed.',
    ruleAriaLabel:
      'A rule: IF subject = Data Structures AND papers = 4 THEN zip(papers) AND download().',
    ruleLines: [
      { keyword: 'IF', text: '    subject = "Data Structures"', length: 33 },
      { keyword: 'AND', text: '   papers = 4', length: 16 },
      { keyword: 'THEN', text: '  zip(papers)', length: 17 },
      { keyword: 'AND', text: '   download()', length: 16 },
    ],
    marqueeWords: [
      'Arrays & Pointers',
      'Linked Lists',
      'Doubly & Circular',
      'Stacks',
      'Postfix & Prefix',
      'Circular Queue',
      'Binary Search',
      'Quick & Bubble Sort',
      'Hashing',
      'AVL Trees',
      'BFS & DFS',
    ],
    papers: [
      {
        id: 'ds-dec-2025',
        title: 'End Sem, Dec 2025',
        meta: '60 marks, 3 hours · CS3CO31 / BC3CO36 (T). Question paper with marking rubric.',
        tag: 'Latest',
        filename: 'CS3CO31_Data-Structures_Dec-2025_Paper-and-Rubric.pdf',
        pdfUrl: '/papers/ds/ds-dec-2025.pdf',
        thumbUrl: '/papers/ds/ds-dec-2025-thumb.jpg',
        pageUrls: [
          '/papers/ds/ds-dec-2025-p1.jpg',
          '/papers/ds/ds-dec-2025-p2.jpg',
          '/papers/ds/ds-dec-2025-p3.jpg',
          '/papers/ds/ds-dec-2025-p4.jpg',
        ],
      },
      {
        id: 'ds-dec-2024',
        title: 'End Sem, Dec 2024',
        meta: '60 marks, 3 hours · CS3CO31 / BC3CO36. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3CO31_Data-Structures_Dec-2024_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/ds/ds-dec-2024.pdf',
        thumbUrl: '/papers/ds/ds-dec-2024-thumb.jpg',
        pageUrls: [
          '/papers/ds/ds-dec-2024-p1.jpg',
          '/papers/ds/ds-dec-2024-p2.jpg',
          '/papers/ds/ds-dec-2024-p3.jpg',
        ],
      },
      {
        id: 'ds-dec-2023',
        title: 'End Sem, Dec 2023',
        meta: '60 marks, 3 hours · CS3CO31 / IT3CO38 / BC3CO36. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3CO31_Data-Structures_Dec-2023_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/ds/ds-dec-2023.pdf',
        thumbUrl: '/papers/ds/ds-dec-2023-thumb.jpg',
        pageUrls: [
          '/papers/ds/ds-dec-2023-p1.jpg',
          '/papers/ds/ds-dec-2023-p2.jpg',
          '/papers/ds/ds-dec-2023-p3.jpg',
        ],
      },
      {
        id: 'ds-dec-2022',
        title: 'End Sem, Dec 2022',
        meta: '60 marks, 3 hours · CS3CO31 / IT3CO02 / BC3CO36. Question paper and marking scheme.',
        tag: 'Marking scheme included',
        filename: 'CS3CO31_Data-Structures_Dec-2022_Paper-and-Marking-Scheme.pdf',
        pdfUrl: '/papers/ds/ds-dec-2022.pdf',
        thumbUrl: '/papers/ds/ds-dec-2022-thumb.jpg',
        pageUrls: [
          '/papers/ds/ds-dec-2022-p1.jpg',
          '/papers/ds/ds-dec-2022-p2.jpg',
          '/papers/ds/ds-dec-2022-p3.jpg',
          '/papers/ds/ds-dec-2022-p4.jpg',
        ],
      },
    ],
    zipFilename: 'Medicaps_CS3CO31_Data-Structures_Papers.zip',
    zipSuccessMessage: 'Saved the ZIP with 4 papers.',
    zipBannerTitle: 'Take all four papers with you',
    zipBannerDescription:
      'One ZIP with all four End Sem papers and marking schemes, ready for offline revision.',
    paperYearLabels: ['Dec 2022', 'Dec 2023', 'Dec 2024', 'Dec 2025'],
    paperYearShortHeaders: ['’22', '’23', '’24', '’25'],
    topicsIntroSuffix:
      'topics came up across all four papers. Each dot marks a paper that asked about the topic: Dec 2022 through Dec 2025, left to right.',
    repeatTopics: [
      {
        heading: 'Unit 1 · Basics, Arrays & Recursion',
        topics: [
          ['Data structures, ADT & linear / non-linear / persistent', '1111'],
          ['Array address calculation (row-major & column-major)', '1110'],
          ['Array programs (insert, delete, reverse, copy)', '1011'],
          ['Pointers & recursion tracing', '1111'],
        ],
      },
      {
        heading: 'Unit 2 · Linked Lists',
        topics: [
          ['Linked list basics & advantages over arrays', '1111'],
          ['Doubly linked list structure & operations', '1111'],
          ['Circular linked list (applications, insert/delete/traverse)', '1101'],
          ['Singly linked list operations & dynamic creation', '1011'],
        ],
      },
      {
        heading: 'Unit 3 · Stacks & Queues',
        topics: [
          ['Stack operations (push, pop, overflow & underflow)', '1111'],
          ['Infix, postfix & prefix conversion / evaluation', '1111'],
          ['Circular queue vs simple / priority queue', '1111'],
          ['Queue operations (enqueue, dequeue & linked queue)', '1101'],
        ],
      },
      {
        heading: 'Unit 4 · Searching, Sorting & Hashing',
        topics: [
          ['Binary search vs linear search', '1111'],
          ['Bubble sort algorithm & step-by-step trace', '0111'],
          ['Quick, selection, insertion & radix sort', '1111'],
          ['Hashing & collision resolution (chaining / probing)', '1111'],
        ],
      },
      {
        heading: 'Unit 5 · Trees & Graphs',
        topics: [
          ['Binary tree traversals (inorder, preorder, postorder)', '1111'],
          ['AVL tree balancing & BST insertion', '1111'],
          ['Graphs, representations & traversal (BFS / DFS)', '1111'],
          ['Threaded binary tree, heap & tree types', '1110'],
        ],
      },
    ],
    topicsFootnote:
      'Topics are grouped across the five Data Structures units from CS3CO31 / IT3CO02 / IT3CO38 / BC3CO36 End Sem papers (Dec 2022 – Dec 2025).',
    syllabus: {
      courseCodeNote:
        'CS3CO31 / BC3CO36 Data Structures · Five prescribed curriculum units.',
      units: [
        {
          unit: 'Unit I',
          title: 'Introduction to Data Structures & Arrays',
          topics: [
            'Definitions and Types of Data Structures',
            'Concept of Linear and Non-Linear, Static and Dynamic, Primitive and Non-Primitive, Persistent and Non-Persistent Data structure',
            'Overview of array, one dimensional array and multidimensional array',
            'Pointers and Recursive functions',
          ],
        },
        {
          unit: 'Unit II',
          title: 'Linked Lists & Operations',
          topics: [
            'Concept of Linked List organization',
            'Singly List, Doubly List, Circular list and doubly circular Linked List Operations',
            'Linked list implementation of stack and queue',
            'Applications of Linked List data structure',
          ],
        },
        {
          unit: 'Unit III',
          title: 'Stacks and Queues',
          topics: [
            'Stack, Primitive Stack operations, Array Implementation of Stack, Multiple Stack',
            'Application of stack: Prefix and Postfix Expressions, Evaluation of postfix expression, Recursion, Tower of Hanoi Problem',
            'Queue, Overview of Queue, Operations on Queue, Circular Queues, Array implementation of Queues',
            'Dequeue and Priority Queue',
          ],
        },
        {
          unit: 'Unit IV',
          title: 'Searching and Sorting Techniques',
          topics: [
            'Searching and Sorting: Sequential search, Binary Search',
            'Internal and external Sort: Bubble Sort, Selection Sort, Insertion Sort, Shell Sort, Radix Sort, Quick Sort and Merge Sort',
            'Hashing: Hash Function, Collision Resolution Strategies',
            'Storage Management: Garbage Collection and Compaction',
          ],
        },
        {
          unit: 'Unit V',
          title: 'Trees and Graphs',
          topics: [
            'Trees: Basic terminology, Binary Trees, Binary Tree Representation, Complete Binary Tree, Algebraic Expressions, Extended Binary Trees',
            'Array and Linked Representation of Binary trees, Tree Traversal, Threaded Binary trees, AVL tree, Heaps',
            'Graphs: Basic terminology and types of Graph, Representations of Graphs, Graph Traversal',
          ],
        },
      ],
    },
    footerText:
      'CS3CO31 Data Structures · Department of CSE (AI), Medicaps University. Papers belong to Medicaps University and are shared here for students preparing for end-sem exams.',
  },
};
