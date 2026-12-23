import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Eye } from 'lucide-react';
import {
  LessonStage,
  LessonTopBar,
  QuestionHeader,
  OpenIntroCanvas,
  BottomActionDock,
} from '../ui/LessonKit';
import { useAppContext } from '../../context/AppContext';
import reportersImg from '../../assets/images/ch15_tv_reporters.png';
import watchingTvImg from '../../assets/images/ch15_kids_watching_tv.png';

type TvGroupId = 'half' | 'one' | 'oneHalf' | 'two' | 'moreTwo';

interface TvGroupDef {
  id: TvGroupId;
  tableLabel: string;
  bubbleText: string;
  count: number;
  color: string;
  bgTint: string;
}

const TV_GROUPS: TvGroupDef[] = [
  {
    id: 'half',
    tableLabel: '½ hour',
    bubbleText: '½ hr',
    count: 9,
    color: '#d97706',
    bgTint: 'rgba(217, 119, 6, 0.14)',
  },
  {
    id: 'one',
    tableLabel: '1 hour',
    bubbleText: '1 hr',
    count: 13,
    color: '#2563eb',
    bgTint: 'rgba(37, 99, 235, 0.13)',
  },
  {
    id: 'oneHalf',
    tableLabel: '1½ hour',
    bubbleText: '1½ hr',
    count: 7,
    color: '#059669',
    bgTint: 'rgba(5, 150, 105, 0.13)',
  },
  {
    id: 'two',
    tableLabel: '2 hours',
    bubbleText: '2 hr',
    count: 3,
    color: '#7c3aed',
    bgTint: 'rgba(124, 58, 237, 0.13)',
  },
  {
    id: 'moreTwo',
    tableLabel: 'More than 2 hours',
    bubbleText: '2½ hr',
    count: 3,
    color: '#e11d48',
    bgTint: 'rgba(225, 29, 72, 0.13)',
  },
];

// All 35 responses from the NCERT notebook illustration (9 + 13 + 7 + 3 + 3 = 35)
const NOTEBOOK_FRIENDS: { id: number; group: TvGroupId; hair: string; tilt: number }[] = [
  { id: 1, group: 'one', hair: '#451a03', tilt: -3 },
  { id: 2, group: 'oneHalf', hair: '#1e293b', tilt: 2 },
  { id: 3, group: 'one', hair: '#78350f', tilt: -2 },
  { id: 4, group: 'two', hair: '#334155', tilt: 3 },
  { id: 5, group: 'half', hair: '#451a03', tilt: -1 },
  { id: 6, group: 'moreTwo', hair: '#1e293b', tilt: 2 },
  { id: 7, group: 'oneHalf', hair: '#78350f', tilt: -3 },
  { id: 8, group: 'one', hair: '#451a03', tilt: 2 },
  { id: 9, group: 'half', hair: '#1e293b', tilt: -2 },
  { id: 10, group: 'one', hair: '#334155', tilt: 3 },
  { id: 11, group: 'half', hair: '#78350f', tilt: -2 },
  { id: 12, group: 'two', hair: '#451a03', tilt: 1 },
  { id: 13, group: 'half', hair: '#1e293b', tilt: -3 },
  { id: 14, group: 'oneHalf', hair: '#78350f', tilt: 2 },
  { id: 15, group: 'oneHalf', hair: '#334155', tilt: -2 },
  { id: 16, group: 'half', hair: '#451a03', tilt: 3 },
  { id: 17, group: 'one', hair: '#1e293b', tilt: -1 },
  { id: 18, group: 'oneHalf', hair: '#78350f', tilt: 2 },
  { id: 19, group: 'one', hair: '#451a03', tilt: -3 },
  { id: 20, group: 'one', hair: '#334155', tilt: 2 },
  { id: 21, group: 'one', hair: '#1e293b', tilt: -2 },
  { id: 22, group: 'one', hair: '#78350f', tilt: 3 },
  { id: 23, group: 'half', hair: '#451a03', tilt: -1 },
  { id: 24, group: 'one', hair: '#1e293b', tilt: 2 },
  { id: 25, group: 'moreTwo', hair: '#334155', tilt: -3 },
  { id: 26, group: 'one', hair: '#78350f', tilt: 2 },
  { id: 27, group: 'two', hair: '#451a03', tilt: -2 },
  { id: 28, group: 'moreTwo', hair: '#1e293b', tilt: 3 },
  { id: 29, group: 'oneHalf', hair: '#78350f', tilt: -2 },
  { id: 30, group: 'one', hair: '#451a03', tilt: 1 },
  { id: 31, group: 'half', hair: '#334155', tilt: -3 },
  { id: 32, group: 'oneHalf', hair: '#1e293b', tilt: 2 },
  { id: 33, group: 'half', hair: '#78350f', tilt: -2 },
  { id: 34, group: 'one', hair: '#451a03', tilt: 3 },
  { id: 35, group: 'half', hair: '#1e293b', tilt: -1 },
];

