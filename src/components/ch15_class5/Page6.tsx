import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Scissors } from 'lucide-react';
import {
  LessonStage,
  LessonTopBar,
  QuestionHeader,
  OpenIntroCanvas,
  BottomActionDock,
} from '../ui/LessonKit';
import { useAppContext } from '../../context/AppContext';
import fingerHandImg from '../../assets/images/ch15_finger_hand.png';

interface FriendStrip {
  id: string;
  name: string;
  cm: number;
  color: string;
  paperTint: string;
}

const INITIAL_FRIENDS: FriendStrip[] = [
  { id: 'me', name: 'Mine', cm: 7, color: '#2563eb', paperTint: '#93c5fd' },
  { id: 'meera', name: 'Meera', cm: 8, color: '#059669', paperTint: '#6ee7b7' },
  { id: 'aarav', name: 'Aarav', cm: 5, color: '#d97706', paperTint: '#fcd34d' },
  { id: 'rohan', name: 'Rohan', cm: 9, color: '#e11d48', paperTint: '#fda4af' },
  { id: 'kavya', name: 'Kavya', cm: 6, color: '#7c3aed', paperTint: '#c4b5fd' },
];

/**
 * Interactive HTML5 Canvas Paper-Strip Tear & Cut Lab (Book p. 184)
 */
