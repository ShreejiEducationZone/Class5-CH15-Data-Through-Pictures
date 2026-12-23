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
import canteenRaniImg from '../../assets/images/ch15_canteen_rani.png';

interface CanteenDay {
  id: string;
  day: string;
  food: string;
  kg: number;
  color: string;
  tint: string;
}

const CANTEEN_DAYS: CanteenDay[] = [
  { id: 'mon', day: 'Monday', food: 'Sandwich', kg: 5, color: '#2563eb', tint: '#bfdbfe' },
  { id: 'tue', day: 'Tuesday', food: 'Paratha', kg: 6, color: '#d97706', tint: '#fde68a' },
  { id: 'wed', day: 'Wednesday', food: 'Khichdi', kg: 8, color: '#e11d48', tint: '#fecdd3' },
  { id: 'thu', day: 'Thursday', food: 'Puri-Sabzi', kg: 7, color: '#7c3aed', tint: '#ddd6fe' },
  { id: 'fri', day: 'Friday', food: 'Idli-Sambar', kg: 4, color: '#059669', tint: '#a7f3d0' },
];

interface CanteenQuiz {
  id: number;
  isBonus?: boolean;
  type: 'mcq' | 'pair';
  prompt: string;
  options?: string[];
  correct?: string;
  focusDays: string[];
  hint: string;
  ok: string;
}

const CANTEEN_QS: CanteenQuiz[] = [
  {
    id: 1,
    type: 'mcq',
    prompt: '1. Which food item had the highest amount of wastage?',
    options: ['Sandwich', 'Paratha', 'Khichdi', 'Puri-Sabzi', 'Idli-Sambar'],
    correct: 'Khichdi',
    focusDays: ['wed'],
    hint: 'Find the tallest bar on the graph: tap Wednesday’s bar to trace it across to 8 kg!',
    ok: 'Correct! Khichdi on Wednesday had the highest wastage (8 kg)!',
  },
  {
    id: 2,
    type: 'mcq',
    prompt: '2. Which food item had the least amount of wastage?',
    options: ['Sandwich', 'Paratha', 'Khichdi', 'Puri-Sabzi', 'Idli-Sambar'],
    correct: 'Idli-Sambar',
    focusDays: ['fri'],
    hint: 'Find the shortest bar on the graph: tap Friday’s bar to trace it to 4 kg!',
    ok: 'Spot on! Idli-Sambar on Friday had the least wastage (only 4 kg)!',
  },
  {
    id: 3,
    type: 'mcq',
    prompt: '3. How much total food wastage was recorded in these 5 days?',
    options: ['25 kg', '28 kg', '30 kg', '35 kg'],
    correct: '30 kg',
    focusDays: ['mon', 'tue', 'wed', 'thu', 'fri'],
    hint: 'Read all 5 bars from the scale (5 + 6 + 8 + 7 + 4) and add them together!',
    ok: 'Awesome! 5 + 6 + 8 + 7 + 4 = 30 kg of food wasted in total!',
  },
  {
    id: 4,
    type: 'mcq',
    prompt: '4. If 1 kg of food waste can feed 3 children, how many children could have been fed with the total food wasted?',
    options: ['30 children', '60 children', '90 children', '100 children'],
    correct: '90 children',
    focusDays: [],
    hint: 'Total wasted food is 30 kg, and every 1 kg feeds 3 children. Multiply 30 × 3!',
    ok: 'Yes! 30 kg × 3 children per kg = 90 children could have been fed!',
  },
  {
    id: 5,
    type: 'pair',
    prompt: '5. Choose two days to make a TRUE sentence: _____ day had less food wastage than _____ day.',
    focusDays: [],
    hint: 'Look at the heights of the bars! Pick a SHORTER bar first and a TALLER bar second.',
    ok: 'Great comparison! Your first bar is indeed shorter than your second bar!',
  },
  {
    id: 6,
    type: 'mcq',
    prompt: '6. If the same food items are repeated next week, which food item is likely to be wasted the most?',
    options: ['Sandwich', 'Paratha', 'Khichdi', 'Puri-Sabzi', 'Idli-Sambar'],
    correct: 'Khichdi',
    focusDays: ['wed'],
    hint: 'Look at which food had the tallest wastage bar this week (8 kg)!',
    ok: 'Right! Khichdi (8 kg) is likely to be wasted the most unless portion sizes improve.',
  },
  {
    id: 7,
    type: 'mcq',
    prompt: '7. How can we reduce food wastage and handle leftover food wisely?',
    options: [
      'Take only what we can eat & share clean leftovers with needy people',
      'Throw extra food in the dustbin every day',
      'Serve double portions to everyone',
    ],
    correct: 'Take only what we can eat & share clean leftovers with needy people',
    focusDays: [],
    hint: 'Remember the canteen notice board: "Take all you can eat. Eat all you take."',
    ok: 'Wonderful! Taking small portions first and sharing clean leftovers stops food waste!',
  },
  {
    id: 8,
    isBonus: true,
    type: 'mcq',
    prompt: 'Bonus 1: How many MORE kilograms of food were wasted on Wednesday (Khichdi) than on Friday (Idli-Sambar)?',
    options: ['2 kg', '3 kg', '4 kg', '8 kg'],
    correct: '4 kg',
    focusDays: ['wed', 'fri'],
    hint: 'Tap Wednesday (8 kg) and Friday (4 kg) on the bar graph, then subtract 8 − 4!',
    ok: 'Spot on! 8 kg (Wednesday) − 4 kg (Friday) = 4 kg more wastage!',
  },
  {
    id: 9,
    isBonus: true,
    type: 'mcq',
    prompt: 'Bonus 2: On which day could the wasted food have fed exactly 21 children (1 kg = 3 children)?',
    options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    correct: 'Thursday',
    focusDays: ['thu'],
    hint: 'How many kg are needed for 21 children? Divide 21 ÷ 3 = 7 kg — find the 7 kg bar!',
    ok: 'Correct! Thursday (Puri-Sabzi) wasted 7 kg, and 7 × 3 = 21 children!',
  },
  {
    id: 10,
    isBonus: true,
    type: 'mcq',
    prompt: 'Bonus 3: If Wednesday’s wastage drops by half (8 kg → 4 kg), how many children’s meals are saved that day?',
    options: ['4 children', '8 children', '12 children', '24 children'],
    correct: '12 children',
    focusDays: ['wed'],
    hint: 'Saving half of 8 kg saves 4 kg of food. Each 1 kg feeds 3 children: multiply 4 × 3!',
    ok: 'Brilliant! 4 kg saved × 3 children per kg = 12 children’s meals saved!',
  },
];

