import React from 'react';
import { Github, Heart, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="relative border-t border-white/[0.06] mt-20 overflow-hidden">
      {/* Ambient footer glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/[0.04] blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          
          {/* Left — Branding & Creator */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <span className="text-white font-black text-lg">M</span>
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                Model<span className="text-emerald-400">Mapper</span>
              </span>
            </div>
            <p className="text-textSecondary mb-6 max-w-sm leading-relaxed">
              Your intelligent companion for navigating the AI model landscape — 
              search, learn, compare, and understand why every model exists.
            </p>

            {/* GitHub link */}
            <a 
              href="https://github.com/thekrishmellow" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white hover:bg-white/[0.08] hover:border-emerald-500/30 transition-all duration-300 group"
            >
              <Github className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              <div>
                <div className="text-sm font-bold">Krishna Bhatia</div>
                <div className="text-xs text-textSecondary">@thekrishmellow</div>
              </div>
            </a>
          </div>

          {/* Middle — App Navigation */}
          <div className="md:col-span-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-6">Navigate</h4>
            <ul className="space-y-3 text-textSecondary">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  Discover Models
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  Compare Models
                </Link>
              </li>
              <li>
                <Link to="/learning" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  Learning Hub
                </Link>
              </li>
            </ul>
          </div>

          {/* Right — Real Resources */}
          <div className="md:col-span-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-6">Resources</h4>
            <ul className="space-y-3 text-textSecondary">
              <li>
                <a href="https://huggingface.co/models" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5" /> Hugging Face Models
                </a>
              </li>
              <li>
                <a href="https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5" /> Open LLM Leaderboard
                </a>
              </li>
              <li>
                <a href="https://arxiv.org/list/cs.AI/recent" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5" /> ArXiv AI Papers
                </a>
              </li>
              <li>
                <a href="https://paperswithcode.com/" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5" /> Papers With Code
                </a>
              </li>
              <li>
                <a href="https://github.com/thekrishmellow" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                  <Github className="w-3.5 h-3.5" /> Project Source Code
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar — Made with love */}
        <div className="border-t border-white/[0.06] mt-14 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-textSecondary">Made with</span>
            <Heart className="w-4 h-4 text-red-400 fill-red-400 animate-pulse" />
            <span className="text-textSecondary">by</span>
            <a 
              href="https://github.com/thekrishmellow" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-white font-bold hover:text-emerald-400 transition-colors"
            >
              Krishna Bhatia
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-wide">
              Scaler School of Technology
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
