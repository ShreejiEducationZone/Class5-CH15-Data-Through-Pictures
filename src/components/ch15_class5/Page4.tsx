import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Box } from 'lucide-react';
import {
  LessonStage,
  LessonTopBar,
  QuestionHeader,
  OpenIntroCanvas,
  BottomActionDock,
} from '../ui/LessonKit';
import { useAppContext } from '../../context/AppContext';
import sheelaPointImg from '../../assets/images/ch15_sheela_point.png';
import { RoutineBarGraph3D, RoutineBar3DItem } from './ThreeCharts3D';

interface RoutineActivity extends RoutineBar3DItem {
  ramanLabel: string;
  shortLabel: string;
}

const ACTIVITIES: RoutineActivity[] = [
  {
    id: 'sleep',
    label: 'Sleeping',
    ramanLabel: 'Time spent sleeping',
    shortLabel: 'Sleeping',
    ramanHrs: 9,
    sheelaHrs: 8,
    color: '#2563eb',
  },
  {
    id: 'school',
    label: 'Time in school',
    ramanLabel: 'Time in school',
    shortLabel: 'School',
    ramanHrs: 6,
    sheelaHrs: 7,
    color: '#059669',
  },
  {
    id: 'study',
    label: 'Studying',
    ramanLabel: 'Time spent studying',
    shortLabel: 'Studying',
    ramanHrs: 2,
    sheelaHrs: 4,
    color: '#d97706',
  },
  {
    id: 'play',
    label: 'Eating and playing',
    ramanLabel: 'Time spent eating and playing',
    shortLabel: 'Eat & Play',
    ramanHrs: 6,
    sheelaHrs: 3,
    color: '#7c3aed',
  },
  {
    id: 'other',
    label: 'Other activities',
    ramanLabel: 'Other activities',
    shortLabel: 'Other',
    ramanHrs: 1,
    sheelaHrs: 2,
    color: '#e11d48',
  },
];

const GRAPH_PARTS = [
  {
    id: 'vertical' as const,
    title: '1. Vertical Line (Number of Hours)',
    desc: 'Numbers go straight up (0, 1, 2 … 10) to measure how many hours!',
    color: '#2563eb',
  },
  {
    id: 'horizontal' as const,
    title: '2. Horizontal Base (Activities)',
    desc: 'Each daily activity sits cleanly along the bottom line.',
    color: '#059669',
  },
  {
    id: 'bars' as const,
    title: '3. Vertical Bars (Height = Time)',
    desc: 'Tap any orange bar! Its top lines up straight across to the hours on the left.',
    color: '#d97706',
  },
];

interface RoutineQuizItem {
  id: number;
  isBonus?: boolean;
  prompt: string;
  options: string[];
  correct: string;
  focusId: string | null;
  hint: string;
  ok: string;
}

const DIFF_Q: RoutineQuizItem = {
  id: 0,
  prompt: 'How is Sheela’s recording different from Raman’s recording?',
  options: [
    'Raman drew separate 1-hour tiles; Sheela used vertical bars on a number scale',
    'Raman used solid bars; Sheela drew 24 separate picture squares',
    'Both recorded their days in the exact same way',
  ],
  correct: 'Raman drew separate 1-hour tiles; Sheela used vertical bars on a number scale',
  focusId: null,
  hint: 'In Raman’s table you count 1-hour tiles one by one. In Sheela’s Bar Graph, one vertical bar reaches the number directly!',
  ok: 'Exactly right! Raman made a pictograph with 1-hour tiles, while Sheela made a Bar Graph with solid vertical bars and a number scale!',
};

