import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Brain, CheckCircle2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const Flashcard = ({ card }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const difficultyColors = {
    Beginner: "text-green-400 bg-green-400/10 border-green-400/20",
    Intermediate: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    Advanced: "text-red-400 bg-red-400/10 border-red-400/20"
  };

  return (
    <div 
      className="relative w-full h-[350px] cursor-pointer perspective-1000"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
      >
        {/* Front Side */}
        <div className="absolute inset-0 w-full h-full backface-hidden">
          <div className="glass-card rounded-[32px] p-8 h-full flex flex-col items-center justify-center text-center border-white/10">
            <div className={cn(
              "absolute top-6 left-6 px-3 py-1 rounded-full text-xs font-bold border",
              difficultyColors[card.difficulty]
            )}>
              {card.difficulty}
            </div>
            
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6">
              <Brain className="w-8 h-8" />
            </div>
            
            <h3 className="text-2xl font-bold text-white leading-tight">
              {card.question}
            </h3>
            
            <div className="mt-8 flex items-center gap-2 text-textSecondary text-sm font-medium animate-pulse">
              <RotateCcw className="w-4 h-4" />
              Click to flip card
            </div>
          </div>
        </div>

        {/* Back Side */}
        <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180">
          <div className="glass-card rounded-[32px] p-8 h-full flex flex-col items-center justify-center text-center border-primary/30 bg-primary/5">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-6">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            
            <p className="text-xl text-textPrimary leading-relaxed font-medium">
              {card.answer}
            </p>
            
            <div className="mt-8 text-textSecondary text-sm font-medium">
              Click to see question
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Flashcard;
