import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Calendar, ShieldCheck, Globe, Zap } from 'lucide-react';
import GlassContainer from '../common/GlassContainer';

const ModelHeader = ({ model }) => {
  // Safely extract properties with fallbacks to prevent crashes
  const capabilities = Array.isArray(model?.capabilities) ? model.capabilities : [];
  const modelName = model?.name || 'Unknown Model';
  const modelLogo = model?.logo || model?.logo_url;

  return (
    <div className="pt-12 pb-20 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full -z-10 translate-x-1/2 -translate-y-1/2"></div>
      
      <div className="flex flex-col md:flex-row gap-12 items-start">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-shrink-0"
        >
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-[40px] bg-gradient-to-tr from-primary to-secondary p-1 shadow-2xl relative overflow-hidden">
            <div className={`w-full h-full rounded-[38px] flex items-center justify-center overflow-hidden ${modelLogo ? 'bg-white' : 'bg-card'}`}>
              {modelLogo ? (
                <img 
                  src={modelLogo} 
                  alt={`${modelName} logo`}
                  className="w-full h-full object-contain p-4"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className="w-full h-full items-center justify-center flex"
                style={{ display: modelLogo ? 'none' : 'flex' }}
              >
                <span className="text-6xl md:text-8xl font-black text-white">{modelName[0] || 'A'}</span>
              </div>
            </div>
          </div>

        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-grow"
        >
          <div className="flex flex-wrap items-center gap-3 mb-6">
            {model?.category && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-3 h-3" />
                {model.category}
              </div>
            )}
            {model?.isFree && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20 text-xs font-bold uppercase tracking-wider">
                 <ShieldCheck className="w-3 h-3" />
                 Free Tier Available
              </div>
            )}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-textSecondary border border-white/10 text-xs font-bold uppercase tracking-wider">
               <Globe className="w-3 h-3" />
               Global Access
            </div>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
            {modelName}
          </h1>

          <div className="flex flex-wrap items-center gap-8 text-textSecondary mb-8 text-lg">
            {model?.company && (
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-primary" />
                <span className="font-semibold text-white">{model.company}</span>
              </div>
            )}
            {model?.releaseDate && (
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-primary" />
                <span>Released {model.releaseDate}</span>
              </div>
            )}
          </div>

          {(model?.overview || model?.description) && (
            <p className="text-xl text-textSecondary leading-relaxed max-w-3xl mb-10">
              {model.overview || model.description}
            </p>
          )}

          {capabilities.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              {capabilities.map((cap, i) => (
                <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
                  <span className="text-textPrimary font-medium">{cap}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ModelHeader;
