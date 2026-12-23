import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { Mascot3D } from '../mascot/Mascot3D';
import { MascotMood } from '../mascot/mascotTypes';
import { useMascot } from '../../context/MascotContext';

export const AURA_THEMES = [
  'sky',
  'rose',
  'mint',
  'lavender',
  'peach',
  'aqua',
  'coral',
  'indigo',
  'teal',
  'amber',
] as const;

export type AuraTheme = (typeof AURA_THEMES)[number];

const AURA_CLASS_MAP: Record<AuraTheme, string> = {
  sky: 'bg-soft-aura-sky',
  rose: 'bg-soft-aura-rose',
  mint: 'bg-soft-aura-mint',
  lavender: 'bg-soft-aura-lavender',
  peach: 'bg-soft-aura-peach',
  aqua: 'bg-soft-aura-aqua',
  coral: 'bg-soft-aura-coral',
  indigo: 'bg-soft-aura-indigo',
  teal: 'bg-soft-aura-teal',
  amber: 'bg-soft-aura-amber',
};

export interface AmbientBackdropProps {
  /** 1-based page number cycling smoothly across the 10 pastel aura themes */
  pageNum?: number;
  /** Optional explicit aura theme override */
  theme?: AuraTheme;
  className?: string;
  children?: React.ReactNode;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({
  pageNum = 1,
  theme,
  className = '',
  children,
}) => {
  const safeIndex = Math.max(0, Math.floor(pageNum) - 1) % AURA_THEMES.length;
  const activeTheme = theme ?? AURA_THEMES[safeIndex];

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#f5f6f8] ${className}`}>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${AURA_CLASS_MAP[activeTheme]}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-soft-grid"
      />
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
};

export interface StageScalerProps {
  width?: number;
  height?: number;
  className?: string;
  children: React.ReactNode;
}

export const StageScaler: React.FC<StageScalerProps> = ({
  width = 1280,
  height = 740,
  className = '',
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dims, setDims] = useState({ scale: 1, stageHeight: height });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateScale = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nextScale = Math.max(0.25, Math.min(rect.width / width, rect.height / height));
      const dynamicHeight = Math.max(height, Math.floor(rect.height / nextScale));
      setDims({ scale: nextScale, stageHeight: dynamicHeight });
    };

    updateScale();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScale);
      ro.observe(node);
    }
    window.addEventListener('resize', updateScale);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [width, height]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
    >
      <div
        style={{
          width: `${width}px`,
          height: `${dims.stageHeight}px`,
          transform: `scale(${dims.scale})`,
          transformOrigin: 'center center',
        }}
        className={`shrink-0 px-7 pt-2 pb-1.5 flex flex-col justify-between gap-2 overflow-hidden ${className}`}
      >
        {children}
      </div>
    </div>
  );
};

