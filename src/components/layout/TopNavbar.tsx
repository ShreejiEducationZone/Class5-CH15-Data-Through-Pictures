import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { CHAPTER_META, roadmap } from '../../data/roadmap';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  MousePointer2,
  Info,
  Expand,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const TopNavbar: React.FC = () => {
  const {
    revealAnswers,
    isPointerMode,
    toggleRevealAnswers,
    togglePointerMode,
    nextTopic,
    prevTopic,
    currentTopicId,
    completedTopics,
    setCurrentTopic,
  } = useAppContext();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 min-h-[44px] bg-white/45 backdrop-blur-xl border-b border-white/65 px-4 py-1.5 flex items-center justify-between gap-4 flex-shrink-0">
        {/* Zone 1: Breadcrumb */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] font-medium whitespace-nowrap overflow-x-auto custom-scrollbar flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setCurrentTopic(roadmap[0].id)}
            className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            NCERT
          </button>
          <span className="text-slate-300 shrink-0" aria-hidden="true">•</span>
          <span className="text-slate-600 whitespace-nowrap shrink-0">{CHAPTER_META.classLabel}</span>
          <span className="text-slate-300 shrink-0" aria-hidden="true">•</span>
          <span className="text-slate-500 truncate">
            {CHAPTER_META.chapterShort} {CHAPTER_META.chapterName}
          </span>
        </div>

        {/* Zone 2: Center Glass Pill */}
        <div className="flex items-center gap-0.5 bg-white/65 p-0.5 rounded-full border border-white/80 flex-shrink-0">
          <ControlButton
            icon={<Eye size={14} />}
            active={revealAnswers}
            onClick={toggleRevealAnswers}
            label={revealAnswers ? 'Hide Answers' : 'Reveal Answers'}
          />
          <div className="w-px h-4 bg-slate-200/80 mx-0.5 hidden sm:block" />
          <ControlButton
            icon={<MousePointer2 size={14} />}
            active={isPointerMode}
            onClick={togglePointerMode}
            label={isPointerMode ? 'Disable Pointer Mode' : 'Pointer Mode'}
          />
          <ControlButton
            icon={<Info size={14} />}
            active={isDrawerOpen}
            onClick={() => setIsDrawerOpen(true)}
            label="Topic Index"
          />
        </div>

        {/* Zone 3: Right Navigation Pill */}
        <div className="flex items-center flex-shrink-0">
          <div className="flex items-center gap-0.5 bg-white/65 rounded-full border border-white/80 p-0.5">
            <button
              type="button"
              onClick={prevTopic}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              title="Previous Page"
              aria-label="Previous Page"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={nextTopic}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              title="Next Page"
              aria-label="Next Page"
            >
              <ChevronRight size={14} />
            </button>
            <div className="w-px h-3.5 bg-slate-200/80 mx-0.5" />
            <button
              type="button"
              onClick={handleFullscreen}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              title="Fullscreen"
              aria-label="Toggle Fullscreen"
            >
              <Expand size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* Topic Index Slide-Over Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950/25 backdrop-blur-xs z-50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed top-0 right-0 h-full w-88 max-w-[92vw] bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-slate-900 leading-snug">
                    {CHAPTER_META.indexTitle}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pick by red textbook label or page number
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close topic index"
                  className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-1.5 custom-scrollbar">
                {roadmap.map((topic, index) => {
                  const prev = index > 0 ? roadmap[index - 1] : null;
                  const showSectionHeader = !prev || prev.sectionLabel !== topic.sectionLabel;
                  const isActive = currentTopicId === topic.id;
                  const isCompleted = completedTopics.includes(topic.id);
                  const num = index + 1;

                  return (
                    <React.Fragment key={topic.id}>
                      {showSectionHeader && (
                        <div className={`flex items-center gap-2.5 px-1 ${index === 0 ? 'pt-0.5 pb-1' : 'pt-3 pb-1'}`}>
                          <span className="bg-red-600 text-white rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap shrink-0">
                            {topic.sectionLabel}
                          </span>
                          <div className="h-px flex-1 bg-slate-200" />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setCurrentTopic(topic.id);
                          setIsDrawerOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 border-blue-200 text-blue-900'
                            : 'bg-white hover:bg-slate-50 border-transparent hover:border-slate-200 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 border ${
                            isActive
                              ? 'bg-blue-600 text-white border-blue-600'
                              : isCompleted
                              ? 'bg-green-100 text-green-700 border-green-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {num}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className={`text-sm leading-snug truncate ${isActive ? 'font-semibold text-blue-800' : 'font-medium text-slate-900'}`}>
                            {topic.title}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                            {topic.partLabel} · Book p. {topic.bookPage}
                          </div>
                        </div>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const ControlButton: React.FC<{
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  label: string;
}> = ({ icon, active, onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
      active
        ? 'bg-white text-blue-600 border border-slate-200/80 shadow-2xs'
        : 'text-slate-600 hover:bg-white/80 hover:text-slate-900 border border-transparent'
    }`}
  >
    {icon}
  </button>
);