const ROUTINE_QS: RoutineQuizItem[] = [
  {
    id: 1,
    prompt: '1. Whose daily routine shows more time spent on sleeping?',
    options: ['Raman', 'Sheela', 'Both spend the same'],
    correct: 'Raman',
    focusId: 'sleep',
    hint: 'Look at the Sleeping bars on the left: trace blue (Raman) and orange (Sheela) across to the vertical scale!',
    ok: 'Correct! Raman sleeps for 9 hours, which is 1 hour more than Sheela (8 hours).',
  },
  {
    id: 2,
    prompt: '2. Who spends more hours in school?',
    options: ['Raman', 'Sheela', 'Both spend the same'],
    correct: 'Sheela',
    focusId: 'school',
    hint: 'Trace the top of both School bars across to the vertical number line: blue reaches 6, orange reaches 7!',
    ok: 'Yes! Sheela spends 7 hours in school, while Raman spends 6 hours.',
  },
  {
    id: 3,
    prompt: '3. How many more hours does Sheela spend studying compared to Raman?',
    options: ['1 hour', '2 hours', '3 hours', '4 hours'],
    correct: '2 hours',
    focusId: 'study',
    hint: 'Find Studying on the bottom line: Sheela reaches 4 hours and Raman reaches 2 hours. Subtract 4 − 2!',
    ok: 'Spot on! Sheela (4 hours) − Raman (2 hours) = 2 more hours of studying!',
  },
  {
    id: 4,
    prompt: '4. Is there any activity on which they spend the same amount of time?',
    options: [
      'Yes — Sleeping',
      'Yes — Studying',
      'No — all five activities are different',
    ],
    correct: 'No — all five activities are different',
    focusId: null,
    hint: 'Compare every pair of bars side by side: none of the blue and orange bars are the same height!',
    ok: 'Right! Sleep (9 vs 8), School (6 vs 7), Study (2 vs 4), Eat & Play (6 vs 3), Other (1 vs 2) — all five are different!',
  },
  {
    id: 5,
    prompt: '5. Based on their data, whose routine do you think is more balanced? Why?',
    options: [
      'Sheela — healthy 8 hrs sleep and 4 hrs study',
      'Raman — 2 hrs study and 6 hrs eat & play',
      'Both have the exact same balance',
    ],
    correct: 'Sheela — healthy 8 hrs sleep and 4 hrs study',
    focusId: null,
    hint: 'A balanced student routine gives healthy sleep (8 hrs), steady school & study time (7 + 4 hrs), plus rest and play (3 + 2 hrs)!',
    ok: 'Great reasoning! Sheela balances 8 hrs sleep, 7 hrs school, 4 hrs study, and 3 hrs eating & playing!',
  },
  {
    id: 6,
    isBonus: true,
    prompt: 'Bonus 1: How many hours altogether do Raman and Sheela each spend in 1 full day?',
    options: ['12 hours', '18 hours', '24 hours', '48 hours'],
    correct: '24 hours',
    focusId: null,
    hint: 'Add all 5 activities for Sheela (8 + 7 + 4 + 3 + 2) or for Raman (9 + 6 + 2 + 6 + 1)!',
    ok: 'Spot on! Both Raman and Sheela recorded all 24 hours of a full day!',
  },
  {
    id: 7,
    isBonus: true,
    prompt: 'Bonus 2: How many MORE hours does Raman spend eating and playing than Sheela?',
    options: ['1 hour', '2 hours', '3 hours', '6 hours'],
    correct: '3 hours',
    focusId: 'play',
    hint: 'Tap the Eat & Play bars! Blue (Raman) reaches 6 hours and orange (Sheela) reaches 3 hours.',
    ok: 'Correct! 6 hours (Raman) − 3 hours (Sheela) = 3 more hours!',
  },
  {
    id: 8,
    isBonus: true,
    prompt: 'Bonus 3: In Sheela’s routine, which activity takes the LEAST amount of time?',
    options: ['Sleeping', 'Studying', 'Eating and playing', 'Other activities'],
    correct: 'Other activities',
    focusId: 'other',
    hint: 'Look for the shortest orange bar (Sheela) across the bottom axis!',
    ok: 'Yes! Other activities takes only 2 hours — the shortest orange bar in Sheela’s graph!',
  },
];

/** Single 1-hour blue rounded tile matching Raman's table in NCERT Book p. 182 */
const HourTileIcon: React.FC<{
  size?: number;
  active?: boolean;
  onClick?: () => void;
  title?: string;
}> = ({ size = 28, active = false, onClick, title }) => {
  const inner = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className="select-none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="26"
        height="26"
        rx="7"
        fill={active ? '#2563eb' : '#93c5fd'}
        stroke="#1e3a8a"
        strokeWidth="2.4"
      />
      <rect
        x="7"
        y="6.5"
        width="14"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.4)"
      />
    </svg>
  );

  if (!onClick) return inner;
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="inline-flex items-center justify-center cursor-pointer transition-opacity hover:opacity-85"
    >
      {inner}
    </button>
  );
};

