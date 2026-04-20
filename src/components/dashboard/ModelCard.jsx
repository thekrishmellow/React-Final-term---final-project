import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ExternalLink, Tag, Calendar, Building2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const ModelCard = ({ model }) => {
  const isOpenSource = model.isOpenSource || 
                       model.company?.toLowerCase().includes('open source') || 
                       model.tags?.some(tag => tag.toLowerCase().includes('open source'));

  const cardRef = useRef(null);
  const [glowPos, setGlowPos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setGlowPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      whileHover={{ y: -6 }}
      className="group relative"
    >
      <Link to={`/model/${model.uuid || model.id}`}>
        <div 
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className={cn(
            "bg-[#F5F0E8] rounded-[28px] overflow-hidden flex flex-col h-full border transition-all duration-500 shadow-[0_2px_8px_rgba(0,0,0,0.15)] relative",
            isOpenSource 
              ? "border-emerald-600/30 hover:shadow-[0_12px_40px_rgba(16,185,129,0.2)] hover:border-emerald-500/50" 
              : "border-[#d4cfc5] hover:shadow-[0_12px_40px_rgba(0,0,0,0.25)] hover:border-emerald-600/30"
          )}
        >
          {/* Interactive cursor glow overlay */}
          <div
            className="absolute inset-0 rounded-[28px] pointer-events-none z-20 transition-opacity duration-300"
            style={{
              opacity: isHovering ? 1 : 0,
              background: `radial-gradient(300px circle at ${glowPos.x}px ${glowPos.y}px, rgba(16,185,129,0.12), transparent 60%)`,
            }}
          />

          {/* Header strip — dark with green gradient */}
          <div className="h-28 bg-gradient-to-br from-[#0a0a0a] to-emerald-950 border-b border-emerald-900/30 relative group-hover:from-[#111] group-hover:to-emerald-900 transition-all duration-500">
            <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm rounded-full p-2 text-emerald-400/60 border border-emerald-500/20 opacity-0 group-hover:opacity-100 group-hover:text-emerald-300 transition-all duration-300">
              <ExternalLink className="w-4 h-4" />
            </div>
            {/* Logo badge */}
            <div className="absolute -bottom-7 left-6 w-16 h-16 rounded-2xl bg-[#F5F0E8] border border-[#d4cfc5] flex items-center justify-center p-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.15)] transform group-hover:scale-105 group-hover:-translate-y-1 transition-all duration-500 overflow-hidden z-10">
               {model.logo_url || model.logo ? (
                 <img 
                   src={model.logo_url || model.logo} 
                   alt={`${model.name} logo`}
                   className="w-full h-full object-contain rounded-lg"
                   onError={(e) => {
                     e.target.style.display = 'none';
                     if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                   }}
                 />
               ) : null}
               <div 
                 className="w-full h-full rounded-lg bg-gradient-to-tr from-emerald-600 to-green-500 items-center justify-center flex"
                 style={{ display: (model.logo_url || model.logo) ? 'none' : 'flex' }}
               >
                 <span className="text-white font-bold text-xl">{model.name?.[0] || 'A'}</span>
               </div>
            </div>
          </div>

          <div className="pt-11 px-6 pb-6 flex flex-col flex-grow">
            {/* Category pills */}
            {model.category && (
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[11px] font-bold tracking-wide px-2.5 py-1 rounded-full bg-emerald-900/90 text-emerald-300 border border-emerald-700/40">
                  {model.category}
                </span>
                {model.isFree && (
                  <span className="text-[11px] font-bold tracking-wide px-2.5 py-1 rounded-full bg-black text-[#F5F0E8] border border-black/20">
                    Free
                  </span>
                )}
              </div>
            )}

            {/* Model name */}
            <h3 className="text-xl font-bold text-[#0a0a0a] mb-1.5 group-hover:text-emerald-700 transition-colors leading-tight">
              {model.name}
            </h3>
            
            {/* Company & date */}
            <div className="flex items-center gap-2 text-[#5a5549] text-sm mb-3">
              <Building2 className="w-3.5 h-3.5" />
              <span>{model.company || 'Unknown Source'}</span>
              {model.releaseDate && (
                <>
                  <span className="text-[#c4bfb3]">•</span>
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{model.releaseDate}</span>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-[#5a5549] text-sm leading-relaxed mb-5 line-clamp-3">
              {model.short_description || model.description || 'No description available.'}
            </p>

            {/* Tags */}
            {model.tags?.length > 0 && (
              <div className="mt-auto pt-4 flex flex-wrap gap-1.5 border-t border-[#d4cfc5]">
                {model.tags.slice(0, 3).map((tag) => (
                  <div key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0a0a0a] text-[11px] font-medium text-[#F5F0E8] border border-black/20">
                    <Tag className="w-3 h-3" />
                    {tag}
                  </div>
                ))}
                {model.tags.length > 3 && (
                  <div className="px-2.5 py-1 rounded-full bg-[#0a0a0a] text-[11px] font-medium text-[#a09a8e] border border-black/20">
                    +{model.tags.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ModelCard;
