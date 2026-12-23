import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import {
  LessonStage,
  LessonTopBar,
  QuestionHeader,
  OpenIntroCanvas,
  BottomActionDock,
  ChapterCompleteScreen,
} from '../ui/LessonKit';
import { useAppContext } from '../../context/AppContext';

type ScanFilter =
  | 'all'
  | 'boys'
  | 'girls'
  | 'cap'
  | 'glasses'
  | 'book'
  | 'backpack'
  | 'capAndGlasses'
  | 'allThree';

interface ChildSpec {
  id: string;
  gender: 'boy' | 'girl';
  bookColor: string;
  hair: string;
  cap: boolean;
  glasses: boolean;
  book: boolean;
  backpack: boolean;
  row: 0 | 1 | 2;
  col: number;
}

const CHILDREN_17: ChildSpec[] = [
  { id: 'G1', gender: 'girl', bookColor: '#86efac', hair: '#1e293b', cap: true, glasses: false, book: true, backpack: true, row: 0, col: 0 },
  { id: 'B1', gender: 'boy', bookColor: '#fef08a', hair: '#451a03', cap: true, glasses: true, book: true, backpack: false, row: 0, col: 1 },
  { id: 'G2', gender: 'girl', bookColor: '#c4b5fd', hair: '#334155', cap: true, glasses: true, book: true, backpack: false, row: 0, col: 2 },
  { id: 'B2', gender: 'boy', bookColor: '#93c5fd', hair: '#1e293b', cap: true, glasses: true, book: true, backpack: false, row: 0, col: 3 },
  { id: 'B4', gender: 'boy', bookColor: '#fef08a', hair: '#451a03', cap: true, glasses: false, book: false, backpack: true, row: 0, col: 4 },

  { id: 'G3', gender: 'girl', bookColor: '#fbcfe8', hair: '#1e293b', cap: true, glasses: true, book: true, backpack: false, row: 1, col: 0 },
  { id: 'B3', gender: 'boy', bookColor: '#fde68a', hair: '#334155', cap: true, glasses: true, book: false, backpack: false, row: 1, col: 1 },
  { id: 'G4', gender: 'girl', bookColor: '#a7f3d0', hair: '#451a03', cap: true, glasses: true, book: true, backpack: false, row: 1, col: 2 },
  { id: 'B5', gender: 'boy', bookColor: '#93c5fd', hair: '#1e293b', cap: false, glasses: true, book: true, backpack: false, row: 1, col: 3 },
  { id: 'G5', gender: 'girl', bookColor: '#ddd6fe', hair: '#78350f', cap: true, glasses: false, book: true, backpack: false, row: 1, col: 4 },
  { id: 'B6', gender: 'boy', bookColor: '#fef08a', hair: '#451a03', cap: false, glasses: false, book: true, backpack: false, row: 1, col: 5 },

  { id: 'G6', gender: 'girl', bookColor: '#c4b5fd', hair: '#1e293b', cap: true, glasses: false, book: true, backpack: false, row: 2, col: 0 },
  { id: 'B7', gender: 'boy', bookColor: '#a7f3d0', hair: '#334155', cap: false, glasses: false, book: true, backpack: false, row: 2, col: 1 },
  { id: 'G7', gender: 'girl', bookColor: '#fbcfe8', hair: '#451a03', cap: false, glasses: false, book: true, backpack: false, row: 2, col: 2 },
  { id: 'B8', gender: 'boy', bookColor: '#fde68a', hair: '#1e293b', cap: false, glasses: false, book: true, backpack: false, row: 2, col: 3 },
  { id: 'G8', gender: 'girl', bookColor: '#fef08a', hair: '#78350f', cap: false, glasses: false, book: false, backpack: true, row: 2, col: 4 },
  { id: 'B9', gender: 'boy', bookColor: '#86efac', hair: '#451a03', cap: false, glasses: false, book: true, backpack: true, row: 2, col: 5 },
];