const TextbookGridBarGraph: React.FC<{
  mode: 'sheela' | 'compare';
  focusPart?: 'vertical' | 'horizontal' | 'bars' | null;
  selectedActId: string | null;
  onSelectAct?: (id: string) => void;
  revealNumbers?: boolean;
}> = ({
  mode,
  focusPart = null,
  selectedActId,
  onSelectAct,
  revealNumbers = false,
}) => {
  const W = 620;
  const H = 380;
  const padL = 72;
  const padR = 26;
  const padT = 26;
  const padB = 78;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxY = 10;
  const yFor = (val: number) => padT + chartH - (val / maxY) * chartH;

  const selectedItem = ACTIVITIES.find((a) => a.id === selectedActId) ?? null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[620px] h-auto select-none">
      <rect
        x={padL}
        y={padT}
        width={chartW}
        height={chartH}
        fill="rgba(255,255,255,0.88)"
      />

      {Array.from({ length: ACTIVITIES.length + 1 }, (_, i) => {
        const x = padL + (chartW / ACTIVITIES.length) * i;
        return (
          <line
            key={`vx-${i}`}
            x1={x}
            y1={padT}
            x2={x}
            y2={padT + chartH}
            stroke="rgba(100,116,139,0.28)"
            strokeWidth={1.2}
          />
        );
      })}

      {Array.from({ length: 11 }, (_, v) => {
        const y = yFor(v);
        const isHighlightedTick =
          selectedItem &&
          ((mode === 'sheela' && selectedItem.sheelaHrs === v) ||
            (mode === 'compare' &&
              (selectedItem.ramanHrs === v || selectedItem.sheelaHrs === v)));
        return (
          <g key={v}>
            <line
              x1={padL}
              y1={y}
              x2={W - padR}
              y2={y}
              stroke={v === 0 ? '#0f172a' : 'rgba(100,116,139,0.3)'}
              strokeWidth={v === 0 ? 2.8 : 1.2}
            />
            <text
              x={padL - 14}
              y={y + 5}
              textAnchor="end"
              fontSize={isHighlightedTick ? '17' : '15'}
              fontWeight={isHighlightedTick || focusPart === 'vertical' ? '800' : '700'}
              fill={
                isHighlightedTick
                  ? '#b45309'
                  : focusPart === 'vertical'
                  ? '#2563eb'
                  : '#334155'
              }
            >
              {v}
            </text>
          </g>
        );
      })}

      <line
        x1={padL}
        y1={padT - 8}
        x2={padL}
        y2={padT + chartH}
        stroke={focusPart === 'vertical' ? '#2563eb' : '#0f172a'}
        strokeWidth={focusPart === 'vertical' ? 4.5 : 2.8}
      />
      <polygon
        points={`${padL},${padT - 15} ${padL - 6},${padT - 4} ${padL + 6},${padT - 4}`}
        fill={focusPart === 'vertical' ? '#2563eb' : '#0f172a'}
      />
      <text
        x={22}
        y={padT + chartH / 2}
        transform={`rotate(-90 22 ${padT + chartH / 2})`}
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill={focusPart === 'vertical' ? '#2563eb' : '#334155'}
      >
        Number of Hours
      </text>

      <line
        x1={padL}
        y1={padT + chartH}
        x2={W - padR + 8}
        y2={padT + chartH}
        stroke={focusPart === 'horizontal' ? '#059669' : '#0f172a'}
        strokeWidth={focusPart === 'horizontal' ? 4.5 : 2.8}
      />
      <polygon
        points={`${W - padR + 15},${padT + chartH} ${W - padR + 4},${padT + chartH - 6} ${
          W - padR + 4
        },${padT + chartH + 6}`}
        fill={focusPart === 'horizontal' ? '#059669' : '#0f172a'}
      />
      <text
        x={padL + chartW / 2}
        y={H - 12}
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill={focusPart === 'horizontal' ? '#059669' : '#334155'}
      >
        Activities
      </text>

      {ACTIVITIES.map((act, idx) => {
        const slotW = chartW / ACTIVITIES.length;
        const cx = padL + slotW * idx + slotW / 2;
        const isSelected = selectedActId === act.id;
        const dimmed = selectedActId !== null && !isSelected;

        if (mode === 'sheela') {
          const barW = 54;
          const topY = yFor(act.sheelaHrs);
          const barH = padT + chartH - topY;
          const showLabel = revealNumbers || isSelected;
          return (
            <g
              key={act.id}
              onClick={() => onSelectAct?.(act.id)}
              className={onSelectAct ? 'cursor-pointer' : undefined}
              opacity={dimmed ? 0.35 : 1}
            >
              <rect
                x={cx - barW / 2}
                y={topY}
                width={barW}
                height={barH}
                fill="#f59e0b"
                stroke={focusPart === 'bars' || isSelected ? '#0f172a' : '#b45309'}
                strokeWidth={focusPart === 'bars' || isSelected ? 2.6 : 1.6}
              />
              {Array.from({ length: act.sheelaHrs }, (_, b) => {
                const lineY = yFor(b);
                if (b === 0) return null;
                return (
                  <line
                    key={b}
                    x1={cx - barW / 2}
                    y1={lineY}
                    x2={cx + barW / 2}
                    y2={lineY}
                    stroke="rgba(120,53,15,0.35)"
                    strokeWidth={1.2}
                  />
                );
              })}
              {showLabel && (
                <text
                  x={cx}
                  y={topY - 8}
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="800"
                  fill="#b45309"
                >
                  {act.sheelaHrs}
                </text>
              )}
              <text
                x={cx}
                y={padT + chartH + 26}
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={focusPart === 'horizontal' ? '#059669' : '#1e293b'}
              >
                {act.shortLabel}
              </text>
            </g>
          );
        }

        const subW = 30;
        const rTop = yFor(act.ramanHrs);
        const sTop = yFor(act.sheelaHrs);
        const rH = padT + chartH - rTop;
        const sH = padT + chartH - sTop;
        const showNums = revealNumbers;
        return (
          <g
            key={act.id}
            onClick={() => onSelectAct?.(act.id)}
            className={onSelectAct ? 'cursor-pointer' : undefined}
            opacity={dimmed ? 0.3 : 1}
          >
            <rect
              x={cx - subW - 3}
              y={rTop}
              width={subW}
              height={rH}
              fill="#3b82f6"
              stroke={isSelected ? '#1e3a8a' : '#1d4ed8'}
              strokeWidth={isSelected ? 2.2 : 1.4}
            />
            {showNums && (
              <text
                x={cx - subW / 2 - 3}
                y={rTop - 7}
                textAnchor="middle"
                fontSize="15"
                fontWeight="800"
                fill="#1d4ed8"
              >
                {act.ramanHrs}
              </text>
            )}

            <rect
              x={cx + 3}
              y={sTop}
              width={subW}
              height={sH}
              fill="#f59e0b"
              stroke={isSelected ? '#78350f' : '#b45309'}
              strokeWidth={isSelected ? 2.2 : 1.4}
            />
            {showNums && (
              <text
                x={cx + subW / 2 + 3}
                y={sTop - 7}
                textAnchor="middle"
                fontSize="15"
                fontWeight="800"
                fill="#b45309"
              >
                {act.sheelaHrs}
              </text>
            )}

            <text
              x={cx}
              y={padT + chartH + 26}
              textAnchor="middle"
              fontSize="15"
              fontWeight="700"
              fill="#1e293b"
            >
              {act.shortLabel}
            </text>
          </g>
        );
      })}

      {selectedItem && mode === 'sheela' && (
        <line
          x1={padL}
          y1={yFor(selectedItem.sheelaHrs)}
          x2={W - padR}
          y2={yFor(selectedItem.sheelaHrs)}
          stroke="#d97706"
          strokeWidth={2.5}
          strokeDasharray="6 5"
        />
      )}
      {selectedItem && mode === 'compare' && (
        <>
          <line
            x1={padL}
            y1={yFor(selectedItem.ramanHrs)}
            x2={W - padR}
            y2={yFor(selectedItem.ramanHrs)}
            stroke="#2563eb"
            strokeWidth={2.2}
            strokeDasharray="6 5"
          />
          <line
            x1={padL}
            y1={yFor(selectedItem.sheelaHrs)}
            x2={W - padR}
            y2={yFor(selectedItem.sheelaHrs)}
            stroke="#d97706"
            strokeWidth={2.2}
            strokeDasharray="6 5"
          />
        </>
      )}
    </svg>
  );
};