export interface LessonStageProps {
  pageNum: number;
  theme?: AuraTheme;
  /** Hides the global floating mascot while this page renders its own embedded Mascot3D */
  hideFloatingMascot?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const LessonStage: React.FC<LessonStageProps> = ({
  pageNum,
  theme,
  hideFloatingMascot = true,
  className = '',
  children,
}) => {
  const { setMascotVisible } = useMascot();

  useEffect(() => {
    if (!hideFloatingMascot) return;
    setMascotVisible(false);
    return () => {
      setMascotVisible(false);
    };
  }, [hideFloatingMascot, setMascotVisible]);

  return (
    <AmbientBackdrop pageNum={pageNum} theme={theme}>
      <StageScaler width={1280} height={740} className={className}>
        {children}
      </StageScaler>
    </AmbientBackdrop>
  );
};

export interface LessonTopBarProps {
  sectionLabel: string;
  partLabel?: string;
  subtitle?: string;
  totalSlides: number;
  currentSlide: number;
  completedSlides?: number[];
  onSlideChange: (slide: number) => void;
  clue?: React.ReactNode;
  answer?: React.ReactNode;
  showClue?: boolean;
  showAnswer?: boolean;
  onToggleClue?: () => void;
  onToggleAnswer?: () => void;
  onReset: () => void;
  resetLabel?: string;
}

export const LessonTopBar: React.FC<LessonTopBarProps> = ({
  sectionLabel,
  partLabel,
  subtitle,
  totalSlides,
  currentSlide,
  completedSlides = [],
  onSlideChange,
  clue,
  answer,
  showClue = false,
  showAnswer = false,
  onToggleClue,
  onToggleAnswer,
  onReset,
  resetLabel = 'Reset',
}) => {
  const isActivitySlide = currentSlide > 1;
  const badgeText = partLabel ? `${sectionLabel} · ${partLabel}` : sectionLabel;

  return (
    <div className="shrink-0 flex flex-col gap-2">
      <div className="min-h-[46px] flex items-center justify-between gap-3">
        {/* Left: Solid red NCERT textbook badge + optional subtle subtitle */}
        <div className="flex items-center gap-2 min-w-0 shrink">
          <span className="bg-red-600 text-white rounded-full px-3.5 py-1 text-base font-bold whitespace-nowrap shrink-0">
            {badgeText}
          </span>
          {subtitle && totalSlides <= 9 && (
            <span className="text-base font-semibold text-slate-600 truncate">
              · {subtitle}
            </span>
          )}
        </div>

        {/* Center: Circular slide buttons */}
        {totalSlides > 1 && (
          <nav
            aria-label="Lesson slides"
            className="flex items-center gap-1 shrink-0"
          >
            {Array.from({ length: totalSlides }, (_, idx) => {
              const num = idx + 1;
              const isActive = num === currentSlide;
              const isDone = completedSlides.includes(num);
              const compact = totalSlides > 8;

              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onSlideChange(num)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Slide ${num}`}
                  className={`${
                    compact ? 'w-8 h-8 text-sm' : 'w-9 h-9 text-base'
                  } rounded-full border font-semibold tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-600'
                      : isDone
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200/70'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right: Per-slide utility controls */}
        <div className="flex items-center justify-end gap-1.5 shrink-0">
          {isActivitySlide && onToggleClue && (
            <button
              type="button"
              onClick={onToggleClue}
              aria-pressed={showClue}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-base font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                showClue
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-white/85 text-slate-700 border-slate-200 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-200'
              }`}
            >
              <Lightbulb size={16} />
              <span>Clue</span>
            </button>
          )}

          {isActivitySlide && onToggleAnswer && (
            <button
              type="button"
              onClick={onToggleAnswer}
              aria-pressed={showAnswer}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-base font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                showAnswer
                  ? 'bg-blue-100 text-blue-900 border-blue-300'
                  : 'bg-white/85 text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-800 hover:border-blue-200'
              }`}
            >
              <Eye size={16} />
              <span>Answer</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-slate-200 bg-white/85 hover:bg-white text-slate-700 hover:text-slate-900 text-base font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw size={15} />
            <span>{resetLabel}</span>
          </button>
        </div>
      </div>

      {/* Inline Clue / Answer callout banners directly below LessonTopBar */}
      {isActivitySlide && showClue && clue && (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/95 px-4 py-2 text-base font-medium text-amber-950"
        >
          <Lightbulb size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="min-w-0 leading-snug">{clue}</div>
        </div>
      )}

      {isActivitySlide && showAnswer && answer && (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/95 px-4 py-2 text-base font-medium text-blue-950"
        >
          <Eye size={18} className="text-blue-600 shrink-0 mt-0.5" />
          <div className="min-w-0 leading-snug">{answer}</div>
        </div>
      )}
    </div>
  );
};

export interface QuestionHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const QuestionHeader: React.FC<QuestionHeaderProps> = ({
  children,
  className = '',
}) => (
  <h1 className={`text-[26px] font-bold text-slate-900 leading-snug shrink-0 ${className}`}>
    {children}
  </h1>
);

export interface StepDotsProps {
  total: number;
  current: number;
  completed?: number[];
  onSelect?: (stepIndex: number) => void;
  className?: string;
}

export const StepDots: React.FC<StepDotsProps> = ({
  total,
  current,
  completed = [],
  onSelect,
  className = '',
}) => {
  if (total <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label="Steps"
      className={`flex items-center justify-center gap-2 shrink-0 ${className}`}
    >
      {Array.from({ length: total }, (_, idx) => {
        const isActive = idx === current;
        const isDone = completed.includes(idx);

        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Step ${idx + 1} of ${total}`}
            disabled={!onSelect}
            onClick={() => onSelect?.(idx)}
            className={`h-3 rounded-full transition-all duration-200 ${
              isActive
                ? 'w-8 bg-blue-600'
                : isDone
                ? 'w-3 bg-emerald-400 hover:bg-emerald-500'
                : 'w-3 bg-slate-300 hover:bg-slate-400'
            } ${onSelect ? 'cursor-pointer' : 'cursor-default'}`}
          />
        );
      })}
    </div>
  );
};

export interface OpenIntroCanvasProps {
  headline: React.ReactNode;
  body: React.ReactNode;
  visual?: React.ReactNode;
  mascotMood?: MascotMood;
  mascotWidth?: number;
  mascotHeight?: number;
  className?: string;
}

export const OpenIntroCanvas: React.FC<OpenIntroCanvasProps> = ({
  headline,
  body,
  visual,
  mascotMood = 'wave',
  mascotWidth = 220,
  mascotHeight = 236,
  className = '',
}) => (
  <div
    className={`flex-1 min-h-0 flex items-center justify-center gap-12 px-6 py-4 ${className}`}
  >
    <div className="flex items-center gap-6 shrink-0">
      <Mascot3D mood={mascotMood} width={mascotWidth} height={mascotHeight} />
      {visual && <div className="shrink-0">{visual}</div>}
    </div>

    <div className="max-w-2xl min-w-0 space-y-5">
      <h1 className="text-5xl font-bold text-slate-900 leading-tight tracking-tight">
        {headline}
      </h1>
      <p className="text-2xl font-medium text-slate-700 leading-relaxed">{body}</p>
    </div>
  </div>
);

export interface ActionButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  label,
  onClick,
  disabled = false,
  icon,
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`min-h-[48px] pl-6 pr-2 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-bold text-lg inline-flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
  >
    <span>{label}</span>
    <span className="w-9 h-9 rounded-full bg-white text-blue-600 flex items-center justify-center shrink-0">
      {icon ?? <ArrowRight size={18} />}
    </span>
  </button>
);

export type FeedbackTone = 'neutral' | 'success' | 'error';

export interface BottomActionDockProps {
  feedback?: React.ReactNode;
  tone?: FeedbackTone;
  showMascot?: boolean;
  mascotMood?: MascotMood;
  previousLabel?: string;
  onPrevious?: () => void;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
  actionIcon?: React.ReactNode;
  className?: string;
}

export const BottomActionDock: React.FC<BottomActionDockProps> = ({
  feedback,
  tone = 'neutral',
  showMascot = true,
  mascotMood = 'idle',
  previousLabel = 'Previous',
  onPrevious,
  actionLabel,
  onAction,
  actionDisabled = false,
  actionIcon,
  className = '',
}) => {
  const feedbackColor =
    tone === 'success'
      ? 'text-emerald-700'
      : tone === 'error'
      ? 'text-rose-700'
      : 'text-slate-800';

  return (
    <div
      className={`shrink-0 min-h-[56px] flex items-center justify-between gap-4 px-1 py-1 ${className}`}
    >
      {/* Left: Mini Sezy + status icon + crisp large feedback */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {showMascot && (
          <div className="shrink-0 flex items-center justify-center">
            <Mascot3D mood={mascotMood} width={50} height={54} />
          </div>
        )}
        {tone === 'success' && (
          <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />
        )}
        {tone === 'error' && (
          <AlertCircle size={22} className="text-rose-600 shrink-0" />
        )}
        {feedback && (
          <p className={`text-xl font-semibold leading-snug line-clamp-2 tabular-nums ${feedbackColor}`}>
            {feedback}
          </p>
        )}
      </div>

      {/* Right: Optional Previous pill + unified blue ActionButton */}
      <div className="flex items-center gap-3 shrink-0">
        {onPrevious && (
          <button
            type="button"
            onClick={onPrevious}
            className="min-h-[48px] px-5 py-2 rounded-full border border-slate-300/90 bg-white/85 hover:bg-white text-slate-800 font-bold text-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {previousLabel}
          </button>
        )}
        <ActionButton
          label={actionLabel}
          onClick={onAction}
          disabled={actionDisabled}
          icon={actionIcon}
        />
      </div>
    </div>
  );
};

export interface ChapterCompleteScreenProps {
  pageNum?: number;
  theme?: AuraTheme;
}

export const ChapterCompleteScreen: React.FC<ChapterCompleteScreenProps> = ({
  pageNum = 1,
  theme = 'sky',
}) => {
  const { setMascotVisible } = useMascot();

  useEffect(() => {
    setMascotVisible(false);
    return () => {
      setMascotVisible(false);
    };
  }, [setMascotVisible]);

  return (
    <AmbientBackdrop pageNum={pageNum} theme={theme}>
      <div className="w-full h-full flex flex-col items-center justify-center gap-6 px-6">
        <Mascot3D mood="dance" width={260} height={280} />
        <h1 className="text-6xl font-bold text-slate-900 tracking-tight text-center">
          Chapter Completed!
        </h1>
      </div>
    </AmbientBackdrop>
  );
};