const matchesFilter = (c: ChildSpec, f: ScanFilter): boolean => {
  switch (f) {
    case 'all':
      return true;
    case 'boys':
      return c.gender === 'boy';
    case 'girls':
      return c.gender === 'girl';
    case 'cap':
      return c.cap;
    case 'glasses':
      return c.glasses;
    case 'book':
      return c.book;
    case 'backpack':
      return c.backpack;
    case 'capAndGlasses':
      return c.cap && c.glasses;
    case 'allThree':
      return c.cap && c.book && c.backpack;
  }
};

const SCAN_FILTERS: { id: ScanFilter; label: string }[] = [
  { id: 'all', label: 'All Children' },
  { id: 'boys', label: 'Boys' },
  { id: 'girls', label: 'Girls' },
  { id: 'cap', label: 'Caps' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'book', label: 'Books' },
  { id: 'backpack', label: 'Backpacks' },
  { id: 'capAndGlasses', label: 'Cap + Glasses' },
  { id: 'allThree', label: 'All 3 Items' },
];

interface ChallengeQuestion {
  id: number;
  isBonus?: boolean;
  statement: string;
  options: string[];
  correct: string;
  autoFilter: ScanFilter;
  hint: string;
  ok: string;
}

const TF_QUESTIONS: ChallengeQuestion[] = [
  {
    id: 1,
    statement: '1. All girls are wearing glasses.',
    options: ['True', 'False'],
    correct: 'False',
    autoFilter: 'girls',
    hint: 'Filter "Girls" and tap the girls who wear glasses — only 3 out of 8 girls wear glasses!',
    ok: 'False! Only 3 out of 8 girls are wearing glasses — not all of them.',
  },
  {
    id: 2,
    statement: '2. 10 children are wearing caps on their heads.',
    options: ['True', 'False'],
    correct: 'True',
    autoFilter: 'cap',
    hint: 'Filter "Caps" and tap each child with a red cap from 1 to 10 to count!',
    ok: 'True! Count them: 6 girls + 4 boys = 10 children wearing caps!',
  },
  {
    id: 3,
    statement: '3. More boys are holding books than girls.',
    options: ['True', 'False'],
    correct: 'False',
    autoFilter: 'book',
    hint: 'Filter "Books" and count boys vs girls: 7 boys hold books, and 7 girls hold books!',
    ok: 'False! Both boys (7) and girls (7) hold the exact same number of books!',
  },
  {
    id: 4,
    statement: '4. More than half of the children are wearing glasses.',
    options: ['True', 'False'],
    correct: 'False',
    autoFilter: 'glasses',
    hint: 'Half of 17 children is 8½. Tap everyone wearing glasses — only 7 wear glasses!',
    ok: 'False! Only 7 out of 17 children wear glasses, which is less than half.',
  },
  {
    id: 5,
    statement: '5. The number of children holding books is greater than the number of children wearing caps.',
    options: ['True', 'False'],
    correct: 'True',
    autoFilter: 'book',
    hint: 'Count "Books" (14 children) and compare against "Caps" (10 children).',
    ok: 'True! 14 children hold books while 10 wear caps — 14 is greater than 10!',
  },
  {
    id: 6,
    statement: '6. The number of boys wearing glasses is greater than the number of girls wearing glasses.',
    options: ['True', 'False'],
    correct: 'True',
    autoFilter: 'glasses',
    hint: 'Tap "Glasses" and count boys vs girls separately: 4 boys vs 3 girls!',
    ok: 'True! 4 boys wear glasses compared to 3 girls (4 > 3)!',
  },
  {
    id: 7,
    statement: '7. Some children are wearing both glasses and caps.',
    options: ['True', 'False'],
    correct: 'True',
    autoFilter: 'capAndGlasses',
    hint: 'Use "Cap + Glasses" to spot the children who have BOTH items on!',
    ok: 'True! 6 children (3 boys and 3 girls) wear both glasses and caps!',
  },
  {
    id: 8,
    statement: '8. There is no child who has all three items — a cap, a book and a backpack.',
    options: ['True', 'False'],
    correct: 'False',
    autoFilter: 'allThree',
    hint: 'Look closely at the girl at the back-left corner — or click "All 3 Items"!',
    ok: 'False! Look at the back-left girl — she has a cap, a book, AND a backpack!',
  },
  {
    id: 9,
    isBonus: true,
    statement: 'Bonus 1: How many children in total are carrying backpacks?',
    options: ['2', '4', '6', '8'],
    correct: '4',
    autoFilter: 'backpack',
    hint: 'Tap "Backpacks" on the left and count every child wearing a grey school backpack!',
    ok: 'Correct! 4 children (2 in the back row and 2 in the front row) are carrying backpacks!',
  },
  {
    id: 10,
    isBonus: true,
    statement: 'Bonus 2: Are there more boys or more girls in the whole group of 17 children?',
    options: ['More boys', 'More girls', 'Equal boys and girls'],
    correct: 'More boys',
    autoFilter: 'boys',
    hint: 'Filter "Boys" and count them (9), then filter "Girls" and count them (8)!',
    ok: 'Spot on! There are 9 boys and 8 girls — so there are more boys (9 > 8)!',
  },
  {
    id: 11,
    isBonus: true,
    statement: 'Bonus 3: How many children are NOT wearing a red cap?',
    options: ['7', '10', '14', '17'],
    correct: '7',
    autoFilter: 'cap',
    hint: 'There are 17 children in all, and 10 wear red caps. Subtract 17 − 10!',
    ok: 'Awesome! 17 total children − 10 wearing red caps = 7 children without a cap!',
  },
];

