import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowRight } from 'lucide-react';
import {
  LessonStage,
  LessonTopBar,
  QuestionHeader,
  OpenIntroCanvas,
  BottomActionDock,
} from '../ui/LessonKit';
import { useAppContext } from '../../context/AppContext';

interface MyActivity {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
}

const MY_ACTIVITIES: MyActivity[] = [
  { id: 'sleep', label: 'Sleeping', shortLabel: 'Sleep', color: '#2563eb' },
  { id: 'school', label: 'Time in school', shortLabel: 'School', color: '#059669' },
  { id: 'study', label: 'Studying', shortLabel: 'Study', color: '#d97706' },
  { id: 'eat', label: 'Eating', shortLabel: 'Eat', color: '#ec4899' },
  { id: 'play', label: 'Playing', shortLabel: 'Play', color: '#7c3aed' },
  { id: 'other', label: 'Other activities', shortLabel: 'Other', color: '#0891b2' },
];

const ZERO_HOURS: Record<string, number> = {
  sleep: 0,
  school: 0,
  study: 0,
  eat: 0,
  play: 0,
  other: 0,
};

const INTRO_PREVIEW_HOURS: Record<string, number> = {
  sleep: 8,
  school: 6,
  study: 3,
  eat: 2,
  play: 3,
  other: 2,
};

const formatHrs = (n: number) => `${n} hour${n === 1 ? '' : 's'}`;

const buildHourOptions = (target: number): string[] => {
  const picks = new Set<number>([target]);
  for (const offset of [-2, -1, 1, 2, 3, 4]) {
    if (picks.size >= 4) break;
    const cand = target + offset;
    if (cand >= 0 && cand <= 24) picks.add(cand);
  }
  return Array.from(picks)
    .sort((a, b) => a - b)
    .map(formatHrs);
};

/** Live HTML5 Canvas 24-Hour Wheel Clock visualizing how hours fill 1 full day */
const Clock24Canvas: React.FC<{
  hours: Record<string, number>;
  size?: number;
}> = ({ hours, size = 300 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size * 0.42;
    const innerR = size * 0.23;

    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.fill();

    let angle = -Math.PI / 2;
    const totalSum = MY_ACTIVITIES.reduce((s, a) => s + (hours[a.id] ?? 0), 0);
    const denom = Math.max(24, totalSum);

    MY_ACTIVITIES.forEach((act) => {
      const h = hours[act.id] ?? 0;
      if (h <= 0) return;
      const sweep = (h / denom) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, angle, angle + sweep);
      ctx.arc(cx, cy, innerR, angle + sweep, angle, true);
      ctx.closePath();
      ctx.fillStyle = act.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      angle += sweep;
    });

    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (outerR + 3), cy + Math.sin(a) * (outerR + 3));
      ctx.lineTo(cx + Math.cos(a) * (outerR + 8), cy + Math.sin(a) * (outerR + 8));
      ctx.strokeStyle = i % 6 === 0 ? '#0f172a' : '#94a3b8';
      ctx.lineWidth = i % 6 === 0 ? 2.2 : 1.2;
      ctx.stroke();
    }

    ctx.fillStyle = totalSum === 24 ? '#059669' : totalSum > 24 ? '#e11d48' : '#0f172a';
    ctx.font = 'bold 34px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${totalSum}h`, cx, cy - 8);
    ctx.fillStyle = '#64748b';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillText('of 24 hrs', cx, cy + 18);
  }, [hours, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="select-none"
      aria-label="24-hour routine wheel showing total hours in a day"
    />
  );
};

/**
 * Class 5 · Chapter 15 · Page 5: Day in My Life (Book pp. 183 bottom–184 top).
 * 9 continuous slides:
 * - Slides 1–3: Story Hook, 0-hr + / − Table, Staged Animated Bar Graph Builder
 * - Slides 4–6: Dynamic NCERT Q1–Q3
 * - Slides 7–9: 3 Dynamic Bonus Questions
 */