/**
 * Class 5 · Chapter 15 · Page 4: Recording a Day — Pictograph to Bar Graph (Book pp. 182–183).
 * 12 continuous slides:
 * - Slides 1–4: Hook, Raman's 1-hr Tiles, Sheela's Bar Graph & 3 Parts, 3D Morph + Difference Check
 * - Slides 5–9: 5 NCERT Questions (Q1–Q5)
 * - Slides 10–12: 3 Bonus Questions
 */
export const Ch15Page4: React.FC = () => {
  const { nextTopic, prevTopic, revealAnswers } = useAppContext();
  const ACTIVITY_SLIDES = 4;
  const TOTAL_SLIDES = ACTIVITY_SLIDES + ROUTINE_QS.length; // 12
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2: Raman's Table interactive tile tapping + 24-hr total check
  const [ramanTapRow, setRamanTapRow] = useState<string | null>(null);
  const [ramanTapCount, setRamanTapCount] = useState(0);
  const [ramanSolvedRows, setRamanSolvedRows] = useState<string[]>([]);
  const [ramanTotalChoice, setRamanTotalChoice] = useState<string | null>(null);
  const [ramanTotalStatus, setRamanTotalStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [ramanFeedback, setRamanFeedback] = useState<string | null>(null);

  // Slide 3: Anatomy of Sheela's Bar Graph
  const [partIdx, setPartIdx] = useState(0);
  const [laserActId, setLaserActId] = useState<string | null>('sleep');

  // Slide 4: 3D Morph + "How is Sheela's recording different from Raman's?"
  const [graphMode3D, setGraphMode3D] = useState<'raman' | 'sheela' | 'compare'>('raman');
  const [activeAct3D, setActiveAct3D] = useState<string | null>(null);
  const [diffChoice, setDiffChoice] = useState<string | null>(null);
  const [diffStatus, setDiffStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [diffFeedback, setDiffFeedback] = useState<string | null>(null);

  // Slides 5..12: Individual Compare Questions + 3 Bonus Questions
  const [qChoice, setQChoice] = useState<string | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [qSolved, setQSolved] = useState<number[]>([]);
  const [peekBarId, setPeekBarId] = useState<string | null>(null);

  const isQuizSlide = slide > ACTIVITY_SLIDES;
  const qIdx = slide - ACTIVITY_SLIDES - 1;
  const curPart = GRAPH_PARTS[partIdx];
  const curQ = isQuizSlide ? ROUTINE_QS[qIdx] : ROUTINE_QS[0];

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    if (n > ACTIVITY_SLIDES) {
      const i = n - ACTIVITY_SLIDES - 1;
      const done = qSolved.includes(i);
      setQChoice(done ? ROUTINE_QS[i].correct : null);
      setQStatus(done ? 'correct' : 'idle');
      setQFeedback(done ? ROUTINE_QS[i].ok : null);
      setPeekBarId(null);
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (slide === 2) {
      setRamanTapRow(null);
      setRamanTapCount(0);
      setRamanSolvedRows([]);
      setRamanTotalChoice(null);
      setRamanTotalStatus('idle');
      setRamanFeedback(null);
    } else if (slide === 3) {
      setPartIdx(0);
      setLaserActId('sleep');
    } else if (slide === 4) {
      setGraphMode3D('raman');
      setActiveAct3D(null);
      setDiffChoice(null);
      setDiffStatus('idle');
      setDiffFeedback(null);
    } else if (isQuizSlide) {
      setQChoice(null);
      setQStatus('idle');
      setQFeedback(null);
      setQSolved((prev) => prev.filter((x) => x !== qIdx));
      setPeekBarId(null);
    }
  };

  const handleTapRamanTile = (actId: string, tileIndex: number, maxHrs: number) => {
    setRamanTapRow(actId);
    setRamanTapCount(tileIndex + 1);
    if (tileIndex + 1 === maxHrs) {
      setRamanSolvedRows((prev) => (prev.includes(actId) ? prev : [...prev, actId]));
    }
  };

  const handleCheckRamanTotal = () => {
    if (!ramanTotalChoice) return;
    if (ramanTotalChoice === '24 hours') {
      setRamanTotalStatus('correct');
      setRamanSolvedRows(ACTIVITIES.map((a) => a.id));
      setRamanFeedback('Spot on! 9 + 6 + 2 + 6 + 1 = 24 hours — Raman’s entire day!');
    } else {
      setRamanTotalStatus('error');
      setRamanFeedback(
        'Tap the last tile in each row to reveal all 5 counts, then add them up (9 + 6 + 2 + 6 + 1)!'
      );
    }
  };

  const handleCheckDiff = () => {
    if (!diffChoice) return;
    if (diffChoice === DIFF_Q.correct) {
      setDiffStatus('correct');
      setGraphMode3D('sheela');
      setDiffFeedback(DIFF_Q.ok);
    } else {
      setDiffStatus('error');
      setDiffFeedback(DIFF_Q.hint);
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
      setQSolved((prev) => (prev.includes(qIdx) ? prev : [...prev, qIdx]));
      setQFeedback(curQ.ok);
    } else {
      setQStatus('error');
      setQFeedback(curQ.hint);
    }
  };

  const handlePreviousAction = () => {
    if (slide === 3 && partIdx > 0) {
      setPartIdx((i) => i - 1);
      return;
    }
    if (slide > 1) goSlide(slide - 1);
    else prevTopic();
  };

  const handlePrimaryAction = () => {
    if (slide === 2 && ramanTotalStatus !== 'correct') {
      handleCheckRamanTotal();
      return;
    }
    if (slide === 3 && partIdx < GRAPH_PARTS.length - 1) {
      setPartIdx((i) => i + 1);
      return;
    }
    if (slide === 4 && diffStatus !== 'correct') {
      handleCheckDiff();
      return;
    }
    if (isQuizSlide && qStatus !== 'correct') {
      handleCheckQ();
      return;
    }
    if (slide < TOTAL_SLIDES) goSlide(slide + 1);
    else nextTopic();
  };

  const isCheckMode =
    (slide === 2 && ramanTotalStatus !== 'correct') ||
    (slide === 4 && diffStatus !== 'correct') ||
    (isQuizSlide && qStatus !== 'correct');

  const actionDisabled =
    (slide === 2 && ramanTotalStatus !== 'correct' && ramanTotalChoice === null) ||
    (slide === 4 && diffStatus !== 'correct' && diffChoice === null) ||
    (isQuizSlide && qStatus !== 'correct' && qChoice === null);

  const actionLabel =
    slide === 1
      ? 'Start with Raman’s Table'
      : slide === 2 && ramanTotalStatus !== 'correct'
      ? 'Check'
      : slide === 2
      ? 'Meet Sheela’s Bar Graph'
      : slide === 3 && partIdx < GRAPH_PARTS.length - 1
      ? `Next Part (${partIdx + 2}/3)`
      : slide === 3
      ? 'Compare Pictograph vs Bar Graph'
      : slide === 4 && diffStatus !== 'correct'
      ? 'Check'
      : slide === 4
      ? 'Answer Textbook Questions'
      : isCheckMode
      ? 'Check'
      : slide < TOTAL_SLIDES
      ? slide < TOTAL_SLIDES - 3
        ? `Next: Question ${qIdx + 2}`
        : `Next: Bonus ${slide - (TOTAL_SLIDES - 3) + 1}`
      : 'Next Page: Day in My Life';

  const isErrorTone =
    (slide === 2 && ramanTotalStatus === 'error') ||
    (slide === 4 && diffStatus === 'error') ||
    (isQuizSlide && qStatus === 'error');

  const isSuccessTone =
    (slide === 2 && ramanTotalStatus === 'correct') ||
    (slide === 4 && diffStatus === 'correct') ||
    (isQuizSlide && qStatus === 'correct');

  const activeCompareFocus = peekBarId ?? curQ.focusId;

  return (
    <LessonStage pageNum={4}>
      <LessonTopBar
        sectionLabel="15.4"
        partLabel="Recording a Day"
        subtitle="From 1-hour tiles to a Bar Graph"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          slide === 2
            ? 'Each blue rounded tile = 1 hour! Tap tiles across each row to count Sleeping, School, Studying, Eat & Play, and Other.'
            : slide === 3
            ? 'In Sheela’s Bar Graph, every grid square = 1 hour! Tap any orange bar to trace its top straight to the left scale.'
            : slide === 4
            ? DIFF_Q.hint
            : curQ.hint
        }
        answer={
          slide === 2
            ? 'Raman: Sleep 9, School 6, Study 2, Eat & Play 6, Other 1 → Total = 24 hours.'
            : slide === 3
            ? 'Sheela: Sleep 8, School 7, Study 4, Eat & Play 3, Other 2 → Total = 24 hours.'
            : slide === 4
            ? 'Raman drew 1-hour picture tiles; Sheela used vertical bars measured on a number scale.'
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
              key="day-1"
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
                  <img
                    src={sheelaPointImg}
                    alt="Sheela pointing to her vertical bar graph"
                    className="w-[340px] h-auto object-contain select-none"
                  />
                }
                headline="Recording a Day"
                body="One day Raman and Sheela decided to record how they spent their 24 hours. Raman drew 1-hour picture tiles, while Sheela drew vertical bars — a Bar Graph!"
              />
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="day-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                First, look at Raman’s daily routine! Tap the blue tiles in each row to count his hours.
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7">
                  <div className="rounded-2xl overflow-hidden border-2 border-slate-700 bg-white/95 shadow-sm">
                    <div className="grid grid-cols-12 bg-[#f3a6a6] border-b-2 border-slate-700">
                      <div className="col-span-5 py-2.5 px-4 border-r-2 border-slate-700 flex items-center justify-center text-xl font-bold text-slate-900">
                        Activities
                      </div>
                      <div className="col-span-7 py-2.5 px-4 flex items-center justify-center gap-2 text-xl font-bold text-slate-900">
                        <span>No. of Hours (</span>
                        <HourTileIcon size={24} active />
                        <span>= 1 hour)</span>
                      </div>
                    </div>

                    {ACTIVITIES.map((act, rIdx) => {
                      const rowSolved =
                        ramanSolvedRows.includes(act.id) || ramanTotalStatus === 'correct';
                      const activeCount =
                        ramanTapRow === act.id ? ramanTapCount : rowSolved ? act.ramanHrs : 0;

                      return (
                        <div
                          key={act.id}
                          className={`grid grid-cols-12 items-center ${
                            rIdx < ACTIVITIES.length - 1 ? 'border-b-2 border-slate-700' : ''
                          }`}
                        >
                          <div className="col-span-5 py-3 px-4 bg-[#cbe3db]/85 border-r-2 border-slate-700 text-lg font-bold text-slate-900 leading-snug">
                            {act.ramanLabel}
                          </div>
                          <div className="col-span-7 py-2.5 px-4 flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {Array.from({ length: act.ramanHrs }, (_, i) => (
                                <HourTileIcon
                                  key={i}
                                  size={28}
                                  active={i < activeCount}
                                  onClick={() => handleTapRamanTile(act.id, i, act.ramanHrs)}
                                  title={`Tap to count ${i + 1} hr`}
                                />
                              ))}
                            </div>
                            <span className="text-lg font-bold tabular-nums shrink-0 text-blue-700 min-w-[54px] text-right">
                              {activeCount > 0 ? `${activeCount} hr${activeCount > 1 ? 's' : ''}` : ''}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    How many hours in all did Raman record for his full day?
                  </h2>

                  <div className="flex flex-wrap gap-3">
                    {['18 hours', '20 hours', '24 hours', '28 hours'].map((opt) => {
                      const picked = ramanTotalChoice === opt;
                      const styleCls = picked
                        ? ramanTotalStatus === 'correct'
                          ? 'bg-emerald-600 text-white'
                          : ramanTotalStatus === 'error'
                          ? 'bg-rose-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-900 hover:bg-white shadow-sm';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (ramanTotalStatus === 'correct') return;
                            setRamanTotalChoice(opt);
                            if (ramanTotalStatus === 'error') {
                              setRamanTotalStatus('idle');
                              setRamanFeedback(null);
                            }
                          }}
                          className={`min-h-[52px] px-6 rounded-full text-xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {ramanTotalStatus === 'correct' && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-2xl font-bold text-emerald-700 tabular-nums leading-snug"
                    >
                      9 + 6 + 2 + 6 + 1 = 24 hours (1 full day)!
                    </motion.p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {slide === 3 && (
            <motion.div
              key="day-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                Sheela turned the 1-hour boxes into tall vertical bars! Tap any orange bar to trace its height.
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7 flex justify-center">
                  <TextbookGridBarGraph
                    mode="sheela"
                    focusPart={curPart.id}
                    selectedActId={laserActId}
                    onSelectAct={(id) => {
                      setPartIdx(2);
                      setLaserActId(id);
                    }}
                  />
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-3.5">
                  {GRAPH_PARTS.map((p, idx) => {
                    const active = idx === partIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPartIdx(idx)}
                        style={{
                          backgroundColor: active ? 'rgba(255,255,255,0.92)' : 'transparent',
                        }}
                        className="w-full text-left py-3 px-4 rounded-xl border-b border-slate-300/60 transition-colors cursor-pointer"
                      >
                        <div className="text-2xl font-bold" style={{ color: p.color }}>
                          {p.title}
                        </div>
                        <p className="text-xl text-slate-700 mt-1 leading-snug">{p.desc}</p>
                      </button>
                    );
                  })}

                  {laserActId && (
                    <p className="text-xl font-bold text-slate-900 px-2 pt-1 tabular-nums">
                      Selected bar: {ACTIVITIES.find((a) => a.id === laserActId)?.label} ={' '}
                      <span className="text-amber-700">
                        {ACTIVITIES.find((a) => a.id === laserActId)?.sheelaHrs} hours
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {slide === 4 && (
            <motion.div
              key="day-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                Compare Raman and Sheela’s charts in 3D, then answer the textbook question!
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-6">
                <div className="col-span-7 flex flex-col items-center">
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pb-1">
                    {(
                      [
                        { id: 'raman', label: 'Raman (1 tile = 1 hr)' },
                        { id: 'sheela', label: 'Sheela (Bar Graph)' },
                        { id: 'compare', label: 'Compare Both' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setGraphMode3D(m.id)}
                        className={`min-h-[42px] px-4 rounded-full text-base font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                          graphMode3D === m.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                        }`}
                      >
                        <Box size={16} />
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <RoutineBarGraph3D
                    items={ACTIVITIES}
                    mode={graphMode3D}
                    activeId={activeAct3D}
                    width={600}
                    height={315}
                  />

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {ACTIVITIES.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setActiveAct3D((prev) => (prev === a.id ? null : a.id))}
                        className={`px-3.5 py-1.5 rounded-full text-base font-bold transition-colors cursor-pointer ${
                          activeAct3D === a.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-white/80 text-slate-800 hover:bg-white'
                        }`}
                      >
                        {a.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-4 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {DIFF_Q.prompt}
                  </h2>

                  <div className="flex flex-col gap-3">
                    {DIFF_Q.options.map((opt) => {
                      const picked = diffChoice === opt;
                      const styleCls = picked
                        ? diffStatus === 'correct'
                          ? 'bg-emerald-600 text-white'
                          : diffStatus === 'error'
                          ? 'bg-rose-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-900 hover:bg-white shadow-sm';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (diffStatus === 'correct') return;
                            setDiffChoice(opt);
                            if (diffStatus === 'error') {
                              setDiffStatus('idle');
                              setDiffFeedback(null);
                            }
                          }}
                          className={`min-h-[54px] py-2.5 px-5 rounded-2xl text-left text-xl font-bold transition-colors cursor-pointer leading-snug ${styleCls}`}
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

          {/* SLIDES 5..12: Individual NCERT Questions + 3 Bonus Questions */}
          {isQuizSlide && (
            <motion.div
              key={`day-q-${curQ.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Observe Raman and Sheela’s routines ({qIdx + 1} of {ROUTINE_QS.length}) — tap any bars to trace to the scale!
                </QuestionHeader>
                <div className="flex items-center gap-4 text-lg font-bold shrink-0">
                  {curQ.isBonus && (
                    <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold">
                      Bonus Challenge
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-blue-700">
                    <span className="w-4 h-4 rounded-sm bg-blue-500 inline-block" /> Raman
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <span className="w-4 h-4 rounded-sm bg-amber-500 inline-block" /> Sheela
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7 flex justify-center">
                  <TextbookGridBarGraph
                    mode="compare"
                    selectedActId={activeCompareFocus}
                    onSelectAct={(id) => setPeekBarId((prev) => (prev === id ? null : id))}
                    revealNumbers={qStatus === 'correct' || showAnswer || revealAnswers}
                  />
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {curQ.prompt}
                  </h2>

                  <div className="flex flex-col gap-3">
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
                          className={`min-h-[52px] py-2 px-6 rounded-full text-left text-xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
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
        mascotMood={isErrorTone ? 'curious' : isSuccessTone ? 'happy' : 'thinking'}
        tone={isErrorTone ? 'error' : isSuccessTone ? 'success' : 'neutral'}
        feedback={
          slide === 1
            ? 'First see how Raman drew his day, then see Sheela’s smart new Bar Graph!'
            : slide === 2
            ? ramanFeedback ??
              'Tap the blue tiles in each row to count Raman’s hours, pick his full-day total, and click Check!'
            : slide === 3
            ? `${curPart.title}: ${curPart.desc}`
            : slide === 4
            ? diffFeedback ??
              'Switch between Raman and Sheela in 3D, then answer how Sheela’s method is different!'
            : qFeedback ??
              'Trace the bars across to the vertical scale on the left, pick your answer, and click Check!'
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