/**
 * Class 5 · Chapter 15 · Page 7: Food Wastage in the School Canteen (Book pp. 185 bottom–186).
 * 13 continuous slides:
 * - Slides 1–3: Hook, Tap-to-Discover Bar Graph, 1 kg = 3 Children Multiplier
 * - Slides 4–10: 7 NCERT Questions (Q1–Q7)
 * - Slides 11–13: 3 Bonus Questions
 */
export const Ch15Page7: React.FC = () => {
  const { nextTopic, prevTopic, revealAnswers } = useAppContext();
  const ACTIVITY_SLIDES = 3;
  const TOTAL_SLIDES = ACTIVITY_SLIDES + CANTEEN_QS.length; // 13
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [inspectedDays, setInspectedDays] = useState<string[]>([]);
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null);

  const [plateLitDays, setPlateLitDays] = useState<number>(1);

  // Slides 4..13: Individual Questions + 3 Bonus Questions
  const [qChoice, setQChoice] = useState<string | null>(null);
  const [pairLessDay, setPairLessDay] = useState<string | null>(null);
  const [pairMoreDay, setPairMoreDay] = useState<string | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [qSolved, setQSolved] = useState<number[]>([]);
  const [peekBarId, setPeekBarId] = useState<string | null>(null);

  const isQuizSlide = slide > ACTIVITY_SLIDES;
  const qIdx = slide - ACTIVITY_SLIDES - 1;
  const curQ = isQuizSlide ? CANTEEN_QS[qIdx] : CANTEEN_QS[0];
  const activeDay = selectedDayId
    ? CANTEEN_DAYS.find((d) => d.id === selectedDayId) ?? null
    : null;

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    if (n > ACTIVITY_SLIDES) {
      const i = n - ACTIVITY_SLIDES - 1;
      const item = CANTEEN_QS[i];
      const done = qSolved.includes(i);
      setQChoice(done && item.correct ? item.correct : null);
      if (item.type === 'pair' && !done) {
        setPairLessDay(null);
        setPairMoreDay(null);
      }
      setQStatus(done ? 'correct' : 'idle');
      setQFeedback(done ? item.ok : null);
      setPeekBarId(null);
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (slide === 2) {
      setSelectedDayId(null);
      setInspectedDays([]);
    } else if (slide === 3) {
      setPlateLitDays(1);
    } else if (isQuizSlide) {
      setQChoice(null);
      if (curQ.type === 'pair') {
        setPairLessDay(null);
        setPairMoreDay(null);
      }
      setQStatus('idle');
      setQFeedback(null);
      setQSolved((prev) => prev.filter((x) => x !== qIdx));
      setPeekBarId(null);
    }
  };

  const handleTapExploreBar = (dayId: string) => {
    setSelectedDayId(dayId);
    setInspectedDays((prev) => (prev.includes(dayId) ? prev : [...prev, dayId]));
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
    if (curQ.type === 'pair') {
      if (!pairLessDay || !pairMoreDay) return;
      const d1 = CANTEEN_DAYS.find((d) => d.id === pairLessDay)!;
      const d2 = CANTEEN_DAYS.find((d) => d.id === pairMoreDay)!;
      if (d1.id === d2.id) {
        setQStatus('error');
        setQFeedback('Pick two DIFFERENT days to compare!');
      } else if (d1.kg < d2.kg) {
        setQStatus('correct');
        setQSolved((prev) => (prev.includes(qIdx) ? prev : [...prev, qIdx]));
        setQFeedback(
          `True! ${d1.day} (${d1.kg} kg) had less food wastage than ${d2.day} (${d2.kg} kg)!`
        );
      } else {
        setQStatus('error');
        setQFeedback(
          `Look at the bar heights: ${d1.day} (${d1.kg} kg) is taller than ${d2.day} (${d2.kg} kg). Try swapping!`
        );
      }
      return;
    }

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
    if (slide === 3 && plateLitDays > 1) {
      setPlateLitDays((n) => n - 1);
      return;
    }
    if (slide > 1) goSlide(slide - 1);
    else prevTopic();
  };

  const handlePrimaryAction = () => {
    if (slide === 3 && plateLitDays < CANTEEN_DAYS.length) {
      setPlateLitDays((n) => n + 1);
      return;
    }
    if (isQuizSlide && qStatus !== 'correct') {
      handleCheckQ();
      return;
    }
    if (slide < TOTAL_SLIDES) goSlide(slide + 1);
    else nextTopic();
  };

  const isCheckMode = isQuizSlide && qStatus !== 'correct';
  const actionDisabled =
    isQuizSlide &&
    qStatus !== 'correct' &&
    (curQ.type === 'pair' ? !pairLessDay || !pairMoreDay : qChoice === null);

  const actionLabel =
    slide === 1
      ? 'Explore Weekly Bar Graph'
      : slide === 2
      ? 'See 1 kg = 3 Children'
      : slide === 3 && plateLitDays < CANTEEN_DAYS.length
      ? `Add ${CANTEEN_DAYS[plateLitDays].day} (+${CANTEEN_DAYS[plateLitDays].kg * 3} children)`
      : isCheckMode
      ? 'Check'
      : slide < TOTAL_SLIDES
      ? isQuizSlide && slide < TOTAL_SLIDES - 3
        ? `Next: Question ${qIdx + 2}`
        : isQuizSlide && slide >= TOTAL_SLIDES - 3
        ? `Next: Bonus ${slide - (TOTAL_SLIDES - 3) + 1}`
        : 'Next'
      : 'Next Page: Final Challenge';

  const renderCanteenBarGraph = (
    focusIds: string[],
    interactiveMode: 'explore' | 'quiz',
    laserId: string | null,
    revealAllNumbers: boolean
  ) => {
    const W = 610;
    const H = 376;
    const padL = 62;
    const padR = 22;
    const padT = 30;
    const padB = 78;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxY = 9;
    const yFor = (kg: number) => padT + chartH - (kg / maxY) * chartH;
    const laserDay = laserId ? CANTEEN_DAYS.find((d) => d.id === laserId) ?? null : null;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[615px] h-auto select-none">
        <rect x={padL} y={padT} width={chartW} height={chartH} fill="rgba(255,255,255,0.88)" />

        {Array.from({ length: 10 }, (_, v) => {
          const y = yFor(v);
          const tickLit = laserDay?.kg === v;
          return (
            <g key={v}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={v === 0 ? '#0f172a' : 'rgba(100,116,139,0.34)'}
                strokeWidth={v === 0 ? 2.6 : 1.2}
              />
              <text
                x={padL - 10}
                y={y + 5}
                textAnchor="end"
                fontSize={tickLit ? '17' : '15'}
                fontWeight={tickLit ? '800' : '700'}
                fill={tickLit ? laserDay.color : '#334155'}
              >
                {v}
              </text>
            </g>
          );
        })}

        <line x1={padL} y1={padT} x2={padL} y2={padT + chartH} stroke="#0f172a" strokeWidth={2.6} />
        <text
          x={20}
          y={padT + chartH / 2}
          transform={`rotate(-90 20 ${padT + chartH / 2})`}
          textAnchor="middle"
          fontSize="15"
          fontWeight="700"
          fill="#334155"
        >
          Food Wastage (kg)
        </text>

        {laserDay && (
          <line
            x1={padL}
            y1={yFor(laserDay.kg)}
            x2={W - padR}
            y2={yFor(laserDay.kg)}
            stroke={laserDay.color}
            strokeWidth={2.5}
            strokeDasharray="6 5"
          />
        )}

        {CANTEEN_DAYS.map((d, idx) => {
          const slotW = chartW / CANTEEN_DAYS.length;
          const cx = padL + slotW * idx + slotW / 2;
          const barW = 54;
          const topY = yFor(d.kg);
          const barH = padT + chartH - topY;
          const dimmed = focusIds.length > 0 && !focusIds.includes(d.id);
          const isLit =
            laserId === d.id || (interactiveMode === 'explore' && inspectedDays.includes(d.id));
          const showTopVal =
            revealAllNumbers ||
            (interactiveMode === 'explore' && inspectedDays.includes(d.id)) ||
            (interactiveMode === 'quiz' && peekBarId === d.id);

          return (
            <g
              key={d.id}
              onClick={() => {
                if (interactiveMode === 'explore') {
                  handleTapExploreBar(d.id);
                } else {
                  setPeekBarId((prev) => (prev === d.id ? null : d.id));
                }
              }}
              className="cursor-pointer"
              opacity={dimmed ? 0.28 : 1}
            >
              <rect
                x={cx - barW / 2}
                y={topY}
                width={barW}
                height={barH}
                rx={5}
                fill={d.color}
                stroke={isLit ? '#0f172a' : 'none'}
                strokeWidth={2.6}
              />

              {Array.from({ length: d.kg - 1 }, (_, k) => (
                <line
                  key={k}
                  x1={cx - barW / 2}
                  y1={yFor(k + 1)}
                  x2={cx + barW / 2}
                  y2={yFor(k + 1)}
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth={1.2}
                />
              ))}

              {showTopVal && (
                <text
                  x={cx}
                  y={topY - 9}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  {d.kg} kg
                </text>
              )}

              <rect
                x={cx - 50}
                y={padT + chartH + 10}
                width={100}
                height={50}
                rx={8}
                fill={d.tint}
                stroke="#334155"
                strokeWidth={1.4}
              />
              <text
                x={cx}
                y={padT + chartH + 31}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#0f172a"
              >
                {d.food}
              </text>
              <text
                x={cx}
                y={padT + chartH + 50}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill="#334155"
              >
                {d.day}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  const litKgSum = CANTEEN_DAYS.slice(0, plateLitDays).reduce((s, d) => s + d.kg, 0);

  return (
    <LessonStage pageNum={7}>
      <LessonTopBar
        sectionLabel="15.7"
        partLabel="Food Wastage in School Canteen"
        subtitle="Reading a weekly Bar Graph & saving food"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          slide === 2
            ? 'Tap any bar from Monday to Friday to shoot the dashed line across to the kg numbers and discover how many kg were wasted!'
            : slide === 3
            ? 'Every 1 kg wasted food = 3 hungry children’s plates! Watch each day’s kg blocks multiply by 3.'
            : curQ.hint
        }
        answer={
          slide === 2 || slide === 3
            ? 'Mon 5 + Tue 6 + Wed 8 + Thu 7 + Fri 4 = 30 kg total · 30 × 3 = 90 children!'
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
              key="canteen-1"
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
                    src={canteenRaniImg}
                    alt="Rani noticing the school canteen food wastage notice board"
                    className="w-[340px] h-auto object-contain select-none"
                  />
                }
                headline="Food Wastage in the School Canteen"
                body="Rani read the canteen notice board: “Take all you can eat. Eat all you take. Yesterday’s food wastage was 13 kg, which could have fed 25 people!” Let’s inspect the whole week’s Bar Graph."
              />
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="canteen-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                Tap each day’s bar (Mon–Fri) to read its food wastage from the 0–9 kg scale!
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7 flex justify-center">
                  {renderCanteenBarGraph([], 'explore', selectedDayId, showAnswer || revealAnswers)}
                </div>

                <div className="col-span-5 space-y-2.5">
                  <div className="text-lg font-bold text-slate-600 pb-1 border-b border-slate-300/70">
                    Discovered Days ({inspectedDays.length} / {CANTEEN_DAYS.length})
                  </div>
                  {CANTEEN_DAYS.map((d) => {
                    const active = d.id === selectedDayId;
                    const known = inspectedDays.includes(d.id) || showAnswer || revealAnswers;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handleTapExploreBar(d.id)}
                        style={{
                          backgroundColor: active ? 'rgba(255,255,255,0.92)' : 'transparent',
                        }}
                        className="w-full flex items-center justify-between py-2.5 px-4 rounded-xl border-b border-slate-300/60 transition-colors cursor-pointer"
                      >
                        <div className="text-left">
                          <span className="text-xl font-bold text-slate-900">{d.day}</span>
                          <span className="ml-2 text-lg font-medium text-slate-600">
                            · {d.food}
                          </span>
                        </div>
                        <span
                          className="text-2xl font-bold tabular-nums"
                          style={{ color: known ? d.color : '#94a3b8' }}
                        >
                          {known ? `${d.kg} kg` : 'Tap bar'}
                        </span>
                      </button>
                    );
                  })}

                  {activeDay && (
                    <p className="pt-2 px-3 text-xl font-bold text-slate-900 tabular-nums">
                      {activeDay.day} ({activeDay.food}): {activeDay.kg} kg wasted!
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {slide === 3 && (
            <motion.div
              key="canteen-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-4 justify-center"
            >
              <QuestionHeader>
                Every 1 kg of wasted food could feed 3 children! Tap days (or Next) to see the plates add up.
              </QuestionHeader>

              <div className="space-y-2.5 max-w-[1000px] mx-auto w-full">
                {CANTEEN_DAYS.map((d, idx) => {
                  const lit = idx < plateLitDays;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setPlateLitDays(idx + 1)}
                      className={`w-full grid grid-cols-12 items-center py-2.5 px-4 rounded-xl border-b border-slate-300/60 transition-opacity cursor-pointer ${
                        lit ? 'opacity-100 bg-white/80' : 'opacity-30'
                      }`}
                    >
                      <div className="col-span-4 text-left text-xl font-bold text-slate-900">
                        {d.day} · {d.food}
                      </div>

                      <div className="col-span-5 flex flex-wrap items-center gap-1.5">
                        {Array.from({ length: d.kg }, (_, k) => (
                          <span
                            key={k}
                            className="px-2 py-0.5 rounded-md text-xs font-bold text-white tabular-nums"
                            style={{ backgroundColor: d.color }}
                          >
                            1kg→3
                          </span>
                        ))}
                      </div>

                      <div className="col-span-3 text-right text-2xl font-bold tabular-nums text-slate-900">
                        {d.kg * 3} children
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="text-center pt-2">
                <p className="text-3xl font-bold text-slate-900 tabular-nums">
                  {litKgSum} kg wasted × 3 ={' '}
                  <span className="text-emerald-700">{litKgSum * 3} children</span>{' '}
                  {plateLitDays === 5 ? '(Full Week Total: 90 children!)' : ''}
                </p>
              </div>
            </motion.div>
          )}

          {/* SLIDES 4..13: Individual NCERT Questions + 3 Bonus Questions */}
          {isQuizSlide && (
            <motion.div
              key={`canteen-q-${curQ.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Observe the bar graph and answer ({qIdx + 1} of {CANTEEN_QS.length}) — tap any bar to trace its kg!
                </QuestionHeader>
                {curQ.isBonus && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold shrink-0">
                    Bonus Challenge
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-6 flex justify-center">
                  {renderCanteenBarGraph(
                    qStatus !== 'idle' ? curQ.focusDays : [],
                    'quiz',
                    peekBarId ?? (qStatus !== 'idle' && curQ.focusDays.length === 1 ? curQ.focusDays[0] : null),
                    qStatus === 'correct' || showAnswer || revealAnswers
                  )}
                </div>

                <div className="col-span-6 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {curQ.prompt}
                  </h2>

                  {curQ.type === 'mcq' && curQ.options ? (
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
                            className={`min-h-[50px] px-6 rounded-full text-xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="text-lg font-bold text-slate-700">
                          1. Pick the day with LESS wastage:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {CANTEEN_DAYS.map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => {
                                if (qStatus === 'correct') return;
                                setPairLessDay(d.id);
                                setQStatus('idle');
                              }}
                              className={`min-h-[46px] px-5 rounded-full text-lg font-bold transition-colors cursor-pointer ${
                                pairLessDay === d.id
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white/90 text-slate-800 shadow-sm'
                              }`}
                            >
                              {d.day}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-lg font-bold text-slate-700">
                          2. Pick the day with MORE wastage:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {CANTEEN_DAYS.map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => {
                                if (qStatus === 'correct') return;
                                setPairMoreDay(d.id);
                                setQStatus('idle');
                              }}
                              className={`min-h-[46px] px-5 rounded-full text-lg font-bold transition-colors cursor-pointer ${
                                pairMoreDay === d.id
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-white/90 text-slate-800 shadow-sm'
                              }`}
                            >
                              {d.day}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-2xl font-bold text-slate-900 pt-1">
                        {pairLessDay
                          ? CANTEEN_DAYS.find((d) => d.id === pairLessDay)?.day
                          : '_____'}{' '}
                        day had less food wastage than{' '}
                        {pairMoreDay
                          ? CANTEEN_DAYS.find((d) => d.id === pairMoreDay)?.day
                          : '_____'}{' '}
                        day.
                      </p>
                    </div>
                  )}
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
            ? 'Look closely at the notice board: 13 kg wasted could have fed 25 people!'
            : slide === 2
            ? activeDay
              ? `${activeDay.day} (${activeDay.food}): ${activeDay.kg} kg wasted — tap another bar to check!`
              : 'Tap any colored bar (Mon–Fri) to trace its exact kilograms on the scale!'
            : slide === 3
            ? plateLitDays < 5
              ? `So far: ${litKgSum} kg × 3 = ${litKgSum * 3} children. Click to add the next day!`
              : 'All 30 kg × 3 = 90 children could have eaten from the wasted food!'
            : qFeedback ??
              'Tap any bar on the left to trace its kg height, pick your answer, and click Check!'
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