export const Ch15Page5: React.FC = () => {
  const { nextTopic, prevTopic, revealAnswers } = useAppContext();
  const ACTIVITY_SLIDES = 3;
  const TOTAL_SLIDES = 9;
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [customPlayLabel, setCustomPlayLabel] = useState('Playing');
  const [customOtherLabel, setCustomOtherLabel] = useState('Other activities');

  const activeActivities: MyActivity[] = MY_ACTIVITIES.map((a) =>
    a.id === 'play'
      ? {
          ...a,
          label: customPlayLabel || 'Playing',
          shortLabel: (customPlayLabel || 'Play').slice(0, 10),
        }
      : a.id === 'other'
      ? {
          ...a,
          label: customOtherLabel || 'Other activities',
          shortLabel:
            (customOtherLabel || 'Other') === 'Other activities'
              ? 'Other'
              : customOtherLabel.slice(0, 10),
        }
      : a
  );

  const [hours, setHours] = useState<Record<string, number>>({ ...ZERO_HOURS });

  const [buildStep, setBuildStep] = useState<number>(0);
  const [resetTick, setResetTick] = useState(0);
  const [graphStatus, setGraphStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [graphFeedback, setGraphFeedback] = useState<string | null>(null);

  // Slides 4..9: Individual Dynamic Questions + 3 Bonus Questions
  const [qChoice, setQChoice] = useState<string | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [qSolved, setQSolved] = useState<number[]>([]);
  const [peekBarId, setPeekBarId] = useState<string | null>(null);

  const totalHours = activeActivities.reduce((s, a) => s + (hours[a.id] ?? 0), 0);

  useEffect(() => {
    if (slide !== 3) return;
    setBuildStep(1);
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setBuildStep(2), 750));
    for (let i = 0; i < MY_ACTIVITIES.length; i++) {
      timers.push(window.setTimeout(() => setBuildStep(3 + i), 1500 + i * 650));
    }
    timers.push(
      window.setTimeout(() => setBuildStep(9), 1500 + MY_ACTIVITIES.length * 650 + 350)
    );
    return () => timers.forEach((t) => clearTimeout(t));
  }, [slide, resetTick]);

  const maxVal = Math.max(...activeActivities.map((a) => hours[a.id] ?? 0));
  const minVal = Math.min(...activeActivities.map((a) => hours[a.id] ?? 0));
  const maxNames = activeActivities.filter((a) => hours[a.id] === maxVal).map((a) => a.label);
  const minNames = activeActivities.filter((a) => hours[a.id] === minVal).map((a) => a.label);
  const sleepStudySum = (hours.sleep ?? 0) + (hours.study ?? 0);
  const rangeDiff = maxVal - minVal;

  const dynamicQs = [
    {
      id: 1,
      isBonus: false,
      prompt: '1. According to your Bar Graph, which activity takes the MOST hours?',
      options: activeActivities.map((a) => a.label),
      isCorrect: (picked: string) => maxNames.includes(picked),
      defaultAnswer: maxNames[0],
      hint: `Look for the tallest bar in your graph — its height reaches ${maxVal} hours!`,
      ok: `Correct! ${maxNames.join(' / ')} has the tallest bar (${maxVal} hours)!`,
    },
    {
      id: 2,
      isBonus: false,
      prompt: '2. Which activity takes the FEWEST hours in your bar graph?',
      options: activeActivities.map((a) => a.label),
      isCorrect: (picked: string) => minNames.includes(picked),
      defaultAnswer: minNames[0],
      hint: `Look for the shortest bar in your graph — its height is ${minVal} hours.`,
      ok: `Spot on! ${minNames.join(' / ')} has the shortest bar (${minVal} hours)!`,
    },
    {
      id: 3,
      isBonus: false,
      prompt: '3. How many hours are there altogether in 1 complete day?',
      options: ['12 hours', '20 hours', '24 hours', '30 hours'],
      isCorrect: (picked: string) => picked === '24 hours',
      defaultAnswer: '24 hours',
      hint: 'All 6 bars in a complete daily routine add up to 24 hours!',
      ok: 'Yes! Every full day has 24 hours altogether!',
    },
    {
      id: 4,
      isBonus: true,
      prompt: 'Bonus 1: How many hours in YOUR graph are spent Sleeping and Studying altogether?',
      options: buildHourOptions(sleepStudySum),
      isCorrect: (picked: string) => picked === formatHrs(sleepStudySum),
      defaultAnswer: formatHrs(sleepStudySum),
      hint: `Tap Sleep (${hours.sleep ?? 0}h) and Study (${hours.study ?? 0}h) on the graph, then add them together!`,
      ok: `Great addition! ${hours.sleep ?? 0}h Sleeping + ${hours.study ?? 0}h Studying = ${formatHrs(sleepStudySum)}!`,
    },
    {
      id: 5,
      isBonus: true,
      prompt: 'Bonus 2: What is the difference between your longest activity and shortest activity?',
      options: buildHourOptions(rangeDiff),
      isCorrect: (picked: string) => picked === formatHrs(rangeDiff),
      defaultAnswer: formatHrs(rangeDiff),
      hint: `Subtract the shortest bar (${minVal}h) from the tallest bar (${maxVal}h): ${maxVal} − ${minVal}!`,
      ok: `Right! ${maxVal} hours − ${minVal} hours = ${formatHrs(rangeDiff)} difference!`,
    },
    {
      id: 6,
      isBonus: true,
      prompt: 'Bonus 3: If you sleep 1 hour less tomorrow and give that 1 hour to Studying, what will your total day still equal?',
      options: ['22 hours', '23 hours', '24 hours', '25 hours'],
      isCorrect: (picked: string) => picked === '24 hours',
      defaultAnswer: '24 hours',
      hint: 'Subtracting 1 hour and adding 1 hour keeps the sum of a full day unchanged!',
      ok: 'Brilliant! Moving 1 hour from one activity to another still totals 24 hours in 1 day!',
    },
  ];

  const isQuizSlide = slide > ACTIVITY_SLIDES;
  const qIdx = slide - ACTIVITY_SLIDES - 1;
  const curQ = isQuizSlide ? dynamicQs[qIdx] : dynamicQs[0];

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    if (n > ACTIVITY_SLIDES) {
      const i = n - ACTIVITY_SLIDES - 1;
      const done = qSolved.includes(i);
      setQChoice(done ? dynamicQs[i].defaultAnswer : null);
      setQStatus(done ? 'correct' : 'idle');
      setQFeedback(done ? dynamicQs[i].ok : null);
      setPeekBarId(null);
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (slide === 2) {
      setCustomPlayLabel('Playing');
      setCustomOtherLabel('Other activities');
      setHours({ ...ZERO_HOURS });
      setGraphStatus('idle');
      setGraphFeedback(null);
      setQSolved([]);
    } else if (slide === 3) {
      setGraphStatus('idle');
      setGraphFeedback(null);
      setResetTick((t) => t + 1);
    } else if (isQuizSlide) {
      setQChoice(null);
      setQStatus('idle');
      setQFeedback(null);
      setQSolved((prev) => prev.filter((x) => x !== qIdx));
      setPeekBarId(null);
    }
  };

  const stepHour = (id: string, delta: number) => {
    setHours((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(12, (prev[id] ?? 0) + delta)),
    }));
    setGraphStatus('idle');
    setGraphFeedback(null);
  };

  const checkGraph = () => {
    if (totalHours === 24) {
      setGraphStatus('correct');
      setGraphFeedback('Awesome! Your X-axis, Y-axis, and all 6 bars add up cleanly to 24 hours!');
    } else {
      setGraphStatus('error');
      const diff = 24 - totalHours;
      setGraphFeedback(
        diff > 0
          ? `Your bars add up to ${totalHours} hrs. Use + to add ${diff} more hour${diff > 1 ? 's' : ''} to reach 24!`
          : `Your bars add up to ${totalHours} hrs. Use − to reduce ${-diff} hour${-diff > 1 ? 's' : ''} down to 24!`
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
    if (curQ.isCorrect(qChoice)) {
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
    if (slide === 2 && totalHours === 0) return;
    if (slide === 3) {
      if (buildStep < 9) return;
      if (graphStatus !== 'correct') {
        checkGraph();
        return;
      }
    }
    if (isQuizSlide && qStatus !== 'correct') {
      handleCheckQ();
      return;
    }
    if (slide < TOTAL_SLIDES) goSlide(slide + 1);
    else nextTopic();
  };

  const isCheckMode =
    (slide === 3 && graphStatus !== 'correct') ||
    (isQuizSlide && qStatus !== 'correct');

  const actionDisabled =
    (slide === 2 && totalHours === 0) ||
    (slide === 3 && buildStep < 9) ||
    (isQuizSlide && qStatus !== 'correct' && qChoice === null);

  const actionLabel =
    slide === 1
      ? 'Start Planning from 0'
      : slide === 2
      ? 'Build My Bar Graph'
      : slide === 3 && buildStep < 9
      ? 'Building Graph…'
      : isCheckMode
      ? 'Check'
      : slide === 3
      ? 'Read My Bar Graph'
      : slide < TOTAL_SLIDES
      ? slide < TOTAL_SLIDES - 3
        ? `Next: Question ${qIdx + 2}`
        : `Next: Bonus ${slide - (TOTAL_SLIDES - 3) + 1}`
      : 'Next Page: Index Finger';

  const errorTone =
    (slide === 3 && graphStatus === 'error') || (isQuizSlide && qStatus === 'error');
  const successTone =
    (slide === 2 && totalHours === 24) ||
    (slide === 3 && graphStatus === 'correct') ||
    (isQuizSlide && qStatus === 'correct');

  const getBuildStatusText = () => {
    if (buildStep === 1) return 'Step 1: Drawing the horizontal X-axis (Activities)…';
    if (buildStep === 2) return 'Step 2: Drawing the vertical Y-axis (Number of Hours 0–12)…';
    if (buildStep >= 3 && buildStep <= 8) {
      const idx = buildStep - 3;
      const act = activeActivities[idx];
      return `Plotting ${act.label}: ${hours[act.id] ?? 0} hours moving onto the graph…`;
    }
    return (
      graphFeedback ??
      'Graph built! Check your total, or use − / + to adjust any activity to reach 24 hours.'
    );
  };

  const renderBarGraph = (mode: 'animated-build' | 'read') => {
    const W = 620;
    const H = 392;
    const padL = 68;
    const padR = 24;
    const padT = 26;
    const padB = 96;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxY = 12;
    const yFor = (val: number) => padT + chartH - (val / maxY) * chartH;

    const showXAxis = mode === 'read' || buildStep >= 1;
    const showYAxis = mode === 'read' || buildStep >= 2;
    const barsComplete = mode === 'read' || buildStep >= 9;
    const activeAnimIdx =
      mode === 'animated-build' && buildStep >= 3 && buildStep <= 8 ? buildStep - 3 : -1;
    const peekVal = peekBarId ? hours[peekBarId] ?? 0 : null;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[630px] h-auto select-none">
        {showYAxis && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <rect
              x={padL}
              y={padT}
              width={chartW}
              height={chartH}
              fill="rgba(255,255,255,0.88)"
            />
            {Array.from({ length: activeActivities.length + 1 }, (_, i) => {
              const x = padL + (chartW / activeActivities.length) * i;
              return (
                <line
                  key={`vx-${i}`}
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + chartH}
                  stroke="rgba(148,163,184,0.28)"
                  strokeWidth={1.1}
                />
              );
            })}
            {Array.from({ length: 13 }, (_, v) => {
              const y = yFor(v);
              const isTickLit = mode === 'read' && peekVal === v;
              return (
                <g key={v}>
                  {v > 0 && (
                    <line
                      x1={padL}
                      y1={y}
                      x2={W - padR}
                      y2={y}
                      stroke="rgba(148,163,184,0.34)"
                      strokeWidth={1.1}
                    />
                  )}
                  <text
                    x={padL - 12}
                    y={y + 5}
                    textAnchor="end"
                    fontSize={isTickLit ? '16' : '14'}
                    fontWeight={isTickLit ? '800' : '700'}
                    fill={isTickLit ? '#b45309' : '#334155'}
                  >
                    {v}
                  </text>
                </g>
              );
            })}
          </motion.g>
        )}

        {showXAxis && (
          <g>
            <motion.line
              x1={padL}
              y1={padT + chartH}
              x2={W - padR + 8}
              y2={padT + chartH}
              stroke={buildStep === 1 ? '#2563eb' : '#0f172a'}
              strokeWidth={buildStep === 1 ? 4.5 : 2.8}
              initial={mode === 'animated-build' ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <polygon
              points={`${W - padR + 15},${padT + chartH} ${W - padR + 4},${padT + chartH - 6} ${
                W - padR + 4
              },${padT + chartH + 6}`}
              fill={buildStep === 1 ? '#2563eb' : '#0f172a'}
            />
            <motion.text
              x={padL + chartW / 2}
              y={H - 8}
              textAnchor="middle"
              fontSize="15"
              fontWeight="700"
              fill={buildStep === 1 ? '#2563eb' : '#334155'}
              initial={mode === 'animated-build' ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.25 }}
            >
              Activities
            </motion.text>
          </g>
        )}

        {showYAxis && (
          <g>
            <motion.line
              x1={padL}
              y1={padT + chartH}
              x2={padL}
              y2={padT - 8}
              stroke={buildStep === 2 ? '#059669' : '#0f172a'}
              strokeWidth={buildStep === 2 ? 4.5 : 2.8}
              initial={mode === 'animated-build' ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
            />
            <polygon
              points={`${padL},${padT - 15} ${padL - 6},${padT - 4} ${padL + 6},${padT - 4}`}
              fill={buildStep === 2 ? '#059669' : '#0f172a'}
            />
            <motion.text
              x={20}
              y={padT + chartH / 2}
              transform={`rotate(-90 20 ${padT + chartH / 2})`}
              textAnchor="middle"
              fontSize="15"
              fontWeight="700"
              fill={buildStep === 2 ? '#059669' : '#334155'}
              initial={mode === 'animated-build' ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              Number of Hours
            </motion.text>
          </g>
        )}

        {activeActivities.map((act, idx) => {
          const val = hours[act.id] ?? 0;
          const slotW = chartW / activeActivities.length;
          const cx = padL + slotW * idx + slotW / 2;
          const barW = 48;
          const baseY = padT + chartH;
          const targetTopY = yFor(val);
          const targetBarH = val === 0 ? 0 : baseY - targetTopY;
          const barVisible = mode === 'read' || buildStep >= 3 + idx;
          const isCurrentlyBuilding = activeAnimIdx === idx;
          const isPeeked = mode === 'read' && peekBarId === act.id;

          return (
            <g
              key={act.id}
              onClick={
                mode === 'read'
                  ? () => setPeekBarId((prev) => (prev === act.id ? null : act.id))
                  : undefined
              }
              className={mode === 'read' ? 'cursor-pointer' : undefined}
            >
              {showXAxis && (
                <motion.text
                  x={cx}
                  y={baseY + 24}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={isCurrentlyBuilding ? act.color : '#1e293b'}
                  initial={mode === 'animated-build' ? { opacity: 0, y: 6 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: mode === 'animated-build' ? idx * 0.07 : 0 }}
                >
                  {act.shortLabel}
                </motion.text>
              )}

              {barVisible && val > 0 && (
                <motion.rect
                  x={cx - barW / 2}
                  width={barW}
                  rx={5}
                  fill={act.color}
                  stroke={isCurrentlyBuilding || isPeeked ? '#0f172a' : 'none'}
                  strokeWidth={2.5}
                  initial={mode === 'animated-build' ? { y: baseY, height: 0 } : false}
                  animate={{ y: targetTopY, height: targetBarH }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                />
              )}

              {barVisible &&
                val > 1 &&
                Array.from({ length: val - 1 }, (_, c) => (
                  <line
                    key={c}
                    x1={cx - barW / 2}
                    y1={yFor(c + 1)}
                    x2={cx + barW / 2}
                    y2={yFor(c + 1)}
                    stroke="rgba(255,255,255,0.38)"
                    strokeWidth={1.2}
                  />
                ))}

              {barVisible && (
                <motion.text
                  x={cx}
                  y={targetTopY - 8}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#0f172a"
                  initial={mode === 'animated-build' ? { opacity: 0, x: -30 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  {val}h
                </motion.text>
              )}

              {mode === 'animated-build' && barsComplete && (
                <g>
                  <g onClick={() => stepHour(act.id, -1)} className="cursor-pointer">
                    <circle cx={cx - 17} cy={baseY + 48} r={13} fill="#e2e8f0" />
                    <text
                      x={cx - 17}
                      y={baseY + 53}
                      textAnchor="middle"
                      fontSize="17"
                      fontWeight="800"
                      fill="#0f172a"
                    >
                      −
                    </text>
                  </g>
                  <g onClick={() => stepHour(act.id, 1)} className="cursor-pointer">
                    <circle cx={cx + 17} cy={baseY + 48} r={13} fill="#dbeafe" />
                    <text
                      x={cx + 17}
                      y={baseY + 53}
                      textAnchor="middle"
                      fontSize="17"
                      fontWeight="800"
                      fill="#1d4ed8"
                    >
                      +
                    </text>
                  </g>
                </g>
              )}
            </g>
          );
        })}

        {mode === 'read' && peekBarId && peekVal !== null && (
          <line
            x1={padL}
            y1={yFor(peekVal)}
            x2={W - padR}
            y2={yFor(peekVal)}
            stroke="#d97706"
            strokeWidth={2.5}
            strokeDasharray="6 5"
          />
        )}
      </svg>
    );
  };

  return (
    <LessonStage pageNum={5}>
      <LessonTopBar
        sectionLabel="15.5"
        partLabel="Day in My Life"
        subtitle="My 24-hour routine & bar graph"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          slide === 2
            ? 'All activities start at 0! Tap + to add hours for Sleeping, School, Studying, Eating, Playing, and Other until the ring reaches 24h.'
            : slide === 3
            ? 'Watch the X-axis and Y-axis draw first, then each number from the left fills its bar! Use − or + to make the total equal 24 hours.'
            : curQ.hint
        }
        answer={
          slide === 2 || slide === 3
            ? 'Any 6 numbers adding up to 24 hours (for example: Sleep 8 + School 6 + Study 3 + Eat 2 + Play 3 + Other 2 = 24).'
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
              key="life-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex items-center justify-center"
            >
              <OpenIntroCanvas
                mascotMood="wave"
                mascotWidth={190}
                mascotHeight={210}
                visual={<Clock24Canvas hours={INTRO_PREVIEW_HOURS} size={275} />}
                headline="A Day in My Life"
                body="Record your own 24-hour daily routine starting from 0! Add your hours for sleeping, school, studying, eating, and other activities, then watch your Bar Graph build step by step."
              />
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="life-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                Start from 0! Tap + and − to add how many hours you spend on each activity.
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-5 flex flex-col items-center gap-3">
                  <Clock24Canvas hours={hours} size={295} />
                  <p
                    className={`text-2xl font-bold tabular-nums text-center ${
                      totalHours === 24
                        ? 'text-emerald-700'
                        : totalHours > 24
                        ? 'text-rose-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {totalHours === 0
                      ? 'Tap + on the right to add hours!'
                      : totalHours === 24
                      ? '24 / 24 hours — Complete day ready!'
                      : totalHours < 24
                      ? `${24 - totalHours} hours left to fill 24h`
                      : `${totalHours - 24} hours over 24 — tap − to reduce`}
                  </p>
                </div>

                <div className="col-span-7 space-y-1.5">
                  <div className="grid grid-cols-12 pb-2 border-b-2 border-slate-400/70 text-lg font-bold text-slate-600">
                    <div className="col-span-7">Activity</div>
                    <div className="col-span-5 text-right">No. of Hours (add with − / +)</div>
                  </div>
                  {activeActivities.map((act) => {
                    const val = hours[act.id] ?? 0;
                    const isCustom = act.id === 'play' || act.id === 'other';
                    return (
                      <div
                        key={act.id}
                        className="grid grid-cols-12 items-center py-2 border-b border-slate-300/60"
                      >
                        <div className="col-span-7 flex items-center gap-2.5 text-xl font-bold text-slate-900">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: act.color }}
                          />
                          {isCustom ? (
                            <input
                              type="text"
                              maxLength={18}
                              value={act.id === 'play' ? customPlayLabel : customOtherLabel}
                              onChange={(e) =>
                                act.id === 'play'
                                  ? setCustomPlayLabel(e.target.value)
                                  : setCustomOtherLabel(e.target.value)
                              }
                              aria-label={`Custom activity name (${act.id})`}
                              className="bg-white/80 border border-slate-300/80 rounded-lg px-2.5 py-0.5 text-xl font-bold text-slate-900 w-56 focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            act.label
                          )}
                        </div>
                        <div className="col-span-5 flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => stepHour(act.id, -1)}
                            disabled={val <= 0}
                            className="w-11 h-11 rounded-full bg-white/95 hover:bg-white disabled:opacity-35 text-slate-900 text-2xl font-bold shadow-sm cursor-pointer disabled:cursor-default"
                          >
                            −
                          </button>
                          <span
                            className={`w-16 text-center text-2xl font-bold tabular-nums ${
                              val === 0 ? 'text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {val} hr
                          </span>
                          <button
                            type="button"
                            onClick={() => stepHour(act.id, 1)}
                            disabled={val >= 12}
                            className="w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-35 text-white text-2xl font-bold shadow-sm cursor-pointer disabled:cursor-default"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {slide === 3 && (
            <motion.div
              key="life-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                Watch your Bar Graph build step by step! Adjust − / + if needed, then click Check.
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-6">
                <div className="col-span-5 flex flex-col justify-center gap-2">
                  <div className="text-base font-bold text-slate-600 pb-1 border-b border-slate-300/70 flex items-center justify-between">
                    <span>Your Recorded Hours</span>
                    <span
                      className={`tabular-nums text-lg font-bold ${
                        totalHours === 24 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      Total: {totalHours} / 24h
                    </span>
                  </div>

                  {activeActivities.map((act, idx) => {
                    const val = hours[act.id] ?? 0;
                    const isFlyingNow = buildStep === 3 + idx;
                    const hasPlotted = buildStep > 3 + idx;
                    return (
                      <div
                        key={act.id}
                        style={{
                          backgroundColor: isFlyingNow
                            ? 'rgba(37, 99, 235, 0.14)'
                            : hasPlotted
                            ? 'rgba(255, 255, 255, 0.65)'
                            : 'transparent',
                        }}
                        className="flex items-center justify-between py-2 px-3 rounded-xl border-b border-slate-300/50 transition-colors"
                      >
                        <span className="flex items-center gap-2 text-lg font-bold text-slate-900">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: act.color }}
                          />
                          {act.shortLabel}
                        </span>

                        <div className="flex items-center gap-2.5">
                          {buildStep >= 9 && (
                            <button
                              type="button"
                              onClick={() => stepHour(act.id, -1)}
                              disabled={val <= 0}
                              className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-900 text-lg font-bold cursor-pointer disabled:cursor-default"
                            >
                              −
                            </button>
                          )}

                          <motion.span
                            animate={isFlyingNow ? { x: [0, 26, 0] } : { x: 0 }}
                            transition={{ duration: 0.55 }}
                            className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-lg font-bold tabular-nums text-white"
                            style={{ backgroundColor: act.color }}
                          >
                            {val}h
                            {isFlyingNow && <ArrowRight size={15} />}
                          </motion.span>

                          {buildStep >= 9 && (
                            <button
                              type="button"
                              onClick={() => stepHour(act.id, 1)}
                              disabled={val >= 12}
                              className="w-8 h-8 rounded-full bg-blue-100 hover:bg-blue-200 disabled:opacity-35 text-blue-800 text-lg font-bold cursor-pointer disabled:cursor-default"
                            >
                              +
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="col-span-7 flex justify-center">
                  {renderBarGraph('animated-build')}
                </div>
              </div>
            </motion.div>
          )}

          {/* SLIDES 4..9: Individual Dynamic NCERT Questions + 3 Bonus Questions */}
          {isQuizSlide && (
            <motion.div
              key={`life-q-${curQ.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Read YOUR own Bar Graph ({qIdx + 1} of {dynamicQs.length}) — tap any bar to trace its height!
                </QuestionHeader>
                {curQ.isBonus && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold shrink-0">
                    Bonus Challenge
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7 flex justify-center">
                  {renderBarGraph('read')}
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-5">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {curQ.prompt}
                  </h2>

                  <div className="flex flex-wrap gap-2.5">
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
                          className={`min-h-[48px] px-6 rounded-full text-xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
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
        mascotMood={errorTone ? 'curious' : successTone ? 'happy' : 'thinking'}
        tone={errorTone ? 'error' : successTone ? 'success' : 'neutral'}
        feedback={
          slide === 1
            ? 'Start from 0, fill your own daily hours with + and −, and watch your Bar Graph draw!'
            : slide === 2
            ? totalHours === 0
              ? 'All rows start at 0 hr! Tap + to add your daily hours, then click "Build My Bar Graph".'
              : totalHours === 24
              ? '24 hours reached! Click "Build My Bar Graph" to watch it draw step by step!'
              : `Currently ${totalHours} hours added (a full day is 24 hrs) — keep adding or click Build!`
            : slide === 3
            ? getBuildStatusText()
            : qFeedback ?? 'Read your Bar Graph on the left, pick an answer, and click Check!'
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