interface QuizItem {
  id: number;
  isBonus?: boolean;
  showTvArt?: boolean;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  highlightRows: TvGroupId[];
  hint: string;
  successNote: string;
}

const QUIZ_ITEMS: QuizItem[] = [
  {
    id: 1,
    prompt: '1. How many children watch TV for more than half an hour?',
    options: [
      { id: '9', label: '9' },
      { id: '13', label: '13' },
      { id: '26', label: '26' },
      { id: '35', label: '35' },
    ],
    correctId: '26',
    highlightRows: ['one', 'oneHalf', 'two', 'moreTwo'],
    hint: 'Add every row longer than ½ hour: 1 hr (13) + 1½ hr (7) + 2 hrs (3) + More than 2 hrs (3).',
    successNote: '13 + 7 + 3 + 3 = 26 children watch TV for more than half an hour!',
  },
  {
    id: 2,
    prompt: '2. How many children watch TV for less than two hours?',
    options: [
      { id: '22', label: '22' },
      { id: '29', label: '29' },
      { id: '32', label: '32' },
      { id: '3', label: '3' },
    ],
    correctId: '29',
    highlightRows: ['half', 'one', 'oneHalf'],
    hint: 'Count only rows smaller than 2 hours: ½ hr (9) + 1 hr (13) + 1½ hr (7). Do not include 2 hours!',
    successNote: '9 + 13 + 7 = 29 children watch TV for less than two hours!',
  },
  {
    id: 3,
    prompt: '3. The number of children who watch TV for more than two hours is ________.',
    options: [
      { id: '2', label: '2' },
      { id: '3', label: '3' },
      { id: '6', label: '6' },
      { id: '9', label: '9' },
    ],
    correctId: '3',
    highlightRows: ['moreTwo'],
    hint: 'Look at the bottom row ("More than 2 hours") in the table on the left.',
    successNote: 'Yes! 3 children watch TV for more than two hours (2½ hours).',
  },
  {
    id: 4,
    prompt: '4. More children watch TV for two hours than half an hour. (True / False)',
    options: [
      { id: 'True', label: 'True' },
      { id: 'False', label: 'False' },
    ],
    correctId: 'False',
    highlightRows: ['half', 'two'],
    hint: 'Compare both glowing rows: 2 hours = 3 children, while ½ hour = 9 children. Is 3 more than 9?',
    successNote: 'False! Only 3 children watch for 2 hours, whereas 9 children watch for half an hour.',
  },
  {
    id: 5,
    showTvArt: true,
    prompt: 'Can watching TV for a long time be harmful to the eyes?',
    options: [
      { id: 'yes', label: 'Yes — too much screen time strains eyes' },
      { id: 'no', label: 'No — eyes never get tired from TV' },
    ],
    correctId: 'yes',
    highlightRows: [],
    hint: 'Think about how your eyes feel if you stare closely at a bright screen for hours without rest.',
    successNote: 'Right! Taking regular breaks and limiting screen time keeps our eyes healthy.',
  },
  {
    id: 6,
    isBonus: true,
    prompt: 'Bonus 1: Which TV watching time is the MOST common among all 35 friends?',
    options: [
      { id: 'half', label: '½ hour' },
      { id: 'one', label: '1 hour' },
      { id: 'oneHalf', label: '1½ hour' },
      { id: 'two', label: '2 hours' },
    ],
    correctId: 'one',
    highlightRows: ['one'],
    hint: 'Look for the row with the biggest number of children in the table!',
    successNote: 'Correct! 13 children watch TV for 1 hour — more than any other group!',
  },
  {
    id: 7,
    isBonus: true,
    prompt: 'Bonus 2: How many MORE children watch TV for 1 hour than for 2 hours?',
    options: [
      { id: '3', label: '3' },
      { id: '10', label: '10' },
      { id: '13', label: '13' },
      { id: '16', label: '16' },
    ],
    correctId: '10',
    highlightRows: ['one', 'two'],
    hint: '1 hour has 13 children and 2 hours has 3 children. Subtract 13 − 3!',
    successNote: 'Spot on! 13 − 3 = 10 more children watch TV for 1 hour!',
  },
  {
    id: 8,
    isBonus: true,
    prompt: 'Bonus 3: How many children in total watch TV for 2 hours OR more?',
    options: [
      { id: '3', label: '3' },
      { id: '6', label: '6' },
      { id: '7', label: '7' },
      { id: '13', label: '13' },
    ],
    correctId: '6',
    highlightRows: ['two', 'moreTwo'],
    hint: 'Add the bottom two rows: "2 hours" (3) + "More than 2 hours" (3)!',
    successNote: 'Yes! 3 + 3 = 6 children watch TV for 2 hours or more!',
  },
];

