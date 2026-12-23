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
import deeptiRoadImg from '../../assets/images/ch15_deepti_road.png';

interface DayTraffic {
  id: 'mon' | 'wed' | 'fri';
  day: string;
  icons: number;
  total: number;
  options: string[];
  color: string;
  tint: string;
}

const TRAFFIC_DAYS: DayTraffic[] = [
  {
    id: 'mon',
    day: 'Monday',
    icons: 8,
    total: 24,
    options: ['8', '16', '24', '27'],
    color: '#2563eb',
    tint: 'rgba(37, 99, 235, 0.12)',
  },
  {
    id: 'wed',
    day: 'Wednesday',
    icons: 4,
    total: 12,
    options: ['4', '9', '12', '15'],
    color: '#d97706',
    tint: 'rgba(217, 119, 6, 0.12)',
  },
  {
    id: 'fri',
    day: 'Friday',
    icons: 12,
    total: 36,
    options: ['12', '30', '36', '42'],
    color: '#059669',
    tint: 'rgba(5, 150, 105, 0.12)',
  },
];

interface TrafficQuizItem {
  id: number;
  isBonus?: boolean;
  prompt: string;
  options: string[];
  correct: string;
  focusDays: ('mon' | 'wed' | 'fri')[];
  extraHighlight?: { day: 'mon' | 'fri'; baseCount: number };
  hint: string;
  ok: string;
}

const TRAFFIC_QS: TrafficQuizItem[] = [
  {
    id: 1,
    prompt: '1. Which day had the most two-wheelers passing her house?',
    options: ['Monday', 'Wednesday', 'Friday'],
    correct: 'Friday',
    focusDays: ['fri'],
    hint: 'Look at all 3 rows in the table: Friday has 12 scooter icons — the longest line!',
    ok: 'Correct! Friday had 12 × 3 = 36 two-wheelers — the most of all three days!',
  },
  {
    id: 2,
    prompt: '2. How many total two-wheelers did she record over three days?',
    options: ['24', '60', '72', '75'],
    correct: '72',
    focusDays: ['mon', 'wed', 'fri'],
    hint: 'Add Monday (24) + Wednesday (12) + Friday (36) — or tap icons to count all 24 scooters × 3!',
    ok: 'Spot on! 24 + 12 + 36 = 72 two-wheelers in total!',
  },
  {
    id: 3,
    prompt: '3. How many fewer two-wheelers were seen on Wednesday than on Monday?',
    options: ['4', '12', '24', '36'],
    correct: '12',
    focusDays: ['mon', 'wed'],
    extraHighlight: { day: 'mon', baseCount: 4 },
    hint: 'Monday has 8 scooters and Wednesday has 4 scooters. Count the 4 extra icons × 3 = 12 (24 − 12)!',
    ok: 'Yes! Monday (24) − Wednesday (12) = 12 fewer two-wheelers on Wednesday!',
  },
  {
    id: 4,
    prompt: '4. How many more two-wheelers were seen on Friday than on Wednesday?',
    options: ['8', '18', '24', '36'],
    correct: '24',
    focusDays: ['wed', 'fri'],
    extraHighlight: { day: 'fri', baseCount: 4 },
    hint: 'Friday has 12 scooters and Wednesday has 4 scooters. The 8 extra icons × 3 = 24 (36 − 12)!',
    ok: 'Right! Friday (36) − Wednesday (12) = 24 more two-wheelers on Friday!',
  },
];

