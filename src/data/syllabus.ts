import { SubjectId, SyllabusChapter } from '../types/study';

export const SUBJECT_META: Record<
  SubjectId,
  {
    id: SubjectId;
    label: string;
    shortLabel: string;
    plannedDurationNote: string;
  }
> = {
  quant: {
    id: 'quant',
    label: 'Quantitative Aptitude',
    shortLabel: 'Quant',
    plannedDurationNote: '18 chapters · 2 consecutive days each · 36 days total',
  },
  reasoning: {
    id: 'reasoning',
    label: 'Reasoning',
    shortLabel: 'Reasoning',
    plannedDurationNote: '28 units · 3 consecutive days each · 84 days total',
  },
  english: {
    id: 'english',
    label: 'English',
    shortLabel: 'English',
    plannedDurationNote: '38 trackable units in sequence',
  },
  banking: {
    id: 'banking',
    label: 'Banking Awareness',
    shortLabel: 'Banking Awareness',
    plannedDurationNote: '7-day weekly topic cycle + daily Current Affairs practice',
  },
};

export const QUANT_DAY_FOCUS: Record<1 | 2, string> = {
  1: 'Day 1: Concepts, basic formulas and solved examples.',
  2: 'Day 2: Practice questions, timed solving and error correction.',
};

export const REASONING_DAY_FOCUS: Record<1 | 2 | 3, string> = {
  1: 'Day 1: Basic concepts and rules.',
  2: 'Day 2: Easy and moderate practice.',
  3: 'Day 3: Advanced questions and timed practice.',
};

const QUANT_TITLES: string[] = [
  'Ratio & Proportion',
  'CI & SI',
  'Profit & Loss',
  'Average',
  'Problems on Ages',
  'Mixture & Allegation',
  'Time and Work',
  'Pipe and Cistern',
  'Speed, Time and Distance',
  'Boat and Stream',
  'Bar Graph',
  'Line Graph',
  'Pie Chart',
  'Table',
  'Caselets',
  'Mensuration – 2D & 3D',
  'Permutation & Combination (P&C)',
  'Probability',
];

const REASONING_TITLES: string[] = [
  'Syllogism – 1',
  'Syllogism – 2',
  'Blood Relations',
  'Order & Ranking',
  'Direction & Distance',
  'Coding-Decoding',
  'Alphabets',
  'Seating Arrangement – 1',
  'Seating Arrangement – 2',
  'Seating Arrangement – 3',
  'Puzzles – 1',
  'Puzzles – 2',
  'Puzzles – 3',
  'Puzzles – 4',
  'Possibility & Definite Conclusions',
  'Either Or & New Keywords',
  'Complete Blood Relations',
  'Complete Order & Ranking',
  'Complete Direction & Distance',
  'Complete Coding-Decoding',
  'Complete Alphabets',
  'Circular Arrangement',
  'Linear Seating Arrangement',
  'Square/Rectangular Arrangement',
  'Floor-Based Puzzles',
  'Flat-Based Puzzles',
  'Box-Based Puzzles',
  'Scheduling-Based Puzzles',
];

const ENGLISH_TITLES: string[] = [
  'Grammar Foundation – 1',
  'Grammar Foundation – 2',
  'Grammar Foundation – 3',
  'Error Spotting & Correction – 1',
  'Error Spotting & Correction – 2',
  'Sentence-Based Questions – 1',
  'Sentence-Based Questions – 2',
  'Sentence-Based Questions – 3',
  'Sentence-Based Questions – 4',
  'Sentence-Based Questions – 5',
  'Vocabulary – 1',
  'Vocabulary – 2',
  'Vocabulary – 3',
  'Cloze Test – 1',
  'Cloze Test – 2',
  'Reading Comprehension – 1',
  'Reading Comprehension – 2',
  'Para Jumbles & Rearrangement',
  'Conjunction & Preposition – 1',
  'Conjunction & Preposition – 2',
  'Articles',
  'Error Spotting: Subject-Verb Agreement',
  'Error Spotting: Tenses, Verbs & Modifiers',
  'Fillers: Double & Multiple Fillers',
  'Sentence Completion',
  'Connectors / Starters',
  'Word Swap',
  'Match the Column',
  'Vocabulary Foundations: Context Clues',
  'Synonyms & Antonyms',
  'Idioms & Phrases',
  'Cloze Test: Basic Strategy',
  'Cloze Test: Grammar-Based Blanks',
  'RC Fundamentals: Structure & Main Idea',
  'RC: Factual & Specific Detail Questions',
  'Sentence Rearrangement: Fundamentals',
  'Para Jumbles & Rearrangement – Practice',
  'Para Jumbles: Basic Sets',
];