const groupById = (id: TvGroupId) => TV_GROUPS.find((g) => g.id === id)!;

/** Spiral notebook visual containing all 35 friends (from Book p. 179) */
const ReporterNotebook: React.FC<{
  activeGroup?: TvGroupId | null;
  sortedGroups?: TvGroupId[];
}> = ({ activeGroup = null, sortedGroups = [] }) => (
  <div className="w-full rounded-2xl bg-[#fffdf7] shadow-[0_10px_28px_rgba(15,23,42,0.08)] border border-slate-200/80 overflow-hidden relative">
    <div className="h-6 px-6 bg-[#f7f2e7] border-b border-dashed border-blue-300 flex items-center justify-between">
      {Array.from({ length: 11 }, (_, idx) => (
        <div key={idx} className="flex flex-col items-center">
          <div className="w-2.5 h-3.5 rounded-full bg-violet-400 -mt-2 border border-violet-600/40" />
          <div className="w-2 h-2 rounded-full bg-slate-800 -mt-0.5" />
        </div>
      ))}
    </div>

    <div
      className="px-4 py-3 grid grid-cols-7 gap-x-2 gap-y-2"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(148, 163, 184, 0.25) 28px)',
      }}
    >
      {NOTEBOOK_FRIENDS.map((f) => {
        const g = groupById(f.group);
        const isCurrent = activeGroup === f.group;
        const isDone = sortedGroups.includes(f.group);
        const dimmed = activeGroup !== null && !isCurrent && !isDone;

        return (
          <motion.div
            key={f.id}
            initial={false}
            animate={{ opacity: dimmed ? 0.28 : 1 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col items-center justify-center py-0.5 select-none"
            style={{ transform: `rotate(${f.tilt}deg)` }}
          >
            <span
              className="px-2 py-0.5 rounded-full text-[13px] font-bold tabular-nums border transition-colors whitespace-nowrap"
              style={{
                backgroundColor: isCurrent || isDone ? g.color : '#ffffff',
                color: isCurrent || isDone ? '#ffffff' : '#1e40af',
                borderColor: isCurrent || isDone ? g.color : '#60a5fa',
              }}
            >
              {g.bubbleText}
            </span>

            <svg width="26" height="24" viewBox="0 0 28 26" className="mt-0.5">
              <circle
                cx="14"
                cy="14"
                r="10"
                fill={isCurrent ? '#fef3c7' : '#ffedd5'}
                stroke={f.hair}
                strokeWidth="1.6"
              />
              <path d="M 5 11 Q 14 2 23 11" fill={f.hair} />
              <circle cx="10.5" cy="14" r="1.2" fill="#0f172a" />
              <circle cx="17.5" cy="14" r="1.2" fill="#0f172a" />
              <path
                d="M 10.5 18 Q 14 21 17.5 18"
                fill="none"
                stroke="#0f172a"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        );
      })}
    </div>
  </div>
);

/**
 * Class 5 · Chapter 15 · Page 1: Child TV Reporter (Book pp. 179–180 top).
 * 13 continuous slides: Slides 1–5 activities + Slides 6–10 NCERT Q1–Q5 + Slides 11–13 Bonus Q1–Q3.
 */
export const Ch15Page1: React.FC = () => {
  const { nextTopic, prevTopic, revealAnswers } = useAppContext();
  const ACTIVITY_SLIDES = 5;
  const TOTAL_SLIDES = ACTIVITY_SLIDES + QUIZ_ITEMS.length; // 13
  const [slide, setSlide] = useState(1);
  const [visited, setVisited] = useState<number[]>([1]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2: Feel the Mess prediction
  const [messChoice, setMessChoice] = useState<'easy' | 'hard' | null>(null);

  // Slide 3: Step-by-step group sorting
  const [sortedGroups, setSortedGroups] = useState<TvGroupId[]>([]);
  const [activeGroup, setActiveGroup] = useState<TvGroupId | null>(null);

  // Slide 4: Build & Check table
  const [tableInputs, setTableInputs] = useState<Record<TvGroupId, number>>({
    half: 0,
    one: 0,
    oneHalf: 0,
    two: 0,
    moreTwo: 0,
  });
  const [tableStatus, setTableStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [tableFeedback, setTableFeedback] = useState<string | null>(null);

  // Slide 5: Visual Bridge
  const [bridgeLens, setBridgeLens] = useState<'moreHalf' | 'lessTwo'>('moreHalf');

  // Slides 6..13: Individual question state keyed by quiz index
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [quizStatus, setQuizStatus] = useState<'idle' | 'error' | 'correct'>('idle');
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [quizSolved, setQuizSolved] = useState<number[]>([]);

  const isQuizSlide = slide > ACTIVITY_SLIDES;
  const quizIdx = slide - ACTIVITY_SLIDES - 1;
  const curQuiz = isQuizSlide ? QUIZ_ITEMS[quizIdx] : QUIZ_ITEMS[0];

  const sortedTotal = sortedGroups.reduce((sum, id) => sum + groupById(id).count, 0);
  const tableTotal = TV_GROUPS.reduce((sum, g) => sum + tableInputs[g.id], 0);

  const goSlide = (n: number) => {
    setSlide(n);
    setShowClue(false);
    setShowAnswer(false);
    setVisited((prev) => (prev.includes(n) ? prev : [...prev, n]));
    if (n > ACTIVITY_SLIDES) {
      const qI = n - ACTIVITY_SLIDES - 1;
      const alreadySolved = quizSolved.includes(qI);
      setQuizChoice(alreadySolved ? QUIZ_ITEMS[qI].correctId : null);
      setQuizStatus(alreadySolved ? 'correct' : 'idle');
      setQuizFeedback(alreadySolved ? QUIZ_ITEMS[qI].successNote : null);
    }
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (slide === 2) {
      setMessChoice(null);
    } else if (slide === 3) {
      setSortedGroups([]);
      setActiveGroup(null);
    } else if (slide === 4) {
      setTableInputs({ half: 0, one: 0, oneHalf: 0, two: 0, moreTwo: 0 });
      setTableStatus('idle');
      setTableFeedback(null);
    } else if (slide === 5) {
      setBridgeLens('moreHalf');
    } else if (isQuizSlide) {
      setQuizChoice(null);
      setQuizStatus('idle');
      setQuizFeedback(null);
      setQuizSolved((prev) => prev.filter((x) => x !== quizIdx));
    }
  };

  const handleSelectSortGroup = (id: TvGroupId) => {
    setActiveGroup(id);
    setSortedGroups((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleStepTableRow = (id: TvGroupId, delta: number) => {
    if (tableStatus === 'correct') return;
    setTableInputs((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(20, prev[id] + delta)),
    }));
    if (tableStatus === 'error') {
      setTableStatus('idle');
      setTableFeedback(null);
    }
  };

  const handleQuickFillTable = () => {
    setTableInputs({ half: 9, one: 13, oneHalf: 7, two: 3, moreTwo: 3 });
    setTableStatus('correct');
    setTableFeedback('All 5 rows match the 35 friends perfectly (9 + 13 + 7 + 3 + 3 = 35)!');
  };

  const handleCheckTable = () => {
    const wrongRows = TV_GROUPS.filter((g) => tableInputs[g.id] !== g.count);
    if (wrongRows.length === 0) {
      setTableStatus('correct');
      setTableFeedback('Well done! Every row is exact — and 9 + 13 + 7 + 3 + 3 adds up to 35 friends!');
    } else {
      const first = wrongRows[0];
      setTableStatus('error');
      setTableFeedback(
        `Check "${first.tableLabel}" — look at the counted dots beside it and adjust to ${first.count}.`
      );
    }
  };

  const handlePickQuiz = (id: string) => {
    if (quizStatus === 'correct') return;
    setQuizChoice(id);
    if (quizStatus === 'error') {
      setQuizStatus('idle');
      setQuizFeedback(null);
    }
  };

  const handleCheckQuiz = () => {
    if (!quizChoice) return;
    if (quizChoice === curQuiz.correctId) {
      setQuizStatus('correct');
      setQuizSolved((prev) => (prev.includes(quizIdx) ? prev : [...prev, quizIdx]));
      setQuizFeedback(curQuiz.successNote);
    } else {
      setQuizStatus('error');
      setQuizFeedback(curQuiz.hint);
    }
  };

  const handlePreviousAction = () => {
    if (slide === 5 && bridgeLens === 'lessTwo') {
      setBridgeLens('moreHalf');
      return;
    }
    if (slide > 1) {
      goSlide(slide - 1);
    } else {
      prevTopic();
    }
  };

  const handlePrimaryAction = () => {
    if (slide === 3 && sortedGroups.length < TV_GROUPS.length) {
      const nextGroup = TV_GROUPS.find((g) => !sortedGroups.includes(g.id));
      if (nextGroup) {
        handleSelectSortGroup(nextGroup.id);
        return;
      }
    }
    if (slide === 4 && tableStatus !== 'correct') {
      handleCheckTable();
      return;
    }
    if (slide === 5 && bridgeLens === 'moreHalf') {
      setBridgeLens('lessTwo');
      return;
    }
    if (isQuizSlide && quizStatus !== 'correct') {
      handleCheckQuiz();
      return;
    }
    if (slide < TOTAL_SLIDES) {
      goSlide(slide + 1);
    } else {
      nextTopic();
    }
  };

  const isCheckMode =
    (slide === 4 && tableStatus !== 'correct') ||
    (isQuizSlide && quizStatus !== 'correct');

  const actionDisabled =
    (slide === 2 && messChoice === null) ||
    (slide === 4 && tableStatus !== 'correct' && tableTotal === 0) ||
    (isQuizSlide && quizStatus !== 'correct' && quizChoice === null);

  const nextSortGroup = TV_GROUPS.find((g) => !sortedGroups.includes(g.id));

  const actionLabel =
    slide === 1
      ? 'Open the Notebook'
      : slide === 2
      ? 'Start Sorting'
      : slide === 3 && nextSortGroup
      ? `Count ${nextSortGroup.bubbleText}`
      : isCheckMode
      ? 'Check'
      : slide === 5 && bridgeLens === 'moreHalf'
      ? 'See "Less than 2 hrs"'
      : slide < TOTAL_SLIDES
      ? slide >= ACTIVITY_SLIDES && slide < TOTAL_SLIDES - 3
        ? `Next: Question ${quizIdx + 2}`
        : slide >= TOTAL_SLIDES - 3 && slide < TOTAL_SLIDES
        ? `Next: Bonus ${slide - (TOTAL_SLIDES - 3) + 1}`
        : 'Next'
      : 'Finish Page 1';

  const isErrorTone =
    (slide === 4 && tableStatus === 'error') ||
    (isQuizSlide && quizStatus === 'error');

  const isSuccessTone =
    (slide === 3 && sortedGroups.length === TV_GROUPS.length) ||
    (slide === 4 && tableStatus === 'correct') ||
    (isQuizSlide && quizStatus === 'correct');

  return (
    <LessonStage pageNum={1}>
      <LessonTopBar
        sectionLabel="15.1"
        partLabel="Child TV Reporter"
        subtitle="Organizing 35 messy responses into a table"
        totalSlides={TOTAL_SLIDES}
        currentSlide={slide}
        completedSlides={visited}
        onSlideChange={goSlide}
        clue={
          slide === 2
            ? 'Notice how the 35 speech bubbles are scattered in every direction — counting them one by one by eye is slow and easy to mix up!'
            : slide === 3
            ? 'Tap each time row (or click the blue button below) to light up one group at a time on the notebook.'
            : slide === 4
            ? 'Match each row to the dot count on its right: ½ hr = 9, 1 hr = 13, 1½ hr = 7, 2 hrs = 3, More than 2 hrs = 3.'
            : slide === 5
            ? '"More than ½ hour" skips ½ hour. "Less than 2 hours" stops right before 2 hours!'
            : curQuiz.hint
        }
        answer={
          slide === 2
            ? 'Organizing scattered replies into a neat table turns messy data into clear numbers in seconds!'
            : slide === 3 || slide === 4
            ? '½ hour = 9 · 1 hour = 13 · 1½ hour = 7 · 2 hours = 3 · More than 2 hours (2½ hr) = 3 (Total = 35).'
            : slide === 5
            ? 'More than ½ hour = 13 + 7 + 3 + 3 = 26 children · Less than 2 hours = 9 + 13 + 7 = 29 children.'
            : curQuiz.successNote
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
              key="tv-1"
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
                visual={
                  <img
                    src={reportersImg}
                    alt="Samaira and Kabir acting as child TV reporters interviewing friends"
                    className="w-[340px] h-auto object-contain select-none"
                  />
                }
                headline="Chapter 15: Data Through Pictures"
                body="Samaira and Kabir became child TV reporters! They asked 35 friends: “How many hours a day do you spend watching TV?” Let’s turn their messy notebook into clear answers."
              />
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="tv-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <QuestionHeader>
                Samaira and Kabir recorded all 35 answers in a notebook. Can you read them quickly?
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8 px-2">
                <div className="col-span-7">
                  <ReporterNotebook />
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    Quick test: Without touching, which TV time is the most common?
                  </h2>
                  <p className="text-xl text-slate-700 leading-relaxed">
                    All 35 bubbles are mixed together on one page — it is very easy to miss someone or count twice!
                  </p>

                  <div className="flex flex-col gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setMessChoice('hard')}
                      className={`min-h-[52px] px-6 rounded-full text-left text-xl font-bold transition-colors cursor-pointer ${
                        messChoice === 'hard'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                      }`}
                    >
                      It is mixed up — let’s sort them into groups!
                    </button>
                    <button
                      type="button"
                      onClick={() => setMessChoice('easy')}
                      className={`min-h-[52px] px-6 rounded-full text-left text-xl font-bold transition-colors cursor-pointer ${
                        messChoice === 'easy'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white/90 text-slate-800 hover:bg-white shadow-sm'
                      }`}
                    >
                      I can try counting by eye right now
                    </button>
                  </div>

                  {messChoice && (
                    <p className="text-lg font-bold text-emerald-700">
                      {messChoice === 'hard'
                        ? 'Smart thinking! Organizing raw data into groups makes counting effortless.'
                        : 'Even with sharp eyes, sorting each group one by one guarantees zero mistakes!'}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {slide === 3 && (
            <motion.div
              key="tv-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <QuestionHeader>
                Tap each group on the right (or press the blue button) to count all 35 friends cleanly!
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-8 px-2">
                <div className="col-span-7">
                  <ReporterNotebook activeGroup={activeGroup} sortedGroups={sortedGroups} />
                </div>

                <div className="col-span-5 flex flex-col justify-center gap-2 px-2">
                  {TV_GROUPS.map((g) => {
                    const isDone = sortedGroups.includes(g.id);
                    const isCurrent = activeGroup === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSelectSortGroup(g.id)}
                        style={{
                          backgroundColor: isCurrent ? g.bgTint : 'transparent',
                          borderBottomColor: isDone ? g.color : 'rgba(203, 213, 225, 0.65)',
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-t-lg border-b-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex flex-col">
                          <span
                            className="text-xl font-bold"
                            style={{ color: isDone ? g.color : '#1e293b' }}
                          >
                            {g.tableLabel}
                          </span>
                          <span className="text-sm font-semibold text-slate-500">
                            {g.id === 'moreTwo' ? 'Speech bubble: 2½ hr' : `Speech bubble: ${g.bubbleText}`}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex flex-wrap gap-1 max-w-[130px] justify-end">
                            {isDone &&
                              Array.from({ length: g.count }, (_, idx) => (
                                <motion.span
                                  key={idx}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: idx * 0.03 }}
                                  className="w-2.5 h-2.5 rounded-full"
                                  style={{ backgroundColor: g.color }}
                                />
                              ))}
                          </div>
                          <span
                            className="text-3xl font-bold tabular-nums min-w-[40px] text-right"
                            style={{ color: isDone ? g.color : '#cbd5e1' }}
                          >
                            {isDone ? g.count : '?'}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  <div className="flex items-center justify-between pt-3 px-2">
                    <span className="text-xl font-bold text-slate-700">
                      Total sorted friends
                    </span>
                    <span className="text-3xl font-bold text-slate-900 tabular-nums">
                      {sortedTotal} / 35
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {slide === 4 && (
            <motion.div
              key="tv-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Fill the table using the counted dots, then click Check!
                </QuestionHeader>
                {tableStatus !== 'correct' && (
                  <button
                    type="button"
                    onClick={handleQuickFillTable}
                    className="text-base font-bold text-blue-700 hover:text-blue-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Fill counted numbers
                  </button>
                )}
              </div>

              <div className="flex-1 min-h-0 flex items-center justify-center px-4">
                <div className="w-full max-w-[920px]">
                  <div className="grid grid-cols-12 items-center pb-2 border-b-2 border-slate-400/70 text-lg font-bold text-slate-700">
                    <div className="col-span-5 px-3">No. of Hours Spent Watching TV</div>
                    <div className="col-span-4 px-3">Counted Friends (dots)</div>
                    <div className="col-span-3 px-3 text-right">No. of Children</div>
                  </div>

                  {TV_GROUPS.map((g) => {
                    const val = tableInputs[g.id];
                    const rowRight = tableStatus === 'correct';
                    const rowWrong = tableStatus === 'error' && val !== g.count;
                    return (
                      <div
                        key={g.id}
                        className="grid grid-cols-12 items-center py-2.5 border-b border-slate-300/60"
                      >
                        <div className="col-span-5 px-3 text-2xl font-bold text-slate-900">
                          {g.tableLabel}
                        </div>

                        <div className="col-span-4 px-3 flex flex-wrap gap-1.5 items-center">
                          {Array.from({ length: g.count }, (_, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 rounded-full"
                              style={{ backgroundColor: g.color }}
                            />
                          ))}
                        </div>

                        <div className="col-span-3 px-3 flex items-center justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleStepTableRow(g.id, -1)}
                            disabled={rowRight || val <= 0}
                            aria-label={`Decrease ${g.tableLabel}`}
                            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white disabled:opacity-40 text-slate-800 font-bold text-lg shadow-sm cursor-pointer disabled:cursor-default"
                          >
                            −
                          </button>
                          <span
                            className={`w-10 text-center text-2xl font-bold tabular-nums ${
                              rowWrong
                                ? 'text-rose-700'
                                : rowRight
                                ? 'text-emerald-700'
                                : 'text-slate-900'
                            }`}
                          >
                            {val}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStepTableRow(g.id, 1)}
                            disabled={rowRight}
                            aria-label={`Increase ${g.tableLabel}`}
                            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white disabled:opacity-40 text-slate-800 font-bold text-lg shadow-sm cursor-pointer disabled:cursor-default"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="grid grid-cols-12 items-center pt-3">
                    <div className="col-span-9 px-3 text-lg font-bold text-slate-700">
                      Total Children Checked
                    </div>
                    <div
                      className={`col-span-3 px-3 text-right text-2xl font-bold tabular-nums ${
                        tableTotal === 35 ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {tableTotal} / 35
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {slide === 5 && (
            <motion.div
              key="tv-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <QuestionHeader>
                Before the questions, see which table rows light up for “more than” and “less than”!
              </QuestionHeader>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-10 px-2">
                <div className="col-span-6 px-2">
                  <div className="grid grid-cols-12 pb-2 border-b-2 border-slate-400/70 text-lg font-bold text-slate-700">
                    <div className="col-span-8 px-3">No. of Hours Spent Watching TV</div>
                    <div className="col-span-4 px-3 text-right">No. of Children</div>
                  </div>

                  {TV_GROUPS.map((g) => {
                    const isLit =
                      bridgeLens === 'moreHalf'
                        ? g.id !== 'half'
                        : g.id === 'half' || g.id === 'one' || g.id === 'oneHalf';
                    return (
                      <div
                        key={g.id}
                        style={{
                          backgroundColor: isLit
                            ? bridgeLens === 'moreHalf'
                              ? 'rgba(37, 99, 235, 0.12)'
                              : 'rgba(5, 150, 105, 0.12)'
                            : 'transparent',
                        }}
                        className={`grid grid-cols-12 items-center py-3 px-3 border-b border-slate-300/60 transition-all ${
                          isLit ? 'opacity-100' : 'opacity-35 line-through'
                        }`}
                      >
                        <div className="col-span-8 text-2xl font-bold text-slate-900">
                          {g.tableLabel}
                        </div>
                        <div
                          className={`col-span-4 text-right text-3xl font-bold tabular-nums ${
                            isLit
                              ? bridgeLens === 'moreHalf'
                                ? 'text-blue-700'
                                : 'text-emerald-700'
                              : 'text-slate-400'
                          }`}
                        >
                          {g.count}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="col-span-6 flex flex-col justify-center gap-5 px-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setBridgeLens('moreHalf')}
                      className={`min-h-[46px] px-5 rounded-full text-lg font-bold transition-colors cursor-pointer ${
                        bridgeLens === 'moreHalf'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white/90 text-slate-700 shadow-sm'
                      }`}
                    >
                      1. “More than ½ hour”
                    </button>
                    <button
                      type="button"
                      onClick={() => setBridgeLens('lessTwo')}
                      className={`min-h-[46px] px-5 rounded-full text-lg font-bold transition-colors cursor-pointer ${
                        bridgeLens === 'lessTwo'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/90 text-slate-700 shadow-sm'
                      }`}
                    >
                      2. “Less than 2 hours”
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={bridgeLens}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      {bridgeLens === 'moreHalf' ? (
                        <>
                          <h2 className="text-3xl font-bold text-blue-700">
                            Skip ½ hour — add every row below it!
                          </h2>
                          <p className="text-xl text-slate-700 leading-relaxed">
                            1 hour, 1½ hours, 2 hours, and more than 2 hours are all longer than ½ hour.
                          </p>
                          <p className="text-4xl font-bold text-slate-900 tabular-nums pt-1">
                            13 + 7 + 3 + 3 = 26 children
                          </p>
                        </>
                      ) : (
                        <>
                          <h2 className="text-3xl font-bold text-emerald-700">
                            Stop right before 2 hours!
                          </h2>
                          <p className="text-xl text-slate-700 leading-relaxed">
                            Only ½ hour, 1 hour, and 1½ hours are smaller than 2 hours. Do not count the 2-hour row!
                          </p>
                          <p className="text-4xl font-bold text-slate-900 tabular-nums pt-1">
                            9 + 13 + 7 = 29 children
                          </p>
                        </>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}

          {/* SLIDES 6..13: Individual Textbook Questions + 3 Bonus Questions */}
          {isQuizSlide && (
            <motion.div
              key={`tv-q-${curQuiz.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex-1 min-h-0 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-4">
                <QuestionHeader>
                  Look at the table and answer ({quizIdx + 1} of {QUIZ_ITEMS.length})
                </QuestionHeader>
                {curQuiz.isBonus && (
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-base font-semibold shrink-0">
                    Bonus Challenge
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-10 px-2">
                <div className="col-span-6 flex items-center justify-center px-2">
                  {!curQuiz.showTvArt ? (
                    <div className="w-full">
                      <div className="grid grid-cols-12 pb-2 border-b-2 border-slate-400/70 text-lg font-bold text-slate-700">
                        <div className="col-span-8 px-3">No. of Hours Spent Watching TV</div>
                        <div className="col-span-4 px-3 text-right">No. of Children</div>
                      </div>

                      {TV_GROUPS.map((g) => {
                        const showHintGlow =
                          quizStatus !== 'idle' && curQuiz.highlightRows.includes(g.id);
                        return (
                          <div
                            key={g.id}
                            style={{
                              backgroundColor: showHintGlow
                                ? quizStatus === 'correct'
                                  ? 'rgba(5, 150, 105, 0.13)'
                                  : 'rgba(217, 119, 6, 0.15)'
                                : 'transparent',
                            }}
                            className="grid grid-cols-12 items-center py-3 px-3 border-b border-slate-300/60 transition-colors"
                          >
                            <div className="col-span-8 text-2xl font-bold text-slate-900">
                              {g.tableLabel}
                            </div>
                            <div className="col-span-4 text-right text-3xl font-bold text-slate-900 tabular-nums">
                              {g.count}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <img
                        src={watchingTvImg}
                        alt="Four children sitting on a rug watching television"
                        className="w-[380px] h-auto object-contain select-none"
                      />
                      <span className="inline-flex items-center gap-2 text-lg font-bold text-slate-700">
                        <Eye size={18} className="text-blue-600" />
                        Remember to protect your eyes with screen breaks!
                      </span>
                    </div>
                  )}
                </div>

                <div className="col-span-6 flex flex-col justify-center gap-5 px-2">
                  <h2 className="text-3xl font-bold text-slate-900 leading-snug">
                    {curQuiz.prompt}
                  </h2>

                  <div
                    className={`flex flex-wrap gap-3 ${
                      curQuiz.options.length === 2 ? 'flex-col items-start' : 'items-center'
                    }`}
                  >
                    {curQuiz.options.map((opt) => {
                      const picked = quizChoice === opt.id;
                      const styleCls = picked
                        ? quizStatus === 'correct'
                          ? 'bg-emerald-600 text-white'
                          : quizStatus === 'error'
                          ? 'bg-rose-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-white/90 text-slate-900 hover:bg-white shadow-sm';

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handlePickQuiz(opt.id)}
                          className={`min-h-[52px] px-7 rounded-full text-xl font-bold transition-colors cursor-pointer tabular-nums ${styleCls}`}
                        >
                          {opt.label}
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
            ? 'Join Samaira and Kabir to collect and organize data from 35 friends!'
            : slide === 2
            ? messChoice
              ? 'Let us organize the messy notebook cleanly into a table!'
              : 'Look at the 35 speech bubbles and pick one option on the right.'
            : slide === 3
            ? sortedGroups.length === TV_GROUPS.length
              ? 'All 35 friends sorted! Every group is counted cleanly.'
              : `Sorted ${sortedTotal}/35 friends — press "${actionLabel}" or tap a row!`
            : slide === 4
            ? tableFeedback ?? 'Use + and − to enter each row count from the colored dots, then click Check.'
            : slide === 5
            ? bridgeLens === 'moreHalf'
              ? '"More than ½ hour" lights up all 4 rows below ½ hour (26 children).'
              : '"Less than 2 hours" lights up the 3 rows above 2 hours (29 children).'
            : quizFeedback ??
              (quizChoice
                ? 'Click Check to verify your answer!'
                : 'Select your answer on the right, then click Check.')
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
