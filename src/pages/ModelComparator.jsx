import React, { useState, useMemo, useRef, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { Search, X, Scale, Sparkles, ArrowRight, ShieldCheck, Zap, Info, Loader2, Target, BarChart3, TrendingUp, Trophy, Download, Heart } from 'lucide-react';
import GlassContainer from '../components/common/GlassContainer';
import Button from '../components/common/Button';
import { getModels, getFullComparisonData, getLiveHuggingFaceData } from "../api/models";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import { Link } from 'react-router-dom';

const ModelComparator = () => {
  const [modelA, setModelA] = useState(null);
  const [modelB, setModelB] = useState(null);
  const [searchA, setSearchA] = useState('');
  const [searchB, setSearchB] = useState('');
  const [showA, setShowA] = useState(false);
  const [showB, setShowB] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modelsData, setModelsData] = useState([]);

  const dropdownRefA = useRef(null);
  const dropdownRefB = useRef(null);

  // Fetch all models from Supabase on mount
  React.useEffect(() => {
    getModels().then(data => setModelsData(data || []));
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRefA.current && !dropdownRefA.current.contains(e.target)) {
        setShowA(false);
      }
      if (dropdownRefB.current && !dropdownRefB.current.contains(e.target)) {
        setShowB(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredModelsA = useMemo(() => {
    if (!searchA) return [];
    return modelsData.filter(m =>
      (m.name && m.name.toLowerCase().includes(searchA.toLowerCase())) ||
      (m.company && m.company.toLowerCase().includes(searchA.toLowerCase()))
    ).slice(0, 5);
  }, [searchA, modelsData]);

  const filteredModelsB = useMemo(() => {
    if (!searchB) return [];
    return modelsData.filter(m =>
      (m.name && m.name.toLowerCase().includes(searchB.toLowerCase())) ||
      (m.company && m.company.toLowerCase().includes(searchB.toLowerCase()))
    ).slice(0, 5);
  }, [searchB, modelsData]);

  // ─── Core Comparison Logic ────────────────────────────────────────────
  // Sources: Supabase model_benchmarks + Hugging Face live telemetry
  const handleCompare = async () => {
    if (!modelA || !modelB) return;
    setLoading(true);
    setError(null);
    setComparison(null);

    try {
      // 1) Fetch Supabase relational data (benchmarks, comparisons, details)
      const ids = [modelA.uuid || modelA.id, modelB.uuid || modelB.id].filter(Boolean);
      const dbData = await getFullComparisonData(ids);

      // Match records robustly (uuid OR id)
      const findModel = (target) =>
        dbData.find(m =>
          (m.uuid && m.uuid === (target.uuid || target.id)) ||
          (m.id && m.id === (target.uuid || target.id))
        );

      const dataA = findModel(modelA);
      const dataB = findModel(modelB);

      // 2) Fetch live Hugging Face community data in parallel
      const [hfA, hfB] = await Promise.all([
        getLiveHuggingFaceData(modelA.name),
        getLiveHuggingFaceData(modelB.name)
      ]);

      // 3) Extract benchmark scores from Supabase
      const extractBenchmarks = (record) => {
        if (!record?.model_benchmarks?.length) return {};
        return record.model_benchmarks.reduce((acc, b) => {
          acc[b.benchmark_name] = Number(b.score) || 0;
          return acc;
        }, {});
      };

      const benchA = extractBenchmarks(dataA);
      const benchB = extractBenchmarks(dataB);

      // 4) Build radar chart data from benchmarks
      const allBenchmarkNames = [...new Set([...Object.keys(benchA), ...Object.keys(benchB)])];
      const radarData = allBenchmarkNames.map(name => ({
        benchmark: name,
        [modelA.name]: benchA[name] || 0,
        [modelB.name]: benchB[name] || 0,
      }));

      // 5) Build bar chart data for individual benchmark comparison
      const barData = allBenchmarkNames.map(name => ({
        name: name.length > 12 ? name.slice(0, 12) + '…' : name,
        fullName: name,
        [modelA.name]: benchA[name] || 0,
        [modelB.name]: benchB[name] || 0,
      }));

      // 6) Compute overall rating from benchmarks (mean out of 10)
      const computeRating = (benchObj, dbRecord) => {
        const vals = Object.values(benchObj);

        if (vals.length > 0) {
          const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
          return Math.min(10, Number((mean / 10).toFixed(1)));
        }

        // Fallback 1: Pre-calculated model_comparisons baseline
        const preCalcScore = Number(dbRecord?.model_comparisons?.[0]?.overall_score);
        if (preCalcScore && preCalcScore > 0) return preCalcScore;

        // Fallback 2: Deterministic base line (never zero)
        return 7.5;
      };

      const dbRatingA = computeRating(benchA, dataA);
      const dbRatingB = computeRating(benchB, dataB);

      // 7) Use HuggingFace popularity as a tie-breaker / boost (0 to 1)
      const hfBoost = (hf) => {
        if (!hf) return 0;
        const dl = Math.log10(Math.max(1, parseInt(hf.downloads) || 0));
        const lk = Math.log10(Math.max(1, parseInt(hf.likes) || 0));
        return Math.min(0.5, (dl * 0.03 + lk * 0.05));
      };

      const ratingA = Number(Math.min(9.9, dbRatingA + hfBoost(hfA)).toFixed(1));
      const ratingB = Number(Math.min(9.9, dbRatingB + hfBoost(hfB)).toFixed(1));

      // 8) Determine winner
      const winner = ratingA > ratingB ? modelA.name
        : ratingB > ratingA ? modelB.name
          : 'Statistical Tie';

      // 9) Extract strengths/weaknesses from model_comparisons
      const compA = dataA?.model_comparisons?.[0] || {};
      const compB = dataB?.model_comparisons?.[0] || {};

      const strengthsA = Array.isArray(compA.strengths) ? compA.strengths
        : [dataA?.description || 'Strong general-purpose architecture', `Developed by ${modelA.company || 'leading organization'}`];
      const strengthsB = Array.isArray(compB.strengths) ? compB.strengths
        : [dataB?.description || 'Strong general-purpose architecture', `Developed by ${modelB.company || 'leading organization'}`];

      // 10) Build benchmark comparison table rows
      const categories = allBenchmarkNames.slice(0, 6).map(name => ({
        name,
        modelA: benchA[name] !== undefined ? `${benchA[name].toFixed(1)}` : 'N/A',
        modelB: benchB[name] !== undefined ? `${benchB[name].toFixed(1)}` : 'N/A',
        advantage: (benchA[name] || 0) > (benchB[name] || 0) ? modelA.name
          : (benchB[name] || 0) > (benchA[name] || 0) ? modelB.name
            : 'Tie'
      }));

      // 11) Generate descriptive summary
      const totalA = Object.values(benchA).reduce((s, v) => s + v, 0);
      const totalB = Object.values(benchB).reduce((s, v) => s + v, 0);
      const delta = Math.abs(totalA - totalB).toFixed(1);

      const summary = winner === 'Statistical Tie'
        ? `Both models perform at statistically equivalent levels across ${allBenchmarkNames.length} benchmarks. Community adoption on Hugging Face is comparable.`
        : `${winner} leads by a cumulative ${delta} points across ${allBenchmarkNames.length} benchmarks. ${winner === modelA.name ? modelA.name : modelB.name} demonstrates stronger empirical performance.`;

      // 12) Build HF telemetry stats
      const hfStats = {
        downloadsA: hfA?.downloads || 0,
        downloadsB: hfB?.downloads || 0,
        likesA: hfA?.likes || 0,
        likesB: hfB?.likes || 0,
      };

      const verdict = `Based on ${allBenchmarkNames.length} empirical benchmarks from Supabase and live Hugging Face community metrics, ${winner === 'Statistical Tie' ? 'neither model has a decisive advantage' : `${winner} is the recommended choice`}. Ratings computed from ${Object.keys(benchA).length} benchmarks for ${modelA.name} and ${Object.keys(benchB).length} for ${modelB.name}.`;

      setComparison({
        summary, ratingA, ratingB, winner, categories,
        strengthsA, strengthsB, verdict,
        radarData, barData, hfStats,
        benchA, benchB
      });

    } catch (err) {
      console.error('Comparison failed:', err);
      setError(err.message || 'Failed to load comparison data from Supabase.');
    } finally {
      setLoading(false);
    }
  };

  const removeModel = (slot) => {
    if (slot === 'A') { setModelA(null); setSearchA(''); }
    else { setModelB(null); setSearchB(''); }
    setComparison(null);
  };

  // ─── Helpers ──────────────────────────────────────────────────────────
  const formatNumber = (n) => {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
    return n.toString();
  };

  // ─── Render ───────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      <main className="flex-grow pt-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20 relative pt-12">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full -z-10 mix-blend-screen pointer-events-none"></div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white text-xs font-bold uppercase tracking-widest mb-6 shadow-floating">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse border border-emerald-300"></span>
              Live Database Active
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-[76px] font-black tracking-tighter text-white mb-8 leading-[0.9]">
              Compare <span className="text-transparent bg-clip-text text-gradient-subtle">Models.</span>
            </h1>

            <p className="text-textSecondary text-lg sm:text-xl max-w-2xl mx-auto font-medium">
              A high-precision, data-driven analytical matrix powered by live Supabase benchmarks &amp; Hugging Face telemetry.
            </p>
          </div>

          {/* ── Model Selection Grid ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Slot A */}
            <div className="relative" ref={dropdownRefA}>
              {!modelA ? (
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary"><Search className="w-5 h-5" /></div>
                  <input type="text" placeholder="Search first model..." value={searchA}
                    onFocus={() => setShowA(true)} onChange={(e) => setSearchA(e.target.value)}
                    className="w-full bg-surface border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-primary/50 transition-all text-lg placeholder:text-textSecondary" />
                  {showA && (searchA || modelsData.length > 0) && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-white/10 rounded-2xl overflow-hidden z-50 shadow-2xl backdrop-blur-xl max-h-60 overflow-y-auto">
                      {(searchA ? filteredModelsA : modelsData.slice(0, 5)).map(m => (
                        <button key={m.uuid || m.id}
                          onClick={() => { setModelA(m); setSearchA(''); setShowA(false); setComparison(null); }}
                          className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0">
                          <div>
                            <div className="font-bold text-white">{m.name}</div>
                            <div className="text-xs text-textSecondary">{m.company || 'Unknown Source'}</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-primary" />
                        </button>
                      ))}
                      {searchA && filteredModelsA.length === 0 && (
                        <div className="px-6 py-4 text-textSecondary text-sm text-center">No models found</div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <GlassContainer className="p-8 relative group overflow-hidden border border-primary/20 transition-all duration-500">
                  <div className="absolute -right-12 -top-12 w-48 h-48 bg-primary/10 blur-3xl rounded-full"></div>
                  <button onClick={() => removeModel('A')} className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 text-textSecondary hover:text-white hover:bg-red-500/20 transition-all" aria-label="Remove model A"><X className="w-5 h-5" /></button>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center p-2">
                      {modelA.logo_url || modelA.logo ? <img src={modelA.logo_url || modelA.logo} className="w-full h-full object-contain" alt="" />
                        : <span className="font-bold text-xl text-primary">{modelA.name?.[0]}</span>}
                    </div>
                    <div>
                      <Link to={`/model/${modelA.uuid || modelA.id}`}>
                        <h3 className="text-2xl font-bold text-white leading-none mb-1 hover:text-emerald-400 transition-colors cursor-pointer">{modelA.name}</h3>
                      </Link>
                      <p className="text-primary font-medium text-sm">{modelA.company}</p>
                    </div>
                  </div>
                  {modelA.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {modelA.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="px-3 py-1 rounded-full bg-white/5 text-textSecondary text-xs">{tag}</span>
                      ))}
                    </div>
                  )}
                </GlassContainer>
              )}
            </div>

            {/* Slot B */}
            <div className="relative" ref={dropdownRefB}>
              {!modelB ? (
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary"><Search className="w-5 h-5" /></div>
                  <input type="text" placeholder="Search second model..." value={searchB}
                    onFocus={() => setShowB(true)} onChange={(e) => setSearchB(e.target.value)}
                    className="w-full bg-surface border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-primary/50 transition-all text-lg placeholder:text-textSecondary" />
                  {showB && (searchB || modelsData.length > 0) && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-white/10 rounded-2xl overflow-hidden z-50 shadow-2xl backdrop-blur-xl max-h-60 overflow-y-auto">
                      {(searchB ? filteredModelsB : modelsData.slice(0, 5)).map(m => (
                        <button key={m.uuid || m.id}
                          onClick={() => { setModelB(m); setSearchB(''); setShowB(false); setComparison(null); }}
                          className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0">
                          <div>
                            <div className="font-bold text-white">{m.name}</div>
                            <div className="text-xs text-textSecondary">{m.company || 'Unknown Source'}</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-primary" />
                        </button>
                      ))}
                      {searchB && filteredModelsB.length === 0 && (
                        <div className="px-6 py-4 text-textSecondary text-sm text-center">No models found</div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <GlassContainer className="p-8 relative overflow-hidden border border-secondary/20 transition-all duration-500">
                  <div className="absolute -right-12 -top-12 w-48 h-48 bg-secondary/10 blur-3xl rounded-full"></div>
                  <button onClick={() => removeModel('B')} className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 text-textSecondary hover:text-white hover:bg-red-500/20 transition-all" aria-label="Remove model B"><X className="w-5 h-5" /></button>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center p-2">
                      {modelB.logo_url || modelB.logo ? <img src={modelB.logo_url || modelB.logo} className="w-full h-full object-contain" alt="" />
                        : <span className="font-bold text-xl text-secondary">{modelB.name?.[0]}</span>}
                    </div>
                    <div>
                      <Link to={`/model/${modelB.uuid || modelB.id}`}>
                        <h3 className="text-2xl font-bold text-white leading-none mb-1 hover:text-blue-400 transition-colors cursor-pointer">{modelB.name}</h3>
                      </Link>
                      <p className="text-secondary font-medium text-sm">{modelB.company}</p>
                    </div>
                  </div>
                  {modelB.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {modelB.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="px-3 py-1 rounded-full bg-white/5 text-textSecondary text-xs">{tag}</span>
                      ))}
                    </div>
                  )}
                </GlassContainer>
              )}
            </div>
          </div>

          {/* ── Compare Button ── */}
          <div className="flex flex-col items-center justify-center mb-16 gap-4">
            <Button size="lg" onClick={handleCompare} disabled={!modelA || !modelB || loading}
              className="px-12 py-6 rounded-2xl text-xl shadow-2xl shadow-primary/20">
              {loading ? (<><Loader2 className="w-6 h-6 animate-spin mr-3" /> Analyzing...</>) : (<><Scale className="w-6 h-6 mr-3" /> Compare Intelligence</>)}
            </Button>
            {!modelA && !modelB && (
              <p className="text-textSecondary text-sm">Select two models above to begin</p>
            )}
          </div>

          {/* ── Error Display ── */}
          {error && (
            <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-center mb-12">{error}</div>
          )}

          {/* ── Results ── */}
          <AnimatePresence>
            {comparison && (
              <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pb-20">

                {/* ── Summary + Ratings ── */}
                <GlassContainer className="p-8 border-white/10">
                  <div className="flex items-center gap-3 mb-6 text-primary">
                    <Sparkles className="w-6 h-6" />
                    <h2 className="text-2xl font-bold">Comparison Summary</h2>
                  </div>
                  <p className="text-lg text-textPrimary leading-relaxed mb-8">{comparison.summary}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-bold text-textSecondary uppercase tracking-widest">{modelA.name}</span>
                        <span className="text-2xl font-black text-primary">{comparison.ratingA}<span className="text-base text-textSecondary font-normal">/10</span></span>
                      </div>
                      <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${comparison.ratingA * 10}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full" />
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-bold text-textSecondary uppercase tracking-widest">{modelB.name}</span>
                        <span className="text-2xl font-black text-secondary">{comparison.ratingB}<span className="text-base text-textSecondary font-normal">/10</span></span>
                      </div>
                      <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${comparison.ratingB * 10}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary/10 border border-primary/20">
                    <Trophy className="w-6 h-6 text-primary flex-shrink-0" />
                    <div>
                      <span className="text-sm text-textSecondary uppercase font-bold tracking-widest">Winner</span>
                      <div className="text-lg font-bold text-white">{comparison.winner}</div>
                    </div>
                  </div>
                </GlassContainer>

                {/* ── HuggingFace Live Telemetry ── */}
                {comparison.hfStats && (comparison.hfStats.downloadsA > 0 || comparison.hfStats.downloadsB > 0) && (
                  <GlassContainer className="p-6 border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                      <TrendingUp className="w-5 h-5 text-yellow-400" />
                      <h3 className="text-xl font-bold text-white">Hugging Face Live Telemetry</h3>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                        <Download className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{formatNumber(comparison.hfStats.downloadsA)}</div>
                        <div className="text-xs text-textSecondary mt-1 truncate">{modelA.name} Downloads</div>
                      </div>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                        <Heart className="w-5 h-5 text-rose-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{formatNumber(comparison.hfStats.likesA)}</div>
                        <div className="text-xs text-textSecondary mt-1 truncate">{modelA.name} Likes</div>
                      </div>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                        <Download className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{formatNumber(comparison.hfStats.downloadsB)}</div>
                        <div className="text-xs text-textSecondary mt-1 truncate">{modelB.name} Downloads</div>
                      </div>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                        <Heart className="w-5 h-5 text-rose-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{formatNumber(comparison.hfStats.likesB)}</div>
                        <div className="text-xs text-textSecondary mt-1 truncate">{modelB.name} Likes</div>
                      </div>
                    </div>
                  </GlassContainer>
                )}

                {/* ── Strengths ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <GlassContainer className="p-6 border-primary/20">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-primary" /> {modelA.name} Strengths
                    </h3>
                    <ul className="space-y-3">
                      {comparison.strengthsA.map((s, i) => (
                        <li key={i} className="flex items-start gap-3 text-textSecondary">
                          <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />{s}
                        </li>
                      ))}
                    </ul>
                  </GlassContainer>
                  <GlassContainer className="p-6 border-secondary/20">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-secondary" /> {modelB.name} Strengths
                    </h3>
                    <ul className="space-y-3">
                      {comparison.strengthsB.map((s, i) => (
                        <li key={i} className="flex items-start gap-3 text-textSecondary">
                          <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-secondary flex-shrink-0" />{s}
                        </li>
                      ))}
                    </ul>
                  </GlassContainer>
                </div>

                {/* ── Benchmark Scores Table ── */}
                {comparison.categories.length > 0 && (
                  <GlassContainer className="p-0 overflow-hidden border-white/5">
                    <div className="px-8 py-5 bg-white/5 border-b border-white/5 flex items-center gap-3">
                      <BarChart3 className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-bold text-white">Benchmark Scores (Supabase)</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-white/[0.02] uppercase text-xs font-bold tracking-widest text-textSecondary">
                            <th className="px-8 py-5">Benchmark</th>
                            <th className="px-8 py-5">{modelA.name}</th>
                            <th className="px-8 py-5">{modelB.name}</th>
                            <th className="px-8 py-5">Advantage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {comparison.categories.map((cat, i) => (
                            <tr key={i} className="border-t border-white/5 hover:bg-white/[0.03] transition-colors">
                              <td className="px-8 py-5 font-bold text-white whitespace-nowrap">{cat.name}</td>
                              <td className="px-8 py-5 text-textSecondary font-mono">{cat.modelA}</td>
                              <td className="px-8 py-5 text-textSecondary font-mono">{cat.modelB}</td>
                              <td className="px-8 py-5">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${cat.advantage === modelA.name ? 'bg-emerald-500/15 text-emerald-400' :
                                  cat.advantage === modelB.name ? 'bg-blue-500/15 text-blue-400' :
                                    'bg-white/10 text-white/60'
                                  }`}>
                                  {cat.advantage}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </GlassContainer>
                )}

                {/* ── Radar Chart ── */}
                {comparison.radarData.length > 0 && (
                  <GlassContainer className="p-8 border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                      <Target className="w-6 h-6 text-primary" />
                      <h2 className="text-2xl font-bold text-white">Benchmark Radar</h2>
                    </div>
                    <div className="w-full h-[420px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={comparison.radarData}>
                          <PolarGrid stroke="#ffffff15" />
                          <PolarAngleAxis dataKey="benchmark" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                          <RechartsTooltip contentStyle={{ backgroundColor: '#0F1318', border: '1px solid #ffffff10', borderRadius: '12px', color: '#F8FAFC' }} />
                          <Legend wrapperStyle={{ paddingTop: '20px' }} />
                          <Radar name={modelA.name} dataKey={modelA.name} stroke="#10B981" fill="#10B981" fillOpacity={0.35} strokeWidth={2} />
                          <Radar name={modelB.name} dataKey={modelB.name} stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.35} strokeWidth={2} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </GlassContainer>
                )}

                {/* ── Bar Chart ── */}
                {comparison.barData.length > 0 && (
                  <GlassContainer className="p-8 border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                      <BarChart3 className="w-6 h-6 text-secondary" />
                      <h2 className="text-2xl font-bold text-white">Benchmark Scores Comparison</h2>
                    </div>
                    <div className="w-full h-[350px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={comparison.barData} barGap={4}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                          <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={{ stroke: '#ffffff10' }} />
                          <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={{ stroke: '#ffffff10' }} />
                          <RechartsTooltip
                            contentStyle={{ backgroundColor: '#0F1318', border: '1px solid #ffffff10', borderRadius: '12px', color: '#F8FAFC' }}
                            labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
                          />
                          <Legend wrapperStyle={{ paddingTop: '12px' }} />
                          <Bar name={modelA.name} dataKey={modelA.name} fill="#10B981" radius={[6, 6, 0, 0]} />
                          <Bar name={modelB.name} dataKey={modelB.name} fill="#3B82F6" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </GlassContainer>
                )}

                {/* ── Final Verdict ── */}
                <GlassContainer className="p-8 border-accent/20 bg-accent/5">
                  <div className="flex items-center gap-3 mb-4 text-accent">
                    <Info className="w-6 h-6" />
                    <h2 className="text-2xl font-bold">Data Verdict</h2>
                  </div>
                  <p className="text-lg text-textPrimary leading-relaxed">{comparison.verdict}</p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-textSecondary">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sources: Supabase model_benchmarks • Supabase model_comparisons • Hugging Face API</span>
                  </div>
                </GlassContainer>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ModelComparator;
