import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import {
  LessonStage,
  LessonTopBar,
  QuestionHeader,
  OpenIntroCanvas,
  BottomActionDock,
} from '../ui/LessonKit';
import { useAppContext } from '../../context/AppContext';
import josephUncleImg from '../../assets/images/ch15_joseph_uncle.png';
import { ShopBundle3D } from './ThreeCharts3D';

interface ShopRow {
  id: 'toys' | 'boards' | 'sports';
  label: string;
  unitWord: string;
  iconsScale5: number;
  totalItems: number;
  color: string;
  tint: string;
}

const SHOP_ROWS: ShopRow[] = [
  {
    id: 'toys',
    label: 'Toys',
    unitWord: 'toys',
    iconsScale5: 8,
    totalItems: 40,
    color: '#2563eb',
    tint: 'rgba(37, 99, 235, 0.12)',
  },
  {
    id: 'boards',
    label: 'Board games',
    unitWord: 'board games',
    iconsScale5: 10,
    totalItems: 50,
    color: '#059669',
    tint: 'rgba(5, 150, 105, 0.12)',
  },
  {
    id: 'sports',
    label: 'Sports items',
    unitWord: 'sports items',
    iconsScale5: 12,
    totalItems: 60,
    color: '#e11d48',
    tint: 'rgba(225, 29, 72, 0.12)',
  },
];

interface ShopQuestion {
  id: number;
  isBonus?: boolean;
  prompt: string;
  options: string[];
  correct: string;
  focusRow: ShopRow['id'] | null;
  hint: string;
  ok: string;
}

const SHOP_QUESTIONS: ShopQuestion[] = [
  {
    id: 1,
    prompt: '(1) How many toys does Joseph Uncle have?',
    options: ['8', '35', '40', '45'],
    correct: '40',
    focusRow: 'toys',
    hint: 'Count the toy train icons (8) and multiply by 5 because 1 train = 5 toys!',
    ok: 'Yes! 8 train icons × 5 = 40 toys!',
  },
  {
    id: 2,
    prompt: '(2) How many board games does Joseph Uncle have?',
    options: ['10', '45', '50', '55'],
    correct: '50',
    focusRow: 'boards',
    hint: 'Count the board game icons (10) and skip-count by 5s: 10 × 5 = ?',
    ok: 'Correct! 10 board icons × 5 = 50 board games!',
  },
  {
    id: 3,
    prompt: '(3) How many total play items does Joseph Uncle have?',
    options: ['30', '140', '150', '160'],
    correct: '150',
    focusRow: null,
    hint: 'Add all three rows: Toys (40) + Board games (50) + Sports items (60 = 12 × 5)!',
    ok: 'Awesome! 40 + 50 + 60 = 150 total play items!',
  },
  {
    id: 4,
    isBonus: true,
    prompt: 'Bonus 1: How many sports items does Joseph Uncle have?',
    options: ['12', '50', '60', '65'],
    correct: '60',
    focusRow: 'sports',
    hint: 'Count the badminton racket icons in the Sports items row (12) and multiply by 5!',
    ok: 'Spot on! 12 racket icons × 5 = 60 sports items!',
  },
  {
    id: 5,
    isBonus: true,
    prompt: 'Bonus 2: How many MORE sports items does Joseph Uncle have than toys?',
    options: ['4', '15', '20', '40'],
    correct: '20',
    focusRow: null,
    hint: 'Sports items = 60 and Toys = 40 (or 4 extra icons × 5). Subtract 60 − 40!',
    ok: 'Right! 60 sports items − 40 toys = 20 more sports items!',
  },
  {
    id: 6,
    isBonus: true,
    prompt: 'Bonus 3: If Joseph Uncle sells 15 board games, how many board game icons (1 = 5) would be left?',
    options: ['3', '5', '7', '10'],
    correct: '7',
    focusRow: 'boards',
    hint: '15 items sold ÷ 5 per icon = 3 icons sold. Subtract 3 from 10 board icons!',
    ok: 'Brilliant! 10 − 3 = 7 board game icons (35 board games) left!',
  },
];

