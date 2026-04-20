import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import { ArrowRight, Search, BookOpen, Scale, Newspaper } from 'lucide-react';

const Hero = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef(null);

  // Track mouse position relative to hero for parallax effects
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      setMousePos({ x, y });
    };

    const el = heroRef.current;
    if (el) el.addEventListener('mousemove', handleMouseMove);
    return () => { if (el) el.removeEventListener('mousemove', handleMouseMove); };
  }, []);

  return (
    <div ref={heroRef} className="relative pt-12 pb-16 px-6 overflow-hidden">
      {/* Spinning orbital rings — react to mouse with subtle parallax */}
      <div 
        className="absolute top-1/2 left-1/2 w-[900px] h-[900px] border border-white/[0.03] rounded-full -z-10 animate-[spin_80s_linear_infinite]"
        style={{ transform: `translate(-50%, -50%) translate(${mousePos.x * 15}px, ${mousePos.y * 15}px)` }}
      />
      <div 
        className="absolute top-1/2 left-1/2 w-[650px] h-[650px] border border-emerald-500/[0.06] rounded-full -z-10 animate-[spin_40s_linear_infinite_reverse]"
        style={{ transform: `translate(-50%, -50%) translate(${mousePos.x * -10}px, ${mousePos.y * -10}px)` }}
      />
      <div 
        className="absolute top-1/2 left-1/2 w-[400px] h-[400px] border border-emerald-400/[0.08] rounded-full -z-10 animate-[spin_25s_linear_infinite]"
        style={{ transform: `translate(-50%, -50%) translate(${mousePos.x * 20}px, ${mousePos.y * 20}px)` }}
      />
      
      {/* Ambient glow blobs — shift with cursor for depth */}
      <div 
        className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/[0.06] blur-[180px] rounded-full -z-10 transition-transform duration-1000 ease-out"
        style={{ transform: `translate(${mousePos.x * 40}px, ${mousePos.y * 40}px)` }}
      />
      <div 
        className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-emerald-800/10 blur-[150px] rounded-full -z-10 transition-transform duration-1000 ease-out"
        style={{ transform: `translate(${mousePos.x * -30}px, ${mousePos.y * -30}px)` }}
      />

      <div className="max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Status pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-textSecondary text-xs font-bold uppercase tracking-[0.2em] mb-8 hover:bg-white/[0.07] transition-colors cursor-default">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Search • Learn • Compare • Understand
          </div>

          {/* Main heading — with mouse-reactive subtle tilt */}
          <motion.h1 
            className="text-6xl md:text-[96px] font-black tracking-tighter text-white leading-[0.9] mb-6"
            style={{
              transform: `perspective(1000px) rotateX(${mousePos.y * -2}deg) rotateY(${mousePos.x * 2}deg)`,
            }}
          >
            Model<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5F0E8] via-emerald-400 to-emerald-600">Mapper.</span>
          </motion.h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-textSecondary mb-5 leading-relaxed max-w-3xl mx-auto font-medium">
            Your intelligent companion for navigating the AI landscape. We search, learn, compare, 
            and gather knowledge through <span className="text-white">real-world articles</span>, <span className="text-emerald-400">live benchmarks</span>, 
            and <span className="text-[#F5F0E8]">hands-on application-based understanding</span> — 
            uncovering not just <em>what</em> a model does, but <em>why</em> it exists.
          </p>

          <p className="text-base text-textSecondary/70 mb-10 max-w-2xl mx-auto">
            From GPT to Gemini, LLaMA to Mistral — every model has a story. We map it.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
            <Link to="/compare">
              <Button className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 text-lg shadow-glow-primary">
                Let's Compare Models <Scale className="w-5 h-5" />
              </Button>
            </Link>
            <a href="#discover">
              <Button variant="secondary" className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 text-lg">
                Explore Directory <ArrowRight className="w-5 h-5" />
              </Button>
            </a>
          </div>

          {/* Feature pills — with magnetic hover */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            {[
              { icon: Search, label: 'Search Models', desc: 'Find any AI model instantly' },
              { icon: BookOpen, label: 'Learn & Study', desc: 'Flashcards & deep dives' },
              { icon: Scale, label: 'Compare Side-by-Side', desc: 'Benchmark-driven analysis' },
              { icon: Newspaper, label: 'Latest Research', desc: 'Articles & breakthroughs' },
            ].map(({ icon: Icon, label, desc }) => (
              <motion.div
                key={label}
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm px-5 py-3 rounded-2xl cursor-default hover:border-emerald-500/25 hover:bg-white/[0.06] transition-all duration-300 group"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:scale-110 transition-all">
                  <Icon className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-left">
                  <div className="text-white font-semibold text-sm">{label}</div>
                  <div className="text-textSecondary text-xs">{desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Hero;
