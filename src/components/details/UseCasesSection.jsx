import React from 'react';
import { motion } from 'framer-motion';
import { 
  Languages, 
  Code, 
  Eye, 
  Terminal, 
  Database, 
  PenTool, 
  FileText, 
  Video, 
  Wrench, 
  Shield, 
  MessageSquare, 
  Cpu,
  Clapperboard,
  Monitor,
  Layers,
  Lightbulb
} from 'lucide-react';
import GlassContainer from '../common/GlassContainer';

const iconMap = {
  Languages, Code, Eye, Terminal, Database, PenTool, 
  FileText, Video, Wrench, Shield, MessageSquare, Cpu,
  Clapperboard, Monitor, Layers, Lightbulb
};

const UseCasesSection = ({ useCases }) => {
  // Guard: if useCases is falsy or empty, don't render
  if (!useCases || !Array.isArray(useCases) || useCases.length === 0) return null;

  // Normalize: handle both string arrays and object arrays
  const normalizedCases = useCases.map((uc, i) => {
    if (typeof uc === 'string') {
      return { title: uc, icon: 'Lightbulb', id: i };
    }
    return { ...uc, id: uc.id || i };
  });

  return (
    <section className="py-12 border-t border-white/5">
      <div className="flex flex-col mb-10">
        <h2 className="text-3xl font-bold text-white mb-2">Practical Applications</h2>
        <p className="text-textSecondary">How this model transforms workflows</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {normalizedCases.map((useCase, index) => {
          const Icon = iconMap[useCase.icon] || Lightbulb;
          const title = useCase.title || useCase.name || 'Application';
          return (
            <motion.div
              key={useCase.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassContainer className="h-full group hover:bg-white/5 border border-white/5 hover:border-primary/30 transition-all duration-300">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all transform group-hover:rotate-6">
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">
                      {title}
                    </h3>
                    <p className="text-sm text-textSecondary group-hover:text-textSecondary/80">
                      {useCase.description || 'Standard industry implementation'}
                    </p>
                  </div>
                </div>
              </GlassContainer>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default UseCasesSection;