export const BANKING_WEEKLY_TOPICS: Array<{
  id: string;
  weekdayIndex: number; // 1 = Mon ... 6 = Sat, 0 = Sun
  weekdayName: string;
  title: string;
}> = [
  {
    id: 'banking-mon',
    weekdayIndex: 1,
    weekdayName: 'Monday',
    title: 'Banking Basics, Types of Banks and Functions',
  },
  {
    id: 'banking-tue',
    weekdayIndex: 2,
    weekdayName: 'Tuesday',
    title: 'RBI, Monetary Policy, Repo Rate, CRR and SLR',
  },
  {
    id: 'banking-wed',
    weekdayIndex: 3,
    weekdayName: 'Wednesday',
    title: 'Bank Accounts, Deposits, Loans and Interest',
  },
  {
    id: 'banking-thu',
    weekdayIndex: 4,
    weekdayName: 'Thursday',
    title: 'KYC, NPA and Important Banking Terms',
  },
  {
    id: 'banking-fri',
    weekdayIndex: 5,
    weekdayName: 'Friday',
    title: 'UPI, NEFT, RTGS, IMPS and Digital Banking',
  },
  {
    id: 'banking-sat',
    weekdayIndex: 6,
    weekdayName: 'Saturday',
    title: 'Financial Inclusion, Government Schemes and Financial Institutions',
  },
  {
    id: 'banking-sun',
    weekdayIndex: 0,
    weekdayName: 'Sunday',
    title: 'Weekly Revision and MCQ Practice',
  },
];

export const CURRENT_AFFAIRS_NOTE =
  'Include daily Current Affairs practice and notes within Banking Awareness study slots (7:30–8:30 PM & 10:30–11:00 PM).';

export const QUANT_CHAPTERS: SyllabusChapter[] = QUANT_TITLES.map((title, idx) => ({
  id: `quant-${String(idx + 1).padStart(2, '0')}`,
  subject: 'quant',
  order: idx + 1,
  title,
  durationDays: 2,
}));

export const REASONING_CHAPTERS: SyllabusChapter[] = REASONING_TITLES.map((title, idx) => ({
  id: `reasoning-${String(idx + 1).padStart(2, '0')}`,
  subject: 'reasoning',
  order: idx + 1,
  title,
  durationDays: 3,
}));

export const ENGLISH_CHAPTERS: SyllabusChapter[] = ENGLISH_TITLES.map((title, idx) => ({
  id: `english-${String(idx + 1).padStart(2, '0')}`,
  subject: 'english',
  order: idx + 1,
  title,
  durationDays: 1,
}));

export const BANKING_CHAPTERS: SyllabusChapter[] = BANKING_WEEKLY_TOPICS.map((item, idx) => ({
  id: item.id,
  subject: 'banking',
  order: idx + 1,
  title: `${item.weekdayName}: ${item.title}`,
  durationDays: 1,
  weekdayIndex: item.weekdayIndex,
}));

export const ALL_SYLLABUS_CHAPTERS: SyllabusChapter[] = [
  ...QUANT_CHAPTERS,
  ...REASONING_CHAPTERS,
  ...ENGLISH_CHAPTERS,
  ...BANKING_CHAPTERS,
];

export const CHAPTERS_BY_SUBJECT: Record<SubjectId, SyllabusChapter[]> = {
  quant: QUANT_CHAPTERS,
  reasoning: REASONING_CHAPTERS,
  english: ENGLISH_CHAPTERS,
  banking: BANKING_CHAPTERS,
};