export const ShopPictIcon: React.FC<{ kind: ShopRow['id']; size?: number }> = ({
  kind,
  size = 44,
}) => {
  if (kind === 'toys') {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 56 40" aria-hidden="true">
        <rect x="4" y="14" width="22" height="14" rx="2.5" fill="#fbbf24" stroke="#1e293b" strokeWidth="2" />
        <rect x="26" y="7" width="18" height="21" rx="2.5" fill="#f87171" stroke="#1e293b" strokeWidth="2" />
        <rect x="30" y="11" width="9" height="7" rx="1" fill="#dbeafe" stroke="#1e293b" strokeWidth="1.5" />
        <rect x="9" y="7" width="7" height="7" rx="1" fill="#60a5fa" stroke="#1e293b" strokeWidth="1.8" />
        <circle cx="13" cy="31" r="5" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
        <circle cx="35" cy="31" r="5" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      </svg>
    );
  }
  if (kind === 'boards') {
    return (
      <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 42 42" aria-hidden="true">
        <rect x="4" y="4" width="34" height="34" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <rect x="7" y="7" width="11" height="11" fill="#fde047" stroke="#1e293b" strokeWidth="1.2" />
        <rect x="24" y="7" width="11" height="11" fill="#4ade80" stroke="#1e293b" strokeWidth="1.2" />
        <rect x="7" y="24" width="11" height="11" fill="#60a5fa" stroke="#1e293b" strokeWidth="1.2" />
        <rect x="24" y="24" width="11" height="11" fill="#f87171" stroke="#1e293b" strokeWidth="1.2" />
        <line x1="21" y1="5" x2="21" y2="37" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="5" y1="21" x2="37" y2="21" stroke="#94a3b8" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg width={size * 0.92} height={size * 0.82} viewBox="0 0 48 42" aria-hidden="true">
      <line x1="8" y1="36" x2="24" y2="20" stroke="#475569" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="32" cy="13" rx="10" ry="7.5" transform="rotate(-42 32 13)" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />
      <line x1="25" y1="13" x2="39" y2="13" stroke="#64748b" strokeWidth="1" />
      <line x1="32" y1="6" x2="32" y2="20" stroke="#64748b" strokeWidth="1" />
      <polygon points="36,33 41,24 45,28" fill="#ffffff" stroke="#1e293b" strokeWidth="1.4" />
    </svg>
  );
};

/**
 * Class 5 · Chapter 15 · Page 2: Stock-Taking in a Shop (Book pp. 180 bottom–181).
 * 10 continuous slides: Slides 1–4 activities + Slides 5–7 NCERT Q1–Q3 + Slides 8–10 Bonus Q1–Q3.
 */