const ClassroomGroupSvg: React.FC<{
  filter: ScanFilter;
  countedIds: string[];
  onToggleChild?: (id: string) => void;
}> = ({ filter, countedIds, onToggleChild }) => {
  const rowCounts = [5, 6, 6];
  const W = 640;
  const H = 372;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[650px] h-auto select-none">
      {CHILDREN_17.map((c) => {
        const colsInRow = rowCounts[c.row];
        const spacingX = (W - 70) / colsInRow;
        const cx = 35 + spacingX * c.col + spacingX / 2 + (c.row === 0 ? 10 : 0);
        const cy = 72 + c.row * 108;
        const lit = matchesFilter(c, filter);
        const countOrder = countedIds.indexOf(c.id);
        const isCounted = countOrder !== -1;

        return (
          <g
            key={c.id}
            onClick={() => onToggleChild?.(c.id)}
            opacity={lit ? 1 : 0.16}
            className={onToggleChild ? 'cursor-pointer' : undefined}
            style={{ transition: 'opacity 180ms ease' }}
          >
            <rect x={cx - 34} y={cy - 34} width={68} height={86} fill="transparent" />

            {c.backpack && (
              <g>
                <rect
                  x={cx - 29}
                  y={cy + 8}
                  width={58}
                  height={37}
                  rx={10}
                  fill="#94a3b8"
                  stroke="#334155"
                  strokeWidth={1.8}
                />
                <rect x={cx - 25} y={cy + 13} width={8} height={24} rx={3} fill="#64748b" />
              </g>
            )}

            <path
              d={`M ${cx - 20} ${cy + 44} Q ${cx - 20} ${cy + 12} ${cx} ${cy + 12} Q ${cx + 20} ${cy + 12} ${cx + 20} ${cy + 44} Z`}
              fill="#fef9c3"
              stroke="#0f172a"
              strokeWidth={1.7}
            />

            {c.gender === 'girl' ? (
              <path
                d={`M ${cx - 15} ${cy + 22} L ${cx + 15} ${cy + 22} L ${cx + 19} ${cy + 44} L ${cx - 19} ${cy + 44} Z`}
                fill="#2563eb"
                stroke="#0f172a"
                strokeWidth={1.4}
              />
            ) : (
              <path
                d={`M ${cx - 17} ${cy + 33} L ${cx + 17} ${cy + 33} L ${cx + 19} ${cy + 44} L ${cx - 19} ${cy + 44} Z`}
                fill="#1d4ed8"
                stroke="#0f172a"
                strokeWidth={1.4}
              />
            )}

            {c.gender === 'girl' && (
              <>
                <circle cx={cx - 17} cy={cy + 3} r={7.5} fill={c.hair} />
                <circle cx={cx + 17} cy={cy + 3} r={7.5} fill={c.hair} />
              </>
            )}

            <circle cx={cx} cy={cy - 4} r={17} fill="#fed7aa" stroke="#0f172a" strokeWidth={1.8} />

            <path
              d={`M ${cx - 17} ${cy - 6} Q ${cx} ${cy - 26} ${cx + 17} ${cy - 6} Q ${cx + 6} ${cy - 14} ${cx} ${cy - 12} Q ${cx - 8} ${cy - 14} ${cx - 17} ${cy - 6} Z`}
              fill={c.hair}
            />

            {c.cap && (
              <g>
                <path
                  d={`M ${cx - 18} ${cy - 11} Q ${cx} ${cy - 30} ${cx + 18} ${cy - 11} Z`}
                  fill="#ef4444"
                  stroke="#7f1d1d"
                  strokeWidth={1.6}
                />
                <path
                  d={`M ${cx - 18} ${cy - 11} Q ${cx + 6} ${cy - 8} ${cx + 26} ${cy - 10} Q ${cx + 16} ${cy - 15} ${cx - 18} ${cy - 11} Z`}
                  fill="#b91c1c"
                />
              </g>
            )}

            <circle cx={cx - 5.5} cy={cy - 4} r={1.8} fill="#0f172a" />
            <circle cx={cx + 5.5} cy={cy - 4} r={1.8} fill="#0f172a" />

            {c.glasses && (
              <g stroke="#0f172a" strokeWidth={1.9} fill="rgba(219,234,254,0.5)">
                <rect x={cx - 12} y={cy - 9} width={10} height={8} rx={2.5} />
                <rect x={cx + 2} y={cy - 9} width={10} height={8} rx={2.5} />
                <line x1={cx - 2} y1={cy - 5} x2={cx + 2} y2={cy - 5} />
              </g>
            )}

            <path
              d={`M ${cx - 4.5} ${cy + 3.5} Q ${cx} ${cy + 7} ${cx + 4.5} ${cy + 3.5}`}
              fill="none"
              stroke="#0f172a"
              strokeWidth={1.5}
              strokeLinecap="round"
            />

            {c.book && (
              <g transform={`translate(${cx + 11}, ${cy + 20}) rotate(-10)`}>
                <rect
                  x={0}
                  y={0}
                  width={19}
                  height={22}
                  rx={2.5}
                  fill={c.bookColor}
                  stroke="#1e293b"
                  strokeWidth={1.6}
                />
                <line x1={4} y1={4} x2={4} y2={18} stroke="#475569" strokeWidth={1.3} />
                <line x1={7} y1={8} x2={15} y2={8} stroke="#475569" strokeWidth={1.2} />
                <line x1={7} y1={13} x2={15} y2={13} stroke="#475569" strokeWidth={1.2} />
              </g>
            )}

            {isCounted && (
              <g>
                <circle
                  cx={cx + 22}
                  cy={cy - 24}
                  r={12}
                  fill="#059669"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <text
                  x={cx + 22}
                  y={cy - 20}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {countOrder + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Class 5 · Chapter 15 · Page 8: True or False? 17 Children Challenge (Book p. 187).
 * 13 continuous slides:
 * - Slides 1–2: Hook, Tap-to-Count 17-Child Explorer
 * - Slides 3–10: 8 Exact NCERT True/False Statements
 * - Slides 11–13: 3 Bonus Questions
 */
export const Ch15Page8: React.FC = () => {
  const { prevTopic, markCompleted, revealAnswers } = useAppContext();
  const ACTIVITY_SLIDES = 2;
  const TOTAL_SLIDES = ACTIVITY_SLIDES + TF_QUESTIONS.length; // 13
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [chapterDone, setChapterDone] = useState(false);

  const [scanFilter, setScanFilter] = useState<ScanFilter>('all');
  const [countedIds, setCountedIds] = useState<string[]>([]);

  // Slides 3..13: Individual True/False + 3 Bonus Questions
  const [qChoice, setQChoice] = useState<string | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [qSolved, setQSolved] = useState<number[]>([]);

  const isQuizSlide = slide > ACTIVITY_SLIDES;
  const qIdx = slide - ACTIVITY_SLIDES - 1;
  const curQ = isQuizSlide ? TF_QUESTIONS[qIdx] : TF_QUESTIONS[0];

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setScanFilter('all');
    setCountedIds([]);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    if (n > ACTIVITY_SLIDES) {
      const i = n - ACTIVITY_SLIDES - 1;
      const done = qSolved.includes(i);
      setQChoice(done ? TF_QUESTIONS[i].correct : null);
      setQStatus(done ? 'correct' : 'idle');
      setQFeedback(done ? TF_QUESTIONS[i].ok : null);
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    setScanFilter('all');
    setCountedIds([]);
    if (isQuizSlide) {
      setQChoice(null);
      setQStatus('idle');
      setQFeedback(null);
      setQSolved((prev) => prev.filter((x) => x !== qIdx));
      setChapterDone(false);
    }
  };

  const handleSelectFilter = (f: ScanFilter) => {
    setScanFilter(f);
    setCountedIds([]);
  };

  const handleToggleChildCount = (id: string) => {
    setCountedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handlePickQ = (ans: string) => {
    if (qStatus === 'correct') return;
    setQChoice(ans);
    if (qStatus === 'error') {
      setQStatus('idle');
      setQFeedback(null);
    }
  };

  const handleCheckQ = () => {
    if (!qChoice) return;
    setScanFilter(curQ.autoFilter);
    setCountedIds(
      CHILDREN_17.filter((c) => matchesFilter(c, curQ.autoFilter)).map((c) => c.id)
    );
    if (qChoice === curQ.correct) {
      setQStatus('correct');
      setQSolved((prev) => (prev.includes(qIdx) ? prev : [...prev, qIdx]));
      setQFeedback(curQ.ok);
    } else {
      setQStatus('error');
      setQFeedback(curQ.hint);
    }
  };

  const handlePreviousAction = () => {
    if (slide > 1) goSlide(slide - 1);
    else prevTopic();
  };

  const handlePrimaryAction = () => {
    if (isQuizSlide) {
      if (qStatus !== 'correct') {
        handleCheckQ();
        return;
      }
      if (slide < TOTAL_SLIDES) {
        goSlide(slide + 1);
        return;
      }
      markCompleted('page-8');
      setChapterDone(true);
      return;
    }
    if (slide < TOTAL_SLIDES) goSlide(slide + 1);
  };

  if (chapterDone) {
    return <ChapterCompleteScreen pageNum={8} theme="indigo" />;
  }

  const isCheckMode = isQuizSlide && qStatus !== 'correct';
  const actionDisabled = isQuizSlide && qStatus !== 'correct' && qChoice === null;

  const actionLabel =
    slide === 1
      ? 'Explore the 17 Children'
      : slide === 2
      ? 'Start 8 True/False Challenges'
      : isCheckMode
      ? 'Check'
      : slide < TOTAL_SLIDES - 3
      ? `Next: Statement ${qIdx + 2}`
      : slide === TOTAL_SLIDES - 3
      ? 'Start Bonus Questions'
      : slide < TOTAL_SLIDES
      ? `Next: Bonus ${slide - (TOTAL_SLIDES - 3) + 1}`
      : 'Complete Chapter!';

  return (
    <LessonStage pageNum={8}>
      <LessonTopBar
        sectionLabel="15.8"
        partLabel="True or False?"
        subtitle="Observe 17 children carefully"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          slide === 2
            ? 'Pick any scanner lens above, then tap children one by one on the picture to count 1, 2, 3... yourself!'
            : curQ.hint
        }
        answer={
          slide === 2
            ? '9 Boys, 8 Girls · Caps: 10 · Glasses: 7 · Books: 14 · Both Cap & Glasses: 6 · Back-left girl has Cap + Book + Backpack!'
            : curQ.ok
        }
        showClue={showClue}
        showAnswer={showAnswer || (slide > 1 && revealAnswers)}
        onToggleClue={() => setShowClue((v) => !v)}
        onToggleAnswer={() => setShowAnswer((v) => !v)}
        onReset={handleReset}
      />

      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {slide === 1 && (
            <motion.div
              key="tf-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex items-center justify-center"
            >
              <OpenIntroCanvas
                mascotMood="happy"
                mascotWidth={190}
                mascotHeight={210}
                visual={
                  <div className="w-[380px]">
                    <ClassroomGroupSvg filter="all" countedIds={[]} />
                  </div>
                }
                headline="True or False?"
                body="Observe this lively group of 17 children carefully! Some wear red caps, some wear glasses, some hold books, and some carry backpacks. Tap children to count and solve 8 tricky statements plus 3 bonus challenges!"
              />
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="tf-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-2.5 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Pick a group lens below, then tap each child in the picture to count 1, 2, 3…!
                </QuestionHeader>
                <span className="text-2xl font-bold text-emerald-700 tabular-nums shrink-0">
                  Tapped: {countedIds.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {SCAN_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleSelectFilter(f.id)}
                    className={`min-h-[42px] px-4 rounded-full text-base font-bold transition-colors cursor-pointer ${
                      scanFilter === f.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex-1 min-h-0 flex items-center justify-center">
                <ClassroomGroupSvg
                  filter={scanFilter}
                  countedIds={countedIds}
                  onToggleChild={handleToggleChildCount}
                />
              </div>
            </motion.div>
          )}

          {/* SLIDES 3..13: Individual True/False Statements + 3 Bonus Questions */}
          {isQuizSlide && (
            <motion.div
              key={`tf-q-${curQ.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-2 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  {curQ.isBonus
                    ? `Bonus Challenge (${qIdx - 7} of 3) — tap children to count as you check!`
                    : `True or False? (${qIdx + 1} of 8) — tap children to count as you check!`}
                </QuestionHeader>
                <div className="flex items-center gap-3 shrink-0">
                  {curQ.isBonus && (
                    <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold">
                      Bonus Challenge
                    </span>
                  )}
                  <span className="text-xl font-bold text-emerald-700 tabular-nums">
                    Your count: {countedIds.length}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-6">
                <div className="col-span-7 flex flex-col items-center gap-2">
                  <ClassroomGroupSvg
                    filter={scanFilter}
                    countedIds={countedIds}
                    onToggleChild={handleToggleChildCount}
                  />
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {SCAN_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleSelectFilter(f.id)}
                        className={`min-h-[36px] px-3.5 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                          scanFilter === f.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-white/90 text-slate-700 hover:bg-white shadow-sm'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {curQ.statement}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3">
                    {curQ.options.map((opt) => {
                      const picked = qChoice === opt;
                      const styleCls = picked
                        ? qStatus === 'correct'
                          ? 'bg-emerald-600 text-white'
                          : qStatus === 'error'
                          ? 'bg-rose-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-900 hover:bg-white shadow-sm';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handlePickQ(opt)}
                          className={`min-h-[54px] px-8 rounded-full text-2xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomActionDock
        showMascot={slide > 1}
        mascotMood={qStatus === 'error' ? 'curious' : qStatus === 'correct' ? 'dance' : 'thinking'}
        tone={qStatus === 'error' ? 'error' : qStatus === 'correct' ? 'success' : 'neutral'}
        feedback={
          slide === 1
            ? 'Ready for the final 17-child observation challenge of Chapter 15!'
            : slide === 2
            ? `Tap children in the picture to count (${countedIds.length} tapped so far) — or switch lens above!`
            : qFeedback ??
              'Use the filters or tap children directly to count, pick your answer, and click Check!'
        }
        onPrevious={handlePreviousAction}
        actionLabel={actionLabel}
        actionDisabled={actionDisabled}
        actionIcon={
          isCheckMode ? (
            <Check size={18} />
          ) : slide === TOTAL_SLIDES ? (
            <Sparkles size={18} />
          ) : undefined
        }
        onAction={handlePrimaryAction}
      />
    </LessonStage>
  );
};