const TRAFFIC_BONUS_QS: TrafficQuizItem[] = [
  {
    id: 5,
    isBonus: true,
    prompt: 'Bonus 1: Which day had HALF as many two-wheelers as Monday?',
    options: ['Monday', 'Wednesday', 'Friday'],
    correct: 'Wednesday',
    focusDays: ['mon', 'wed'],
    hint: 'Monday has 8 scooters (24). Half of 8 scooters is 4 scooters (12) — check which row has 4!',
    ok: 'Spot on! Wednesday has 4 scooters (12), which is exact half of Monday’s 8 scooters (24)!',
  },
  {
    id: 6,
    isBonus: true,
    prompt: 'Bonus 2: How many two-wheelers passed on Monday and Wednesday altogether?',
    options: ['12', '24', '36', '48'],
    correct: '36',
    focusDays: ['mon', 'wed'],
    hint: 'Monday = 8 × 3 = 24, and Wednesday = 4 × 3 = 12. Add 24 + 12!',
    ok: 'Correct! 24 + 12 = 36 two-wheelers passed on Monday and Wednesday together!',
  },
  {
    id: 7,
    isBonus: true,
    prompt: 'Bonus 3: If 6 more two-wheelers passed on Wednesday, how many extra scooter icons (1 = 3) would Deepti draw?',
    options: ['1 icon', '2 icons', '3 icons', '6 icons'],
    correct: '2 icons',
    focusDays: ['wed'],
    hint: 'Each scooter icon stands for 3 two-wheelers. How many 3s make 6? (6 ÷ 3)',
    ok: 'Brilliant! 6 ÷ 3 = 2 extra scooter icons!',
  },
];