export const Ch15Page2: React.FC = () => {
  const { nextTopic, prevTopic, revealAnswers } = useAppContext();
  const ACTIVITY_SLIDES = 4;
  const TOTAL_SLIDES = ACTIVITY_SLIDES + SHOP_QUESTIONS.length; // 10
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2: Suggest a way + 3D Bundle Discovery
  const [suggestChoice, setSuggestChoice] = useState<'one' | 'group' | null>(null);
  const [isBundled3D, setIsBundled3D] = useState(false);
  const [bundleKind, setBundleKind] = useState<ShopRow['id']>('toys');

  // Slide 3: Interactive Skip-Counter by 5s
  const [countedIdx, setCountedIdx] = useState(0);
  const [countStep, setCountStep] = useState(1);

  // Slide 4: Alternate Scale Explorer
  const [altScale, setAltScale] = useState<5 | 10 | 2>(5);

  // Slides 5..10: Individual Question state
  const [qChoice, setQChoice] = useState<string | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [qSolved, setQSolved] = useState<number[]>([]);

  const isQuizSlide = slide > ACTIVITY_SLIDES;
  const qIdx = slide - ACTIVITY_SLIDES - 1;
  const curRow = SHOP_ROWS[countedIdx];
  const curQ = isQuizSlide ? SHOP_QUESTIONS[qIdx] : SHOP_QUESTIONS[0];

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    if (n > ACTIVITY_SLIDES) {
      const i = n - ACTIVITY_SLIDES - 1;
      const done = qSolved.includes(i);
      setQChoice(done ? SHOP_QUESTIONS[i].correct : null);
      setQStatus(done ? 'correct' : 'idle');
      setQFeedback(done ? SHOP_QUESTIONS[i].ok : null);
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (slide === 2) {
      setSuggestChoice(null);
      setIsBundled3D(false);
      setBundleKind('toys');
    } else if (slide === 3) {
      setCountedIdx(0);
      setCountStep(1);
    } else if (slide === 4) {
      setAltScale(5);
    } else if (isQuizSlide) {
      setQChoice(null);
      setQStatus('idle');
      setQFeedback(null);
      setQSolved((prev) => prev.filter((x) => x !== qIdx));
    }
  };

  const handlePickQuiz = (val: string) => {
    if (qStatus === 'correct') return;
    setQChoice(val);
    if (qStatus === 'error') {
      setQStatus('idle');
      setQFeedback(null);
    }
  };

  const handleCheckQuiz = () => {
    if (!qChoice) return;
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
    if (slide === 3 && countedIdx > 0) {
      setCountedIdx((i) => i - 1);
      setCountStep(SHOP_ROWS[countedIdx - 1].iconsScale5);
      return;
    }
    if (slide > 1) {
      goSlide(slide - 1);
    } else {
      prevTopic();
    }
  };

  const handlePrimaryAction = () => {
    if (slide === 2 && !isBundled3D) {
      setIsBundled3D(true);
      return;
    }
    if (slide === 3) {
      if (countStep < curRow.iconsScale5) {
        setCountStep(curRow.iconsScale5);
        return;
      }
      if (countedIdx < SHOP_ROWS.length - 1) {
        const nxt = countedIdx + 1;
        setCountedIdx(nxt);
        setCountStep(1);
        return;
      }
    }
    if (isQuizSlide && qStatus !== 'correct') {
      handleCheckQuiz();
      return;
    }
    if (slide < TOTAL_SLIDES) {
      goSlide(slide + 1);
    } else {
      nextTopic();
    }
  };

  const isCheckMode = isQuizSlide && qStatus !== 'correct';
  const actionDisabled = isQuizSlide && qStatus !== 'correct' && qChoice === null;

  const actionLabel =
    slide === 1
      ? 'Help Joseph Uncle'
      : slide === 2 && !isBundled3D
      ? 'Bundle 5 into 1 Icon'
      : slide === 3 && countStep < curRow.iconsScale5
      ? `Skip-Count All ${curRow.label} (×5)`
      : slide === 3 && countedIdx < SHOP_ROWS.length - 1
      ? `Next Row: ${SHOP_ROWS[countedIdx + 1].label}`
      : isCheckMode
      ? 'Check'
      : slide < TOTAL_SLIDES
      ? isQuizSlide && slide < TOTAL_SLIDES - 3
        ? `Next: Question (${qIdx + 2})`
        : isQuizSlide && slide >= TOTAL_SLIDES - 3
        ? `Next: Bonus ${slide - (TOTAL_SLIDES - 3) + 1}`
        : 'Next'
      : 'Next Page: Two-Wheelers';

  return (
    <LessonStage pageNum={2}>
      <LessonTopBar
        sectionLabel="15.2"
        partLabel="Stock-Taking in a Shop"
        subtitle="Using a Scale (1 icon = 5 items)"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          slide === 2
            ? 'Drawing 150 pictures takes forever! Group 5 real items together into 1 icon — that number (5) is called a Scale.'
            : slide === 3
            ? 'Tap icons or press the blue button to count by 5s: 5, 10, 15, 20...'
            : slide === 4
            ? 'A bigger scale (like 1 icon = 10 items) uses even fewer icons to show the exact same 40, 50, and 60 items!'
            : curQ.hint
        }
        answer={
          slide === 2 || slide === 3
            ? '1 icon = 5 items · Toys: 8 × 5 = 40 · Board games: 10 × 5 = 50 · Sports items: 12 × 5 = 60.'
            : slide === 4
            ? 'With Scale = 10: Toys = 4 icons, Board games = 5 icons, Sports items = 6 icons!'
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
              key="shop-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex items-center justify-center"
            >
              <OpenIntroCanvas
                mascotMood="curious"
                mascotWidth={190}
                mascotHeight={210}
                visual={
                  <img
                    src={josephUncleImg}
                    alt="Joseph Uncle counting toys, board games, and badminton rackets in his shop"
                    className="w-[340px] h-auto object-contain select-none"
                  />
                }
                headline="Stock-Taking in a Shop"
                body="Joseph Uncle wants to count all the toys, board games, and sports items before summer break. There are too many to draw one picture for every single item! Let’s see Dipesh’s clever scale trick."
              />
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="shop-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <QuestionHeader>
                Joseph Uncle asks: “How can I show 150 items with pictures?” Suggest a smart way to him!
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8 px-4">
                <div className="col-span-6 flex flex-col items-center justify-center">
                  <ShopBundle3D bundled={isBundled3D} itemKind={bundleKind} width={490} height={310} />
                  <div className="flex items-center gap-3 pt-2">
                    {SHOP_ROWS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setBundleKind(r.id)}
                        className={`min-h-[42px] px-5 rounded-full text-lg font-bold transition-colors cursor-pointer ${
                          bundleKind === r.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-white/90 text-slate-700 hover:bg-white shadow-sm'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-6 flex flex-col justify-center gap-4 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {isBundled3D ? 'Dipesh’s Scale: 1 icon = 5 real items!' : '150 separate items are too many to draw!'}
                  </h2>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSuggestChoice('group');
                        setIsBundled3D(true);
                      }}
                      className={`min-h-[46px] px-5 rounded-full text-lg font-bold transition-colors cursor-pointer ${
                        suggestChoice === 'group'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                      }`}
                    >
                      Group 5 items into 1 icon (Scale)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSuggestChoice('one')}
                      className={`min-h-[46px] px-5 rounded-full text-lg font-bold transition-colors cursor-pointer ${
                        suggestChoice === 'one'
                          ? 'bg-rose-600 text-white'
                          : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                      }`}
                    >
                      Draw all 150 pictures 1 by 1
                    </button>
                  </div>

                  {suggestChoice === 'one' && (
                    <p className="text-xl font-bold text-rose-700">
                      Drawing 150 separate pictures fills the whole notebook! Try grouping 5 items into 1 icon instead.
                    </p>
                  )}

                  <div className="flex items-center gap-5 py-1">
                    <ShopPictIcon kind={bundleKind} size={58} />
                    <span className="text-3xl font-bold text-slate-900 tabular-nums">
                      = 5 {SHOP_ROWS.find((r) => r.id === bundleKind)!.unitWord}
                    </span>
                  </div>

                  <p className="text-xl text-slate-700 leading-relaxed">
                    Using a <span className="font-bold text-blue-700">scale</span> helps us record a large number of things using fewer icons.
                  </p>

                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setSuggestChoice('group');
                        setIsBundled3D((b) => !b);
                      }}
                      className="min-h-[48px] px-7 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xl font-bold transition-colors cursor-pointer"
                    >
                      {isBundled3D ? 'Split Back into 5 Blocks' : 'Bundle 5 Blocks into 1 Icon!'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {slide === 3 && (
            <motion.div
              key="shop-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <QuestionHeader>
                Tap along the pictograph icons (1 icon = 5 items) to skip-count each row by 5s!
              </QuestionHeader>

              <div className="flex-1 min-h-0 flex flex-col justify-center gap-4 px-4">
                <div className="grid grid-cols-12 pb-2 border-b-2 border-slate-400/70 text-xl font-bold text-slate-700">
                  <div className="col-span-3 px-2">Name of the Item</div>
                  <div className="col-span-7 px-2">Number of Items (each icon = 5)</div>
                  <div className="col-span-2 px-2 text-right">Count</div>
                </div>

                {SHOP_ROWS.map((row, rIdx) => {
                  const isActive = rIdx === countedIdx;
                  const isPast = rIdx < countedIdx;
                  const litCount = isPast ? row.iconsScale5 : isActive ? countStep : 0;

                  return (
                    <div
                      key={row.id}
                      onClick={() => {
                        setCountedIdx(rIdx);
                        setCountStep(row.iconsScale5);
                      }}
                      style={{ backgroundColor: isActive ? row.tint : 'transparent' }}
                      className="grid grid-cols-12 items-center py-3 px-2 border-b border-slate-300/60 cursor-pointer transition-colors rounded-lg"
                    >
                      <div className="col-span-3 text-2xl font-bold text-slate-900">
                        {row.label}
                      </div>

                      <div className="col-span-7 flex flex-wrap items-center gap-2">
                        {Array.from({ length: row.iconsScale5 }, (_, i) => {
                          const lit = i < litCount;
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCountedIdx(rIdx);
                                setCountStep(i + 1);
                              }}
                              className={`flex flex-col items-center cursor-pointer transition-opacity ${
                                lit ? 'opacity-100' : 'opacity-25 hover:opacity-70'
                              }`}
                            >
                              <ShopPictIcon kind={row.id} size={40} />
                              <span
                                className="text-xs font-bold tabular-nums"
                                style={{ color: lit ? row.color : '#94a3b8' }}
                              >
                                {(i + 1) * 5}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div
                        className="col-span-2 text-right text-3xl font-bold tabular-nums"
                        style={{ color: litCount > 0 ? row.color : '#cbd5e1' }}
                      >
                        {litCount > 0 ? `${litCount * 5}` : '?'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {slide === 4 && (
            <motion.div
              key="shop-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-4 px-4"
            >
              <QuestionHeader>
                Is there any other scale you can use for the same 40, 50, and 60 items? Try switching scales!
              </QuestionHeader>

              <div className="flex items-center justify-center gap-4">
                {([2, 5, 10] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setAltScale(sc)}
                    className={`min-h-[46px] px-7 rounded-full text-lg font-bold transition-colors cursor-pointer tabular-nums ${
                      altScale === sc
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                    }`}
                  >
                    1 icon = {sc} items
                  </button>
                ))}
              </div>

              <div className="flex-1 min-h-0 flex flex-col justify-center gap-3">
                {SHOP_ROWS.map((row) => {
                  const iconsNeeded = row.totalItems / altScale;
                  return (
                    <div
                      key={row.id}
                      className="grid grid-cols-12 items-center py-3 border-b border-slate-300/60"
                    >
                      <div className="col-span-3 text-2xl font-bold text-slate-900">
                        {row.label} ({row.totalItems})
                      </div>
                      <div className="col-span-7 flex flex-wrap items-center gap-1.5">
                        {Array.from({ length: iconsNeeded }, (_, idx) => (
                          <ShopPictIcon key={idx} kind={row.id} size={altScale === 2 ? 26 : 42} />
                        ))}
                      </div>
                      <div className="col-span-2 text-right text-xl font-bold text-slate-700 tabular-nums">
                        {iconsNeeded} icons
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xl font-semibold text-center text-emerald-700 pb-1">
                {altScale === 10
                  ? 'Scale = 10 uses half as many icons (4, 5, and 6) for the exact same data!'
                  : altScale === 2
                  ? 'Notice how a small scale (2) needs way more pictures to draw!'
                  : 'Dipesh chose Scale = 5 — super neat and easy to skip-count by 5s!'}
              </p>
            </motion.div>
          )}

          {/* SLIDES 5..10: Individual NCERT Questions + 3 Bonus Questions */}
          {isQuizSlide && (
            <motion.div
              key={`shop-q-${curQ.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Answer based on Dipesh’s pictograph ({qIdx + 1} of {SHOP_QUESTIONS.length})
                </QuestionHeader>
                {curQ.isBonus && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold shrink-0">
                    Bonus Challenge
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8 px-2">
                <div className="col-span-7 space-y-2">
                  {SHOP_ROWS.map((row) => {
                    const lit = curQ.focusRow === null || curQ.focusRow === row.id;
                    return (
                      <div
                        key={row.id}
                        style={{
                          backgroundColor:
                            qStatus !== 'idle' && curQ.focusRow === row.id ? row.tint : 'transparent',
                        }}
                        className={`flex items-center gap-4 py-3 px-3 border-b border-slate-300/60 transition-opacity rounded-lg ${
                          lit ? 'opacity-100' : 'opacity-45'
                        }`}
                      >
                        <span className="w-36 text-xl font-bold text-slate-900 shrink-0">
                          {row.label}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.from({ length: row.iconsScale5 }, (_, i) => (
                            <ShopPictIcon key={i} kind={row.id} size={34} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  <p className="text-lg font-bold text-slate-700 px-3 pt-1">
                    Key: Each icon = 5 items
                  </p>
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {curQ.prompt}
                  </h2>

                  <div className="flex flex-wrap gap-3">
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
                          onClick={() => handlePickQuiz(opt)}
                          className={`min-h-[50px] px-8 rounded-full text-2xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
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
        mascotMood={qStatus === 'error' ? 'curious' : qStatus === 'correct' ? 'happy' : 'thinking'}
        tone={qStatus === 'error' ? 'error' : qStatus === 'correct' ? 'success' : 'neutral'}
        feedback={
          slide === 1
            ? 'Why use a Scale in a pictograph? Let us discover Dipesh’s trick!'
            : slide === 2
            ? isBundled3D
              ? 'One icon now represents 5 real items — fast, neat, and easy!'
              : 'Click "Bundle 5 into 1 Icon" to compress 5 blocks into 1 icon!'
            : slide === 3
            ? `${curRow.label}: ${countStep} icons × 5 = ${countStep * 5} ${curRow.unitWord}`
            : slide === 4
            ? `Current Scale: 1 icon = ${altScale} items — all counts stay 40, 50, and 60!`
            : qFeedback ?? 'Pick your answer on the right, then click Check!'
        }
        onPrevious={handlePreviousAction}
        actionLabel={actionLabel}
        actionDisabled={actionDisabled}
        actionIcon={isCheckMode ? <Check size={16} /> : undefined}
        onAction={handlePrimaryAction}
      />
    </LessonStage>
  );
};
