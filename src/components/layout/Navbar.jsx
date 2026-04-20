import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { supabase } from '../../api/supabase';

const navLinks = [
  { to: '/', label: 'Discover' },
  { to: '/compare', label: 'Compare' },
  { to: '/learning', label: 'Learning' },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const menuRef = useRef(null);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close mobile menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    if (mobileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileOpen]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav ref={menuRef} className="sticky top-3 z-50 mx-3 sm:mx-4 lg:mx-auto max-w-4xl rounded-full bg-emerald-950/85 backdrop-blur-2xl border border-emerald-800/25 shadow-[0_4px_24px_rgba(4,120,87,0.12)] px-5 py-2 mb-2 transition-all">
      <div className="flex items-center justify-between">
        {/* Logo — branded "M" mark */}
        <Link to="/" className="flex items-center gap-2.5 group" aria-label="Home">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 group-hover:scale-105 transition-all">
            <span className="text-white font-black text-sm tracking-tighter leading-none">M</span>
          </div>
          <span className="hidden sm:inline text-sm font-bold text-white tracking-tight">
            Model<span className="text-emerald-400">Mapper</span>
          </span>
        </Link>

        {/* Desktop Nav Links & Auth */}
        <div className="hidden md:flex items-center gap-2">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                isActive(to)
                  ? 'text-white bg-white/10 font-semibold'
                  : 'text-emerald-200/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {label}
            </Link>
          ))}
          
          <div className="w-[1px] h-4 bg-emerald-800/40 mx-1"></div>
          
          <button 
            onClick={handleSignOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-emerald-300/60 hover:text-white hover:bg-white/5 transition-all"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 text-emerald-300/70 hover:text-white transition-colors rounded-lg"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden mt-2 pt-2 pb-1 border-t border-emerald-800/30 flex flex-col gap-0.5">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive(to)
                  ? 'text-white bg-white/10 font-semibold'
                  : 'text-emerald-200/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {label}
            </Link>
          ))}
          <button 
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-emerald-300/60 hover:text-white hover:bg-white/5 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