/** Detailed cream-yellow Vespa scooter icon matching NCERT Book p. 182 */
const TextbookScooterIcon: React.FC<{
  size?: number;
  active?: boolean;
  dimmed?: boolean;
  highlightExtra?: boolean;
}> = ({ size = 56, active = true, dimmed = false, highlightExtra = false }) => (
  <svg
    width={size}
    height={size * 0.72}
    viewBox="0 0 76 54"
    className={`transition-opacity duration-150 ${
      dimmed ? 'opacity-25' : active ? 'opacity-100' : 'opacity-45 hover:opacity-85'
    }`}
    aria-hidden="true"
  >
    <ellipse cx="38" cy="49" rx="28" ry="3" fill="rgba(15,23,42,0.12)" />

    <circle cx="17" cy="41" r="8.5" fill="#1e293b" />
    <circle cx="17" cy="41" r="4.2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
    <circle cx="57" cy="41" r="8.5" fill="#1e293b" />
    <circle cx="57" cy="41" r="4.2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />

    <path
      d="M 42 36 Q 54 22 68 33 L 64 40 L 44 40 Z"
      fill={highlightExtra ? '#fde047' : '#e6e8b8'}
      stroke="#1e293b"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path
      d="M 10 35 Q 11 19 20 14 L 26 14 Q 21 25 25 36 L 45 36 L 43 41 L 20 41 Q 11 40 10 35 Z"
      fill={highlightExtra ? '#fde047' : '#e6e8b8'}
      stroke="#1e293b"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path
      d="M 38 23 Q 50 20 62 24 Q 63 29 58 29 L 39 29 Q 36 27 38 23 Z"
      fill="#475569"
      stroke="#0f172a"
      strokeWidth="1.8"
    />
    <path
      d="M 18 14 L 21 7 L 26 8 L 24 14 Z"
      fill="#d9dcb0"
      stroke="#1e293b"
      strokeWidth="1.8"
    />
    <circle cx="17" cy="10.5" r="3.4" fill="#bae6fd" stroke="#1e293b" strokeWidth="1.6" />
    <line x1="23" y1="8" x2="27" y2="3" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="28" cy="3" rx="3" ry="1.8" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.3" />
    <path
      d="M 9 37 Q 17 29 25 37"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Class 5 · Chapter 15 · Page 3: Two-Wheelers on the Road (Book pp. 181 bottom–182 top).
 * 12 continuous slides:
 * - Slide 1: Hook (Deepti)
 * - Slides 2–4: 1-by-1 Day Explorer (Monday -> Wednesday -> Friday)
 * - Slides 5–8: Full Pictograph NCERT Q1–Q4
 * - Slide 9: Q5 Alternate Scale Explorer (1 icon = 3 / 4 / 6 / 12)
 * - Slides 10–12: 3 Bonus Questions
 */
export const Ch15Page3: React.FC = () => {
  const { nextTopic, prevTopic, revealAnswers } = useAppContext();
  const TOTAL_SLIDES = 12;
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slides 2..4: Day-by-Day Interactive Tap-to-Count + Answer Check (Mon -> Wed -> Fri)
  const [tappedByDay, setTappedByDay] = useState<Record<number, number[]>>({});
  const [dayChoice, setDayChoice] = useState<string | null>(null);
  const [dayStatus, setDayStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [dayFeedback, setDayFeedback] = useState<string | null>(null);
  const [daysSolved, setDaysSolved] = useState<number[]>([]);

  // Slides 5..8 (Q1-Q4) & 10..12 (Bonus 1-3)
  const [qChoice, setQChoice] = useState<string | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [qSolved, setQSolved] = useState<number[]>([]);
  const [tableTapRow, setTableTapRow] = useState<'mon' | 'wed' | 'fri' | null>(null);
  const [tableTapCount, setTableTapCount] = useState(0);

  // Slide 9: Q5 Alternate Scale Pictograph Explorer
  const [newScale, setNewScale] = useState<3 | 4 | 6 | 12>(4);
  const [scaleTapRow, setScaleTapRow] = useState<'mon' | 'wed' | 'fri' | null>(null);
  const [scaleTapCount, setScaleTapCount] = useState(0);

  const isDaySlide = slide >= 2 && slide <= 4;
  const dayIdx = isDaySlide ? slide - 2 : 0;
  const curDay = TRAFFIC_DAYS[dayIdx];
  const tappedIds = tappedByDay[dayIdx] ?? [];

  const isNcertQuiz = slide >= 5 && slide <= 8;
  const isBonusQuiz = slide >= 10 && slide <= 12;
  const isTableQuiz = isNcertQuiz || isBonusQuiz;
  const quizKey = isNcertQuiz ? slide - 5 : isBonusQuiz ? 4 + (slide - 10) : 0;
  const allTableQs = [...TRAFFIC_QS, ...TRAFFIC_BONUS_QS];
  const curQ = allTableQs[quizKey];

  const syncSlideState = (n: number, solvedDays = daysSolved, solvedQs = qSolved) => {
    if (n >= 2 && n <= 4) {
      const d = n - 2;
      const done = solvedDays.includes(d);
      setDayChoice(done ? String(TRAFFIC_DAYS[d].total) : null);
      setDayStatus(done ? 'correct' : 'idle');
      setDayFeedback(
        done
          ? `Awesome! ${TRAFFIC_DAYS[d].icons} scooters × 3 = ${TRAFFIC_DAYS[d].total} two-wheelers on ${TRAFFIC_DAYS[d].day}!`
          : null
      );
    } else if ((n >= 5 && n <= 8) || (n >= 10 && n <= 12)) {
      const k = n >= 5 && n <= 8 ? n - 5 : 4 + (n - 10);
      const done = solvedQs.includes(k);
      setQChoice(done ? allTableQs[k].correct : null);
      setQStatus(done ? 'correct' : 'idle');
      setQFeedback(done ? allTableQs[k].ok : null);
      setTableTapRow(null);
      setTableTapCount(0);
    }
  };

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    syncSlideState(n);
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (isDaySlide) {
      setTappedByDay((prev) => ({ ...prev, [dayIdx]: [] }));
      setDayChoice(null);
      setDayStatus('idle');
      setDayFeedback(null);
      setDaysSolved((prev) => prev.filter((x) => x !== dayIdx));
    } else if (isTableQuiz) {
      setQChoice(null);
      setQStatus('idle');
      setQFeedback(null);
      setQSolved((prev) => prev.filter((x) => x !== quizKey));
      setTableTapRow(null);
      setTableTapCount(0);
    } else if (slide === 9) {
      setNewScale(4);
      setScaleTapRow(null);
      setScaleTapCount(0);
    }
  };

  const handleToggleScooter = (idx: number) => {
    setTappedByDay((prev) => {
      const cur = prev[dayIdx] ?? [];
      const next = cur.includes(idx) ? cur.filter((x) => x !== idx) : [...cur, idx];
      return { ...prev, [dayIdx]: next };
    });
  };

  const handlePickDayOpt = (opt: string) => {
    if (dayStatus === 'correct') return;
    setDayChoice(opt);
    if (dayStatus === 'error') {
      setDayStatus('idle');
      setDayFeedback(null);
    }
  };

  const handleCheckDay = () => {
    if (!dayChoice) return;
    if (dayChoice === String(curDay.total)) {
      setDayStatus('correct');
      setDaysSolved((prev) => (prev.includes(dayIdx) ? prev : [...prev, dayIdx]));
      setTappedByDay((prev) => ({
        ...prev,
        [dayIdx]: Array.from({ length: curDay.icons }, (_, i) => i),
      }));
      setDayFeedback(
        `Awesome! ${curDay.icons} scooters × 3 = ${curDay.total} two-wheelers on ${curDay.day}!`
      );
    } else {
      setDayStatus('error');
      setDayFeedback(
        `Tap all ${curDay.icons} scooters on the left to add 3 + 3 + ... and count ${curDay.day}’s total!`
      );
    }
  };

  const handlePickQ = (opt: string) => {
    if (qStatus === 'correct') return;
    setQChoice(opt);
    if (qStatus === 'error') {
      setQStatus('idle');
      setQFeedback(null);
    }
  };

  const handleCheckQ = () => {
    if (!qChoice) return;
    if (qChoice === curQ.correct) {
      setQStatus('correct');
      setQSolved((prev) => (prev.includes(quizKey) ? prev : [...prev, quizKey]));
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
    if (isDaySlide && dayStatus !== 'correct') {
      handleCheckDay();
      return;
    }
    if (isTableQuiz && qStatus !== 'correct') {
      handleCheckQ();
      return;
    }
    if (slide < TOTAL_SLIDES) goSlide(slide + 1);
    else nextTopic();
  };

  const isCheckMode =
    (isDaySlide && dayStatus !== 'correct') ||
    (isTableQuiz && qStatus !== 'correct');

  const actionDisabled =
    (isDaySlide && dayStatus !== 'correct' && dayChoice === null) ||
    (isTableQuiz && qStatus !== 'correct' && qChoice === null);

  const actionLabel =
    slide === 1
      ? 'Start Counting by Days'
      : isCheckMode
      ? 'Check'
      : slide === 2
      ? 'Next Day: Wednesday'
      : slide === 3
      ? 'Next Day: Friday'
      : slide === 4
      ? 'See Full Pictograph'
      : slide >= 5 && slide < 8
      ? `Next: Question ${slide - 3}`
      : slide === 8
      ? 'Try Another Scale'
      : slide === 9
      ? 'Start Bonus Questions'
      : slide === 10
      ? 'Next: Bonus 2'
      : slide === 11
      ? 'Next: Bonus 3'
      : 'Next Page: Recording a Day';

  const tappedSum = tappedIds.length * 3;
  const isErrorTone =
    (isDaySlide && dayStatus === 'error') || (isTableQuiz && qStatus === 'error');
  const isSuccessTone =
    (isDaySlide && dayStatus === 'correct') || (isTableQuiz && qStatus === 'correct');

  return (
    <LessonStage pageNum={3}>
      <LessonTopBar
        sectionLabel="15.3"
        partLabel="Two-Wheelers on the Road"
        subtitle="Deepti’s pictograph (1 scooter = 3)"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          isDaySlide
            ? `Tap each scooter on ${curDay.day} one by one! Watch 3 + 3 + ... add up, then choose the total on the right.`
            : slide === 9
            ? 'Since 24, 12, and 36 all divide cleanly by 3, 4, 6, and 12 — try different scales and tap scooters to verify!'
            : curQ.hint
        }
        answer={
          isDaySlide
            ? `${curDay.day}: ${curDay.icons} × 3 = ${curDay.total} two-wheelers.`
            : slide === 9
            ? 'With Scale = 4: 6, 3, 9 icons · Scale = 6: 4, 2, 6 icons · Scale = 12: 2, 1, 3 icons!'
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
              key="road-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex items-center justify-center"
            >
              <OpenIntroCanvas
                mascotMood="thinking"
                mascotWidth={190}
                mascotHeight={210}
                visual={
                  <img
                    src={deeptiRoadImg}
                    alt="Deepti noting passing two-wheelers on the road"
                    className="w-[350px] h-auto object-contain select-none"
                  />
                }
                headline="Two-Wheelers on the Road"
                body="Deepti noted down the number of two-wheelers passing her house in 1 hour on Monday, Wednesday, and Friday. She used 1 scooter icon to show 3 two-wheelers!"
              />
            </motion.div>
          )}

          {/* SLIDES 2..4: 1-by-1 Day Explorer (Mon -> Wed -> Fri) */}
          {isDaySlide && (
            <motion.div
              key={`road-day-${curDay.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Tap the scooters on {curDay.day} to add 3s, then pick the total!
                </QuestionHeader>
                <div className="flex items-center gap-2 shrink-0">
                  {TRAFFIC_DAYS.map((d, idx) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => goSlide(idx + 2)}
                      className={`min-h-[38px] px-4 rounded-full text-base font-bold transition-colors cursor-pointer ${
                        idx === dayIdx
                          ? 'bg-blue-600 text-white'
                          : daysSolved.includes(idx)
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-white/90 text-slate-700 shadow-sm'
                      }`}
                    >
                      {d.day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-4xl font-bold tracking-tight" style={{ color: curDay.color }}>
                    {curDay.day}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 py-2">
                    {Array.from({ length: curDay.icons }, (_, i) => {
                      const isLit = tappedIds.includes(i);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleToggleScooter(i)}
                          className="flex flex-col items-center cursor-pointer select-none"
                        >
                          <TextbookScooterIcon
                            size={curDay.icons > 8 ? 64 : 74}
                            active={isLit}
                          />
                          <span
                            className={`text-base font-bold tabular-nums mt-0.5 ${
                              isLit ? 'text-blue-700' : 'text-slate-400'
                            }`}
                          >
                            {isLit ? '+3' : 'tap'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="min-h-[40px] flex items-center flex-wrap gap-1.5 text-2xl font-bold tabular-nums text-slate-900">
                    {tappedIds.length === 0 ? (
                      <span className="text-xl font-semibold text-slate-500">
                        Tap scooters above to add: 3 + 3 + ...
                      </span>
                    ) : (
                      <>
                        <span style={{ color: curDay.color }}>
                          {Array.from({ length: tappedIds.length }, () => '3').join(' + ')}
                        </span>
                        <span>= {tappedSum}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3 pt-2 border-t border-slate-300/60">
                    <TextbookScooterIcon size={50} active />
                    <span className="text-xl font-bold text-slate-800">
                      1 scooter = 3 two-wheelers
                    </span>
                  </div>
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-5 px-2">
                  <h3 className="text-3xl font-bold text-slate-900 leading-snug">
                    Count the total number of two-wheelers on {curDay.day}:
                  </h3>

                  <div className="flex flex-wrap gap-3">
                    {curDay.options.map((opt) => {
                      const picked = dayChoice === opt;
                      const styleCls = picked
                        ? dayStatus === 'correct'
                          ? 'bg-emerald-600 text-white'
                          : dayStatus === 'error'
                          ? 'bg-rose-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-900 hover:bg-white shadow-sm';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handlePickDayOpt(opt)}
                          className={`min-h-[54px] px-8 rounded-full text-2xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {dayStatus === 'correct' && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl font-bold tabular-nums text-emerald-700 pt-1"
                    >
                      {curDay.icons} × 3 = {curDay.total} two-wheelers!
                    </motion.p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* SLIDES 5..8 & 10..12: Individual Full Pictograph Table Questions */}
          {isTableQuiz && (
            <motion.div
              key={`road-q-${curQ.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Observe the pictograph and answer ({isBonusQuiz ? `Bonus ${slide - 9} of 3` : `${slide - 4} of 4`})
                </QuestionHeader>
                {curQ.isBonus && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold shrink-0">
                    Bonus Challenge
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7">
                  <div className="rounded-2xl overflow-hidden border-2 border-slate-700 bg-white/90 shadow-sm">
                    <div className="grid grid-cols-12 bg-[#b8dcc8] border-b-2 border-slate-700">
                      <div className="col-span-3 py-2.5 px-3 border-r-2 border-slate-700 flex items-center justify-center text-xl font-bold text-slate-900">
                        Day
                      </div>
                      <div className="col-span-9 py-2 px-4 flex flex-col items-center justify-center">
                        <span className="text-xl font-bold text-slate-900">
                          Number of Two-wheelers
                        </span>
                        <span className="inline-flex items-center gap-2 text-lg font-semibold text-slate-800">
                          <TextbookScooterIcon size={36} active /> = 3 two-wheelers
                        </span>
                      </div>
                    </div>

                    {TRAFFIC_DAYS.map((d, rIdx) => {
                      const showFocus =
                        qStatus !== 'idle' && curQ.focusDays.includes(d.id);
                      const isExtraRow =
                        qStatus !== 'idle' && curQ.extraHighlight?.day === d.id;
                      const baseCut = curQ.extraHighlight?.baseCount ?? 99;

                      return (
                        <div
                          key={d.id}
                          style={{
                            backgroundColor: showFocus ? d.tint : 'transparent',
                          }}
                          className={`grid grid-cols-12 ${
                            rIdx < TRAFFIC_DAYS.length - 1 ? 'border-b-2 border-slate-700' : ''
                          }`}
                        >
                          <div className="col-span-3 py-3.5 px-3 bg-[#f3e5bf]/80 border-r-2 border-slate-700 flex items-center justify-center text-xl font-bold text-slate-900">
                            {d.day}
                          </div>
                          <div className="col-span-9 py-2.5 px-3 flex flex-wrap items-center gap-1">
                            {Array.from({ length: d.icons }, (_, i) => {
                              const isExtra = isExtraRow && i >= baseCut;
                              const isUserTapped = tableTapRow === d.id && i < tableTapCount;
                              return (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => {
                                    setTableTapRow(d.id);
                                    setTableTapCount(i + 1);
                                  }}
                                  className="flex flex-col items-center cursor-pointer"
                                  title="Tap to skip-count by 3s"
                                >
                                  <TextbookScooterIcon
                                    size={40}
                                    active
                                    highlightExtra={isExtra || isUserTapped}
                                  />
                                  {isExtra && (
                                    <span className="text-xs font-bold text-rose-700 tabular-nums">
                                      +3
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {tableTapRow && (
                    <div className="flex items-center justify-between pt-2 px-1">
                      <span className="text-lg font-bold text-blue-700 tabular-nums">
                        {TRAFFIC_DAYS.find((d) => d.id === tableTapRow)?.day}:{' '}
                        {Array.from({ length: tableTapCount }, () => '3').join(' + ')} ={' '}
                        {tableTapCount * 3}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setTableTapRow(null);
                          setTableTapCount(0);
                        }}
                        className="text-base font-bold text-slate-600 hover:text-slate-900 underline cursor-pointer"
                      >
                        Clear count
                      </button>
                    </div>
                  )}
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
                          onClick={() => handlePickQ(opt)}
                          className={`min-h-[52px] px-7 rounded-full text-2xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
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

          {/* SLIDE 9: Question 5 — Choose Any Other Scale (3 / 4 / 6 / 12) */}
          {slide === 9 && (
            <motion.div
              key="road-9"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col justify-center gap-4 px-4"
            >
              <QuestionHeader>
                5. Choose any other scale and represent the same data (24, 12, and 36 two-wheelers)!
              </QuestionHeader>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {([3, 4, 6, 12] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => {
                      setNewScale(sc);
                      setScaleTapRow(null);
                      setScaleTapCount(0);
                    }}
                    className={`min-h-[46px] px-6 rounded-full text-xl font-bold transition-colors cursor-pointer tabular-nums ${
                      newScale === sc
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                    }`}
                  >
                    1 icon = {sc}
                  </button>
                ))}
              </div>

              <div className="max-w-[920px] mx-auto w-full rounded-2xl overflow-hidden border-2 border-slate-700 bg-white/90 shadow-sm">
                <div className="grid grid-cols-12 bg-[#b8dcc8] border-b-2 border-slate-700">
                  <div className="col-span-3 py-2.5 px-3 border-r-2 border-slate-700 text-center text-xl font-bold text-slate-900">
                    Day
                  </div>
                  <div className="col-span-9 py-2 px-4 flex items-center justify-center gap-2 text-xl font-bold text-slate-900">
                    <TextbookScooterIcon size={38} active />
                    <span>= {newScale} two-wheelers (tap to count!)</span>
                  </div>
                </div>

                {TRAFFIC_DAYS.map((d, rIdx) => {
                  const icons = d.total / newScale;
                  return (
                    <div
                      key={d.id}
                      className={`grid grid-cols-12 items-center ${
                        rIdx < TRAFFIC_DAYS.length - 1 ? 'border-b-2 border-slate-700' : ''
                      }`}
                    >
                      <div className="col-span-3 py-4 px-3 bg-[#f3e5bf]/80 border-r-2 border-slate-700 text-center text-2xl font-bold text-slate-900">
                        {d.day}
                      </div>
                      <div className="col-span-9 py-3 px-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          {Array.from({ length: icons }, (_, i) => {
                            const lit = scaleTapRow === d.id && i < scaleTapCount;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => {
                                  setScaleTapRow(d.id);
                                  setScaleTapCount(i + 1);
                                }}
                                className="flex flex-col items-center cursor-pointer"
                              >
                                <TextbookScooterIcon size={46} active highlightExtra={lit} />
                                {lit && (
                                  <span className="text-sm font-bold text-blue-700 tabular-nums">
                                    {(i + 1) * newScale}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        <span className="text-xl font-bold text-slate-700 tabular-nums">
                          {icons} × {newScale} = {d.total}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomActionDock
        showMascot={slide > 1}
        mascotMood={isErrorTone ? 'curious' : isSuccessTone ? 'happy' : 'thinking'}
        tone={isErrorTone ? 'error' : isSuccessTone ? 'success' : 'neutral'}
        feedback={
          slide === 1
            ? 'Every scooter picture on Deepti’s chart stands for 3 passing two-wheelers!'
            : isDaySlide
            ? dayFeedback ??
              `Tap ${curDay.day}’s scooters to add in 3s, choose the answer on the right, then click Check!`
            : slide === 9
            ? `Scale 1 icon = ${newScale}: tap any scooter icon to skip-count by ${newScale}s!`
            : qFeedback ?? 'Observe the pictograph table on the left, pick your answer, and click Check!'
        }
        onPrevious={handlePreviousAction}
        actionLabel={actionLabel}
        actionDisabled={actionDisabled}
        actionIcon={isCheckMode ? <Check size={18} /> : undefined}
        onAction={handlePrimaryAction}
      />
    </LessonStage>
  );
};
