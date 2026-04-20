import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Settings2, Info, ChevronDown } from 'lucide-react';
import GlassContainer from '../common/GlassContainer';

const HowItWorks = ({ modelName }) => {
  const [mode, setMode] = useState('simple');

  return (
    <section className="py-12 border-t border-white/5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">How It Works</h2>
          <p className="text-textSecondary">The architecture behind the intelligence</p>
        </div>

        <div className="flex p-1 bg-surface border border-white/5 rounded-2xl">
          <button
            onClick={() => setMode('simple')}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${
              mode === 'simple' ? 'bg-primary text-white shadow-lg' : 'text-textSecondary hover:text-white'
            }`}
          >
            Simple
          </button>
          <button
            onClick={() => setMode('advanced')}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${
              mode === 'advanced' ? 'bg-primary text-white shadow-lg' : 'text-textSecondary hover:text-white'
            }`}
          >
            Advanced
          </button>
        </div>
      </div>

      <GlassContainer className="p-8 border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Brain className="w-64 h-64 text-primary" />
        </div>

        <AnimatePresence mode="wait">
          {mode === 'simple' ? (
            <motion.div
              key="simple"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="relative z-10"
            >
              <div className="flex items-center gap-3 mb-6 text-primary">
                <Info className="w-6 h-6" />
                <h3 className="text-2xl font-bold">Simplified Breakdown</h3>
              </div>
              <p className="text-lg text-textSecondary leading-relaxed mb-8">
                Think of {modelName} as a super-intelligent librarian that has read almost every book, article, and piece of code ever written. When you ask it a question, it doesn't just "look up" an answer; it predicts the most logical sequence of words (or pixels/sounds) based on the patterns it learned during its extensive training.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
                  <h4 className="font-bold text-white mb-2">1. Input Scan</h4>
                  <p className="text-sm text-textSecondary">The model breaks your request into small pieces called 'tokens'.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
                  <h4 className="font-bold text-white mb-2">2. Pattern Match</h4>
                  <p className="text-sm text-textSecondary">It contextualizes these tokens against trillions of learned parameters.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
                  <h4 className="font-bold text-white mb-2">3. Gen-Output</h4>
                  <p className="text-sm text-textSecondary">It generates a response that is statistically most likely to be helpful.</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="advanced"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="relative z-10"
            >
              <div className="flex items-center gap-3 mb-6 text-primary">
                <Settings2 className="w-6 h-6" />
                <h3 className="text-2xl font-bold">Technical Architecture</h3>
              </div>
              <p className="text-lg text-textSecondary leading-relaxed mb-8">
                {modelName} is built on a **Transformer Architecture** using specialized attention mechanisms. It leverages massive compute clusters to perform multi-head self-attention, allowing the model to weight the significance of different parts of input data differently.
              </p>
              <div className="space-y-4">
                {[
                  { title: "Tokenizer Efficiency", desc: "Native support for various modalities without intermediate translation layers." },
                  { title: "Sparse Attention", desc: "Optimized computation by focusing only on relevant data fragments in the context window." },
                  { title: "RLHF Policy", desc: "Refined via Reinforcement Learning from Human Feedback to align with human intent." }
                ].map((item, i) => (
                  <details key={i} className="group p-4 bg-white/5 border border-white/5 rounded-2xl hover:border-primary/30 transition-all">
                    <summary className="flex items-center justify-between cursor-pointer font-bold text-white list-none">
                      {item.title}
                      <ChevronDown className="w-5 h-5 text-textSecondary group-open:rotate-180 transition-transform" />
                    </summary>
                    <p className="mt-3 text-textSecondary text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </details>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassContainer>
    </section>
  );
};

export default HowItWorks;
