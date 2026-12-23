import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Ch15Page1 } from '../ch15_class5/Page1';
import { Ch15Page2 } from '../ch15_class5/Page2';
import { Ch15Page3 } from '../ch15_class5/Page3';
import { Ch15Page4 } from '../ch15_class5/Page4';
import { Ch15Page5 } from '../ch15_class5/Page5';
import { Ch15Page6 } from '../ch15_class5/Page6';
import { Ch15Page7 } from '../ch15_class5/Page7';
import { Ch15Page8 } from '../ch15_class5/Page8';
import { MascotCompanion } from '../mascot/MascotCompanion';

export const ContentArea: React.FC = () => {
  const { currentTopicId, isPointerMode } = useAppContext();
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isPointerMode) {
      setPointerPos(null);
      return;
    }
    const handleMove = (e: PointerEvent) => {
      setPointerPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [isPointerMode]);

  const renderTopic = () => {
    switch (currentTopicId) {
      case 'page-1':
        return <Ch15Page1 />;
      case 'page-2':
        return <Ch15Page2 />;
      case 'page-3':
        return <Ch15Page3 />;
      case 'page-4':
        return <Ch15Page4 />;
      case 'page-5':
        return <Ch15Page5 />;
      case 'page-6':
        return <Ch15Page6 />;
      case 'page-7':
        return <Ch15Page7 />;
      case 'page-8':
        return <Ch15Page8 />;
      default:
        return <Ch15Page1 />;
    }
  };

  return (
    <div className="flex-1 min-h-0 bg-[#f5f6f8] relative overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentTopicId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="absolute inset-0 flex flex-col"
        >
          {renderTopic()}
        </motion.div>
      </AnimatePresence>

      <MascotCompanion />

      {isPointerMode && pointerPos && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[9999] rounded-full bg-rose-500/85 ring-4 ring-rose-400/35 shadow-sm"
          style={{
            width: 14,
            height: 14,
            left: pointerPos.x - 7,
            top: pointerPos.y - 7,
          }}
        />
      )}
    </div>
  );
};