const FingerCutCanvas: React.FC<{
  targetCm: number;
  isCut: boolean;
  onToggleCut: () => void;
}> = ({ targetCm, isCut, onToggleCut }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tearAnimRef = useRef(isCut ? 1 : 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 470;
    const H = 355;
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    let raf = 0;
    const draw = () => {
      const targetAnim = isCut ? 1 : 0;
      tearAnimRef.current += (targetAnim - tearAnimRef.current) * 0.14;
      if (Math.abs(targetAnim - tearAnimRef.current) < 0.005) {
        tearAnimRef.current = targetAnim;
      }
      const p = tearAnimRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const baseY = 278;
      const pxPerCm = 22.5;
      const tipY = baseY - targetCm * pxPerCm;
      const fullStripTop = baseY - 11 * pxPerCm;

      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(22, baseY - 10.6 * pxPerCm, 54, 11.2 * pxPerCm, 7);
      ctx.fill();
      ctx.stroke();

      for (let cm = 0; cm <= 10; cm++) {
        const y = baseY - cm * pxPerCm;
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(60, y);
        ctx.lineTo(76, y);
        ctx.stroke();

        ctx.fillStyle = '#451a03';
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${cm}`, 54, y);
      }

      ctx.fillStyle = '#fed7aa';
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(114, baseY - 4, 92, 66, [18, 18, 22, 22]);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(106, baseY + 18, 14, 24, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      [152, 174, 194].forEach((kx, k) => {
        ctx.beginPath();
        ctx.roundRect(kx, baseY + 2, 19, 26 - k * 2, 8);
        ctx.fill();
        ctx.stroke();
      });

      ctx.beginPath();
      ctx.roundRect(116, tipY, 34, targetCm * pxPerCm + 10, [17, 17, 6, 6]);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff1f2';
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(123, tipY + 5, 20, 16, [9, 9, 4, 4]);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(122, baseY - targetCm * pxPerCm * 0.45);
      ctx.lineTo(144, baseY - targetCm * pxPerCm * 0.45);
      ctx.stroke();

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(82, baseY);
      ctx.lineTo(360, baseY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#334155';
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('0 cm base crease', 322, baseY + 14);

      const stripX = 248;
      const stripW = 54;

      ctx.fillStyle = p > 0.5 ? '#3b82f6' : '#bfdbfe';
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(stripX, tipY, stripW, targetCm * pxPerCm, [2, 2, 4, 4]);
      ctx.fill();
      ctx.stroke();

      const extraH = tipY - fullStripTop;
      if (extraH > 2 && p < 0.99) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.15, 1 - p * 0.85);
        ctx.translate(p * 34, -p * 26);
        ctx.rotate(p * 0.16);
        ctx.fillStyle = '#dbeafe';
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(stripX, fullStripTop, stripW, extraH, [4, 4, 1, 1]);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1e40af';
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        if (extraH > 22) {
          ctx.fillText('extra', stripX + stripW / 2, fullStripTop + extraH / 2);
        }
        ctx.restore();
      }

      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(82, tipY);
      ctx.lineTo(324, tipY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#be123c';
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        isCut ? `Cut: ${targetCm} cm!` : `Tear here (${targetCm} cm)`,
        328,
        tipY
      );

      if (Math.abs(targetAnim - tearAnimRef.current) >= 0.005) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [targetCm, isCut]);

  return (
    <canvas
      ref={canvasRef}
      onClick={onToggleCut}
      style={{ width: 470, height: 355 }}
      className="max-w-full select-none cursor-pointer"
      title="Click anywhere on the canvas to tear or reset the extra paper strip!"
      aria-label="Interactive hand and paper strip beside a centimeter ruler"
    />
  );
};

const buildCmOptions = (targetCm: number): string[] => {
  const base = [4, 5, 6, 7, 8, 9, 10];
  const picks = new Set<number>([targetCm]);
  for (const offset of [-2, -1, 1, 2, 3, -3]) {
    if (picks.size >= 4) break;
    const cand = targetCm + offset;
    if (base.includes(cand)) picks.add(cand);
  }
  return Array.from(picks)
    .sort((a, b) => a - b)
    .map((n) => `${n} cm`);
};

const buildDiffCmOptions = (diffCm: number): string[] => {
  const picks = new Set<number>([diffCm]);
  for (const offset of [-2, -1, 1, 2, 3, 4]) {
    if (picks.size >= 4) break;
    const cand = diffCm + offset;
    if (cand >= 0 && cand <= 10) picks.add(cand);
  }
  return Array.from(picks)
    .sort((a, b) => a - b)
    .map((n) => `${n} cm`);
};

/**
 * Class 5 · Chapter 15 · Page 6: Whose Index Finger is Longer? (Book pp. 184 bottom–185 top).
 * 10 continuous slides:
 * - Slides 1–3: Hook, Finger Tear Lab, Paste 5 Strips onto 1 cm Grid
 * - Slides 4–7: 4 NCERT Questions (Q1–Q4)
 * - Slides 8–10: 3 Bonus Questions
 */
export const Ch15Page6: React.FC = () => {
  const { nextTopic, prevTopic, revealAnswers } = useAppContext();
  const ACTIVITY_SLIDES = 3;
  const TOTAL_SLIDES = 10;
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [myCm, setMyCm] = useState(7);
  const [isCut, setIsCut] = useState(false);

  const [pastedIds, setPastedIds] = useState<string[]>([]);
  const [friendNames, setFriendNames] = useState<Record<string, string>>({
    meera: 'Meera',
    aarav: 'Aarav',
    rohan: 'Rohan',
    kavya: 'Kavya',
  });
  const [inspectId, setInspectId] = useState<string | null>(null);

  // Slides 4..10: Individual Questions + 3 Bonus Questions
  const [qChoice, setQChoice] = useState<string | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [qSolved, setQSolved] = useState<number[]>([]);
  const [peekStripId, setPeekStripId] = useState<string | null>(null);

  const friends: FriendStrip[] = INITIAL_FRIENDS.map((f) =>
    f.id === 'me'
      ? { ...f, cm: myCm }
      : { ...f, name: friendNames[f.id]?.trim() || f.name }
  );

  const maxCm = Math.max(...friends.map((f) => f.cm));
  const minCm = Math.min(...friends.map((f) => f.cm));
  const longestNames = friends.filter((f) => f.cm === maxCm).map((f) => f.name);
  const shortestNames = friends.filter((f) => f.cm === minCm).map((f) => f.name);
  const diffCm = maxCm - minCm;
  const uniqueDesc = Array.from(new Set(friends.map((f) => f.cm))).sort((a, b) => b - a);
  const secondCm = uniqueDesc[1] ?? uniqueDesc[0];
  const secondNames = friends.filter((f) => f.cm === secondCm).map((f) => f.name);

  const fingerQs = [
    {
      id: 1,
      isBonus: false,
      prompt: '1. Whose index finger is the longest?',
      options: friends.map((f) => f.name),
      isCorrect: (ans: string) => longestNames.includes(ans),
      defaultAnswer: longestNames[0],
      focusIds: friends.filter((f) => f.cm === maxCm).map((f) => f.id),
      hint: `Look for the tallest pasted paper strip on the graph — tap it to trace its height to ${maxCm} cm!`,
      ok: `Correct! ${longestNames.join(' / ')} has the longest index finger (${maxCm} cm)!`,
    },
    {
      id: 2,
      isBonus: false,
      prompt: '2. The length of the longest index finger is _____ cm.',
      options: buildCmOptions(maxCm),
      isCorrect: (ans: string) => ans === `${maxCm} cm`,
      defaultAnswer: `${maxCm} cm`,
      focusIds: friends.filter((f) => f.cm === maxCm).map((f) => f.id),
      hint: 'Tap the tallest paper strip on the left and trace the dashed line straight across to the cm scale!',
      ok: `Spot on! The longest index finger measures ${maxCm} cm!`,
    },
    {
      id: 3,
      isBonus: false,
      prompt: '3. The smallest index finger is _____ cm long.',
      options: buildCmOptions(minCm),
      isCorrect: (ans: string) => ans === `${minCm} cm`,
      defaultAnswer: `${minCm} cm`,
      focusIds: friends.filter((f) => f.cm === minCm).map((f) => f.id),
      hint: 'Tap the shortest paper strip on the left and read its exact number on the vertical cm scale!',
      ok: `Yes! The smallest index finger is ${minCm} cm long!`,
    },
    {
      id: 4,
      isBonus: false,
      prompt: '4. It belongs to _____.',
      options: friends.map((f) => f.name),
      isCorrect: (ans: string) => shortestNames.includes(ans),
      defaultAnswer: shortestNames[0],
      focusIds: friends.filter((f) => f.cm === minCm).map((f) => f.id),
      hint: `Look right underneath the shortest strip (${minCm} cm) to read your friend’s name!`,
      ok: `Right! The shortest index finger (${minCm} cm) belongs to ${shortestNames.join(' / ')}!`,
    },
    {
      id: 5,
      isBonus: true,
      prompt: 'Bonus 1: How much longer is the longest index finger than the shortest index finger?',
      options: buildDiffCmOptions(diffCm),
      isCorrect: (ans: string) => ans === `${diffCm} cm`,
      defaultAnswer: `${diffCm} cm`,
      focusIds: friends.filter((f) => f.cm === maxCm || f.cm === minCm).map((f) => f.id),
      hint: `Subtract the shortest strip (${minCm} cm) from the tallest strip (${maxCm} cm): ${maxCm} − ${minCm}!`,
      ok: `Awesome! ${maxCm} cm − ${minCm} cm = ${diffCm} cm longer!`,
    },
    {
      id: 6,
      isBonus: true,
      prompt: 'Bonus 2: Whose index finger is the SECOND longest in your graph?',
      options: friends.map((f) => f.name),
      isCorrect: (ans: string) => secondNames.includes(ans),
      defaultAnswer: secondNames[0],
      focusIds: friends.filter((f) => f.cm === secondCm).map((f) => f.id),
      hint: `Look just below the tallest bar (${maxCm} cm) — find the next tallest strip reaching ${secondCm} cm!`,
      ok: `Spot on! ${secondNames.join(' / ')} has the second longest strip (${secondCm} cm)!`,
    },
    {
      id: 7,
      isBonus: true,
      prompt: 'Bonus 3: Why must all 5 friends’ paper strips have the exact same width?',
      options: [
        'So heights compare fairly on the graph',
        'So the paper strips look colorful',
        'Because rulers only measure wide paper',
      ],
      isCorrect: (ans: string) => ans === 'So heights compare fairly on the graph',
      defaultAnswer: 'So heights compare fairly on the graph',
      focusIds: friends.map((f) => f.id),
      hint: 'In any Bar Graph, every bar keeps the same width so only height shows the measurement!',
      ok: 'Exactly right! Same width ensures every strip compares height fairly on the graph!',
    },
  ];

  const isQuizSlide = slide > ACTIVITY_SLIDES;
  const qIdx = slide - ACTIVITY_SLIDES - 1;
  const curQ = isQuizSlide ? fingerQs[qIdx] : fingerQs[0];

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    if (n > ACTIVITY_SLIDES) {
      const i = n - ACTIVITY_SLIDES - 1;
      const done = qSolved.includes(i);
      setQChoice(done ? fingerQs[i].defaultAnswer : null);
      setQStatus(done ? 'correct' : 'idle');
      setQFeedback(done ? fingerQs[i].ok : null);
      setPeekStripId(null);
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (slide === 2) {
      setMyCm(7);
      setIsCut(false);
      setQSolved([]);
    } else if (slide === 3) {
      setPastedIds([]);
      setInspectId(null);
      setFriendNames({
        meera: 'Meera',
        aarav: 'Aarav',
        rohan: 'Rohan',
        kavya: 'Kavya',
      });
    } else if (isQuizSlide) {
      setQChoice(null);
      setQStatus('idle');
      setQFeedback(null);
      setQSolved((prev) => prev.filter((x) => x !== qIdx));
      setPeekStripId(null);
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
    if (slide === 2 && !isCut) {
      setIsCut(true);
      return;
    }
    if (slide === 3 && pastedIds.length < friends.length) {
      const nxtFriend = friends.find((f) => !pastedIds.includes(f.id));
      if (nxtFriend) {
        setPastedIds((prev) => [...prev, nxtFriend.id]);
        setInspectId(nxtFriend.id);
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

  const nextUnpasted = friends.find((f) => !pastedIds.includes(f.id));
  const isCheckMode = isQuizSlide && qStatus !== 'correct';
  const actionDisabled = isQuizSlide && qStatus !== 'correct' && qChoice === null;

  const actionLabel =
    slide === 1
      ? 'Cut My Paper Strip'
      : slide === 2 && !isCut
      ? 'Tear Extra Strip'
      : slide === 3 && nextUnpasted
      ? `Paste ${nextUnpasted.name}’s Strip`
      : isCheckMode
      ? 'Check'
      : slide < TOTAL_SLIDES
      ? isQuizSlide && slide < TOTAL_SLIDES - 3
        ? `Next: Question ${qIdx + 2}`
        : isQuizSlide && slide >= TOTAL_SLIDES - 3
        ? `Next: Bonus ${slide - (TOTAL_SLIDES - 3) + 1}`
        : 'Next'
      : 'Next Page: School Canteen';

  const renderStripBarGraph = (
    highlightIds: string[] | null,
    interactivePaste: boolean,
    revealAllLabels: boolean
  ) => {
    const W = 600;
    const H = 376;
    const padL = 66;
    const padR = 22;
    const padT = 26;
    const padB = 56;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxY = 10;
    const yFor = (cm: number) => padT + chartH - (cm / maxY) * chartH;

    const activeLaserId = interactivePaste
      ? inspectId
      : peekStripId ?? (qStatus !== 'idle' && highlightIds?.[0] ? highlightIds[0] : null);
    const activeLaserStrip = friends.find((f) => f.id === activeLaserId) ?? null;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[610px] h-auto select-none">
        <rect x={padL} y={padT} width={chartW} height={chartH} fill="#ecfeff" />

        {Array.from({ length: 21 }, (_, i) => {
          const x = padL + (chartW / 20) * i;
          return (
            <line
              key={`vx-${i}`}
              x1={x}
              y1={padT}
              x2={x}
              y2={padT + chartH}
              stroke="rgba(14,116,144,0.18)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          );
        })}

        {Array.from({ length: 11 }, (_, cm) => {
          const y = yFor(cm);
          const tickLit = activeLaserStrip?.cm === cm;
          return (
            <g key={cm}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={cm === 0 ? '#0f172a' : 'rgba(14,116,144,0.28)'}
                strokeWidth={cm === 0 ? 2.6 : 1.1}
                strokeDasharray={cm === 0 ? undefined : '4 3'}
              />
              <line
                x1={padL - 5}
                y1={y}
                x2={padL + 5}
                y2={y}
                stroke="#0f172a"
                strokeWidth={1.8}
              />
              <text
                x={padL - 12}
                y={y + 5}
                textAnchor="end"
                fontSize={tickLit ? '17' : '15'}
                fontWeight={tickLit ? '800' : '700'}
                fill={tickLit ? '#be123c' : '#334155'}
              >
                {cm}
              </text>
            </g>
          );
        })}

        <line x1={22} y1={yFor(0)} x2={22} y2={yFor(1)} stroke="#0f172a" strokeWidth={1.6} />
        <line x1={18} y1={yFor(0)} x2={26} y2={yFor(0)} stroke="#0f172a" strokeWidth={1.6} />
        <line x1={18} y1={yFor(1)} x2={26} y2={yFor(1)} stroke="#0f172a" strokeWidth={1.6} />
        <text
          x={14}
          y={(yFor(0) + yFor(1)) / 2}
          transform={`rotate(-90 14 ${(yFor(0) + yFor(1)) / 2})`}
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="#0f172a"
        >
          1 cm
        </text>

        <line
          x1={padL}
          y1={padT - 8}
          x2={padL}
          y2={padT + chartH}
          stroke="#0f172a"
          strokeWidth={2.6}
        />
        <polygon
          points={`${padL},${padT - 15} ${padL - 6},${padT - 4} ${padL + 6},${padT - 4}`}
          fill="#0f172a"
        />

        <line
          x1={padL}
          y1={padT + chartH}
          x2={W - padR + 8}
          y2={padT + chartH}
          stroke="#0f172a"
          strokeWidth={2.6}
        />
        <polygon
          points={`${W - padR + 15},${padT + chartH} ${W - padR + 4},${padT + chartH - 6} ${
            W - padR + 4
          },${padT + chartH + 6}`}
          fill="#0f172a"
        />

        {friends.map((f, idx) => {
          const slotW = chartW / friends.length;
          const cx = padL + slotW * idx + slotW / 2;
          const isPasted = !interactivePaste || pastedIds.includes(f.id);
          const barW = 50;
          const baseY = padT + chartH;
          const topY = yFor(f.cm);
          const barH = baseY - topY;
          const dimmed =
            highlightIds !== null && highlightIds.length > 0 && !highlightIds.includes(f.id);
          const isSelected = activeLaserId === f.id;
          const showTopCm = revealAllLabels || (interactivePaste && isSelected);

          return (
            <g
              key={f.id}
              onClick={() => {
                if (interactivePaste) {
                  if (!isPasted) {
                    setPastedIds((prev) => [...prev, f.id]);
                    setInspectId(f.id);
                  } else {
                    setInspectId((prev) => (prev === f.id ? null : f.id));
                  }
                } else {
                  setPeekStripId((prev) => (prev === f.id ? null : f.id));
                }
              }}
              className="cursor-pointer"
              opacity={dimmed ? 0.28 : 1}
            >
              {isPasted ? (
                <motion.g
                  initial={interactivePaste ? { opacity: 0, y: -26 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  <rect
                    x={cx - barW / 2}
                    y={topY}
                    width={barW}
                    height={barH}
                    rx={3}
                    fill={f.paperTint}
                    stroke={isSelected ? '#0f172a' : f.color}
                    strokeWidth={isSelected ? 3 : 2.2}
                  />
                  {Array.from({ length: f.cm }, (_, k) => (
                    <line
                      key={k}
                      x1={cx - barW / 2}
                      y1={yFor(k + 1)}
                      x2={cx - barW / 2 + 12}
                      y2={yFor(k + 1)}
                      stroke={f.color}
                      strokeWidth={1.3}
                    />
                  ))}
                  {showTopCm && (
                    <text
                      x={cx}
                      y={topY - 8}
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="800"
                      fill={f.color}
                    >
                      {f.cm} cm
                    </text>
                  )}
                </motion.g>
              ) : (
                <g>
                  <rect
                    x={cx - barW / 2}
                    y={baseY - 46}
                    width={barW}
                    height={46}
                    rx={4}
                    fill="rgba(255,255,255,0.75)"
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    strokeWidth={1.6}
                  />
                  <text
                    x={cx}
                    y={baseY - 19}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#64748b"
                  >
                    Paste
                  </text>
                </g>
              )}

              <rect
                x={cx - 42}
                y={baseY + 10}
                width={84}
                height={30}
                rx={6}
                fill="#bae6fd"
                stroke="#0284c7"
                strokeWidth={1.3}
              />
              <text
                x={cx}
                y={baseY + 30}
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill="#0f172a"
              >
                {f.name}
              </text>
            </g>
          );
        })}

        {activeLaserStrip && (!interactivePaste || pastedIds.includes(activeLaserStrip.id)) && (
          <line
            x1={padL}
            y1={yFor(activeLaserStrip.cm)}
            x2={W - padR}
            y2={yFor(activeLaserStrip.cm)}
            stroke="#e11d48"
            strokeWidth={2.4}
            strokeDasharray="6 5"
          />
        )}
      </svg>
    );
  };

  return (
    <LessonStage pageNum={6}>
      <LessonTopBar
        sectionLabel="15.6"
        partLabel="Whose Index Finger is Longer?"
        subtitle="Tear waste paper strips & build a cm Bar Graph"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          slide === 2
            ? 'Put the bottom of the paper strip right at the 0 cm base crease of your index finger, then tear off the extra paper above the fingertip!'
            : slide === 3
            ? 'All paper strips must have the SAME width! Paste them on the 0 cm baseline, then tap any strip to read its centimetres on the left.'
            : curQ.hint
        }
        answer={
          slide === 2
            ? `Your torn paper strip is ${myCm} cm long.`
            : slide === 3
            ? friends.map((f) => `${f.name}: ${f.cm} cm`).join(' · ')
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
              key="finger-1"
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
                    src={fingerHandImg}
                    alt="Measuring index finger length with a paper strip"
                    className="w-[330px] h-auto object-contain select-none"
                  />
                }
                headline="Whose Index Finger is Longer?"
                body="Cut waste paper strips of the same width! Place one strip along your index finger, tear off the extra strip above your fingertip, and paste 5 strips along a line to create a real Bar Graph."
              />
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="finger-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                Set your index finger length, then tear off the extra paper strip above the fingertip!
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-6 flex justify-center">
                  <FingerCutCanvas
                    targetCm={myCm}
                    isCut={isCut}
                    onToggleCut={() => setIsCut((c) => !c)}
                  />
                </div>

                <div className="col-span-6 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 tabular-nums">
                    My Index Finger = <span className="text-blue-700">{myCm} cm</span>
                  </h2>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMyCm((v) => Math.max(4, v - 1));
                        setIsCut(false);
                      }}
                      disabled={myCm <= 4}
                      className="min-h-[48px] px-6 rounded-full bg-white/95 hover:bg-white disabled:opacity-40 text-slate-900 text-2xl font-bold shadow-sm cursor-pointer disabled:cursor-default"
                    >
                      − 1 cm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMyCm((v) => Math.min(10, v + 1));
                        setIsCut(false);
                      }}
                      disabled={myCm >= 10}
                      className="min-h-[48px] px-6 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-2xl font-bold shadow-sm cursor-pointer disabled:cursor-default"
                    >
                      + 1 cm
                    </button>
                  </div>

                  <p className="text-xl text-slate-700 leading-relaxed">
                    Line up the bottom at <span className="font-bold text-slate-900">0 cm</span> and make sure every strip has the{' '}
                    <span className="font-bold text-slate-900">same width</span>.
                  </p>

                  <div>
                    <button
                      type="button"
                      onClick={() => setIsCut((c) => !c)}
                      className="min-h-[50px] px-7 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xl font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Scissors size={20} />
                      <span>{isCut ? 'Restore Extra Paper' : 'Tear Extra Strip at Fingertip'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {slide === 3 && (
            <motion.div
              key="finger-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <QuestionHeader>
                Paste all 5 paper strips along the 0 cm line! Tap each strip on the right or on the grid.
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7 flex justify-center">
                  {renderStripBarGraph(null, true, false)}
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-3">
                  <div className="text-xl font-bold text-slate-700 pb-1 border-b border-slate-300/70">
                    Cut Paper Strips ({pastedIds.length} / {friends.length} pasted)
                  </div>

                  {friends.map((f) => {
                    const pasted = pastedIds.includes(f.id);
                    const isEditable = f.id !== 'me';
                    return (
                      <div
                        key={f.id}
                        style={{
                          backgroundColor: pasted
                            ? 'rgba(255,255,255,0.85)'
                            : 'rgba(255,255,255,0.45)',
                        }}
                        className="flex items-center justify-between gap-3 py-2.5 px-4 rounded-xl border-b border-slate-300/60"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="h-4 rounded-sm border inline-block shrink-0"
                            style={{
                              width: `${f.cm * 8}px`,
                              backgroundColor: f.paperTint,
                              borderColor: f.color,
                            }}
                          />
                          {isEditable ? (
                            <input
                              type="text"
                              maxLength={10}
                              value={friendNames[f.id]}
                              onChange={(e) =>
                                setFriendNames((prev) => ({ ...prev, [f.id]: e.target.value }))
                              }
                              aria-label={`Friend name (${f.id})`}
                              className="bg-white/90 border border-slate-300/80 rounded-lg px-2 py-0.5 text-lg font-bold text-slate-900 w-28 focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <span className="text-xl font-bold text-slate-900">{f.name}</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (!pasted) {
                              setPastedIds((prev) => [...prev, f.id]);
                              setInspectId(f.id);
                            } else {
                              setInspectId((prev) => (prev === f.id ? null : f.id));
                            }
                          }}
                          className={`min-h-[38px] px-4 rounded-full text-base font-bold transition-colors cursor-pointer tabular-nums ${
                            pasted
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          {pasted ? 'Pasted · Measure' : 'Paste Strip'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* SLIDES 4..10: Individual NCERT Questions + 3 Bonus Questions */}
          {isQuizSlide && (
            <motion.div
              key={`finger-q-${curQ.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3 px-2"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Read the pasted paper strips ({qIdx + 1} of {fingerQs.length}) — tap any strip to trace its cm!
                </QuestionHeader>
                {curQ.isBonus && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold shrink-0">
                    Bonus Challenge
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8">
                <div className="col-span-7 flex justify-center">
                  {renderStripBarGraph(
                    qStatus !== 'idle' ? curQ.focusIds : null,
                    false,
                    qStatus === 'correct' || showAnswer || revealAnswers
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
                          className={`min-h-[50px] px-6 rounded-full text-xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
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
            ? 'Measure fingers with simple waste paper strips — no fancy tool needed!'
            : slide === 2
            ? isCut
              ? `Great tear! Your paper strip is ${myCm} cm long. Now let’s paste all 5 friends’ strips!`
              : 'Adjust your index finger length and click "Tear Extra Strip"!'
            : slide === 3
            ? nextUnpasted
              ? `Paste ${nextUnpasted.name}’s paper strip onto the 0–10 cm grid (or tap any pasted strip to measure it)!`
              : inspectId
              ? `${friends.find((f) => f.id === inspectId)?.name}’s strip reaches ${
                  friends.find((f) => f.id === inspectId)?.cm
                } cm on the grid!`
              : 'All 5 paper strips pasted! Tap any strip to measure it, or click Next.'
            : qFeedback ??
              'Tap any paper strip on the left to trace its cm mark, pick your answer, and click Check!'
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
