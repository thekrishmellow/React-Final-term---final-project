import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Trophy, Sparkles } from 'lucide-react';
import { useFlashcards } from '../../hooks/useFlashcards';
import Flashcard from './Flashcard';
import Button from '../common/Button';

const FlashcardDeck = ({ modelId, modelName }) => {
  const { flashcards, loading, isDemoMode, refresh } = useFlashcards(modelId, modelName);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  const nextCard = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowSummary(true);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const restart = () => {
    setCurrentIndex(0);
    setShowSummary(false);
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <Sparkles className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-textSecondary">Generating AI flashcards...</p>
      </div>
    );
  }

  return (
    <section className="py-12 border-t border-white/5">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary mb-4">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="flex items-center justify-center gap-3">
            <h2 className="text-3xl font-bold text-white mb-2">Knowledge Pulse</h2>
            {isDemoMode && (
              <span className="px-2 py-0.5 rounded-md bg-yellow-400/10 text-yellow-400 border border-yellow-400/20 text-[10px] font-bold uppercase mb-2">
                Demo Mode
              </span>
            )}
          </div>

          <p className="text-textSecondary mb-4">Test your understanding of {modelName}</p>
          {!isDemoMode && (
            <button 
              onClick={refresh}
              className="flex items-center gap-2 text-xs font-medium text-primary hover:text-primaryLight transition-colors"
            >
              <Sparkles className="w-3 h-3" /> Refresh AI Knowledge
            </button>
          )}
        </div>

        {showSummary ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-[40px] p-12 text-center border-primary/20"
          >
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 text-primary">
              <Sparkles className="w-10 h-10" />
            </div>
            <h3 className="text-3xl font-bold text-white mb-4">Level Up!</h3>
            <p className="text-textSecondary text-lg mb-8">
              You've completed the learning deck for {modelName}. You're now more familiar with its core concepts and capabilities.
            </p>
            <Button onClick={restart} className="px-10">Study Again</Button>
          </motion.div>
        ) : (
          <div className="relative group">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Flashcard card={flashcards[currentIndex]} />
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between mt-10">
              <Button 
                variant="ghost" 
                onClick={prevCard} 
                disabled={currentIndex === 0}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="w-5 h-5" /> Previous
              </Button>
              
              <div className="text-textSecondary font-medium">
                {currentIndex + 1} <span className="opacity-40">/</span> {flashcards.length}
              </div>

              <Button 
                onClick={nextCard} 
                className="flex items-center gap-2"
              >
                {currentIndex === flashcards.length - 1 ? "Finish" : "Next"} <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="mt-8 h-2 w-full bg-white/5 rounded-full overflow-hidden">
               <motion.div 
                 className="h-full bg-primary"
                 initial={{ width: 0 }}
                 animate={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
               />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default FlashcardDeck;
