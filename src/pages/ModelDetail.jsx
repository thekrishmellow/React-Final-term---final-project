import React, { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ModelHeader from '../components/details/ModelHeader';
import NewsSection from '../components/details/NewsSection';
import UseCasesSection from '../components/details/UseCasesSection';
import HowItWorks from '../components/details/HowItWorks';
import FlashcardDeck from '../components/details/FlashcardDeck';
import { ArrowLeft, Share2, Bookmark, Sparkles, Loader2, Target, Zap, Activity, BarChart3, AlertTriangle, MessageSquare } from 'lucide-react';
import Button from '../components/common/Button';
import { getModelById, getLiveHuggingFaceData } from '../api/models';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, PolarRadiusAxis, Tooltip as RechartsTooltip } from "recharts";

const ModelDetail = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [model, setModel] = useState(null);
  const [hfData, setHfData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shareToast, setShareToast] = useState(false);

  useEffect(() => {
    const loadModel = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Fetch from custom Supabase API architecture
        const dbModel = await getModelById(id);
        const details = dbModel.model_details?.[0] || {};
        
        // Unify properties seamlessly for premium UI child components
        const unifiedModel = {
          ...dbModel,
          id: dbModel.uuid || dbModel.id,
          logo: dbModel.logo_url || dbModel.logo,
          description: dbModel.short_description || dbModel.description || details.overview,
          // Support both array of strings (new schema) and array of objects (legacy layout logic)
          useCasesRaw: details.use_cases || dbModel.useCases || [], 
          details: details
        };
        
        setModel(unifiedModel);

        // Fetch Hugging Face live telemetry concurrently
        getLiveHuggingFaceData(dbModel.name).then(setHfData);

      } catch (err) {
        console.error("Supabase API DB Fetch Failed: ", err.message);
        setError("Model not found in our directory database.");
      } finally {
        setLoading(false);
      }
    };

    loadModel();
  }, [id, searchParams]);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${model?.name} — ModelMapper`,
          text: `Check out ${model?.name} on ModelMapper`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareToast(true);
        setTimeout(() => setShareToast(false), 2000);
      }
    } catch {
      // User cancelled share
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="relative">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
          <Sparkles className="w-6 h-6 text-accent absolute top-0 right-0 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold text-white mt-6 mb-2">Gathering AI Insights...</h2>
        <p className="text-textSecondary">Loading model data from the database</p>
      </div>
    );
  }

  if (error || !model) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Model Not Found</h1>
        <p className="text-textSecondary mb-8 text-lg max-w-md">{error || "The model you're looking for doesn't exist or has been removed."}</p>
        <Link to="/">
          <Button variant="outline">Back to Discovery</Button>
        </Link>
      </div>
    );
  }

  // Calculate radar graph data specifically for Recharts integration
  const vector = model.model_comparisons?.[0]?.comparison_vector || {};
  const vectorEntries = Object.entries(vector);
  const graphData = vectorEntries.map(([k, v]) => ({
    subject: k,
    value: v
  }));

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      <main className="flex-grow pt-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="flex items-center gap-2 text-textSecondary hover:text-white transition-all group">
              <div className="p-2 rounded-xl bg-white/5 group-hover:bg-primary/20 group-hover:text-primary transition-all">
                <ArrowLeft className="w-5 h-5" />
              </div>
              <span className="font-medium hidden sm:inline">Discovery Hub</span>
            </Link>
            
            <div className="flex items-center gap-3 relative">
              <button 
                onClick={handleShare}
                className="p-2.5 rounded-xl bg-white/5 text-textSecondary hover:text-white hover:bg-white/10 transition-all"
                aria-label="Share"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button 
                className="p-2.5 rounded-xl bg-white/5 text-textSecondary hover:text-white hover:bg-white/10 transition-all"
                aria-label="Bookmark"
              >
                <Bookmark className="w-5 h-5" />
              </button>
              {shareToast && (
                <div className="absolute -bottom-10 right-0 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold whitespace-nowrap animate-in fade-in slide-in-from-top-2">
                  Link copied!
                </div>
              )}
            </div>
          </div>

          <ModelHeader model={model} />
          
          <div className="space-y-12 pb-20">
            {model.details?.overview && (
              <section className="glass-panel p-8 rounded-3xl border border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 group-hover:bg-primary/10 transition-colors" />
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                  <Target className="w-6 h-6 text-primary" />
                  Technical Overview
                </h2>
                <p className="text-textSecondary leading-relaxed text-lg">{model.details.overview}</p>
              </section>
            )}

            {/* If Strengths injected via Supabase schema, render beautifully */}
            {(model.details?.strengths?.length > 0 || model.model_comparisons?.[0]?.strengths?.length > 0) && (
              <section className="glass-panel p-8 rounded-3xl border border-white/5 relative overflow-hidden">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Zap className="w-6 h-6 text-accent" />
                  Core Strengths
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(model.details?.strengths || []).map((s, i) => (
                    <div key={i} className="flex items-start gap-3 bg-white/5 border border-white/5 p-4 rounded-2xl">
                      <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                      <span className="text-textSecondary">{s}</span>
                    </div>
                  ))}
                  {/* Handle new relational schema strengths too */}
                  {(model.model_comparisons?.[0]?.strengths || []).map((s, i) => (
                     <div key={`rel-${i}`} className="flex items-start gap-3 bg-white/5 border border-white/5 p-4 rounded-2xl">
                       <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                       <span className="text-textSecondary">{s}</span>
                     </div>
                  ))}
                </div>
              </section>
            )}

            {/* Weaknesses */}
            {model.model_comparisons?.[0]?.weaknesses?.length > 0 && (
              <section className="glass-panel p-8 rounded-3xl border border-white/5 relative overflow-hidden">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                  Weaknesses
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {model.model_comparisons[0].weaknesses.map((w, i) => (
                    <div key={i} className="flex items-start gap-3 bg-red-500/5 border border-red-500/10 p-4 rounded-2xl">
                      <div className="w-2 h-2 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                      <span className="text-textSecondary">{w}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Use Case Scores */}
            {model.model_comparisons?.[0]?.use_case_scores && Object.keys(model.model_comparisons[0].use_case_scores).length > 0 && (
              <section className="glass-panel p-8 rounded-3xl border border-white/5">
                 <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <BarChart3 className="w-6 h-6 text-primary" />
                  Use Case Scores
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(model.model_comparisons[0].use_case_scores).map(([k, v]) => (
                    <div key={k} className="p-4 bg-white/5 border border-white/5 rounded-2xl text-center">
                       <div className="text-sm text-textSecondary uppercase tracking-wider mb-2">{k}</div>
                       <div className="text-3xl font-black text-white">{v}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* AI Vector Signature (Radar Chart) */}
            {graphData.length > 0 && (
              <section className="glass-panel p-8 rounded-3xl border border-white/5 w-full overflow-hidden">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Target className="w-6 h-6 text-accent" />
                  Intelligence Signature
                </h2>
                
                {/* Dynamically sorted AI insight layer */}
                {vectorEntries.length > 0 && (
                  <div className="mb-8 p-5 rounded-2xl bg-accent/5 border border-accent/20 flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
                    <Sparkles className="w-6 h-6 text-accent flex-shrink-0 sm:mt-1" />
                    <p className="text-textSecondary text-lg leading-relaxed">
                      <span className="text-white font-bold tracking-wide">Automated Matrix Analysis: </span> 
                      {model.name} empirically performs strongest in <span className="text-emerald-400 font-black">{vectorEntries.sort((a, b) => b[1] - a[1])[0]?.[0] || 'benchmark consistency'}</span> 
                      {" "}and scores lowest in <span className="text-red-400 font-black">{[...vectorEntries].sort((a, b) => a[1] - b[1])[0]?.[0] || 'edge variations'}</span>.
                    </p>
                  </div>
                )}
                
                <div className="w-full h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={graphData}>
                      <PolarGrid stroke="#ffffff30" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#0A0D10', border: '1px solid #10B981', borderRadius: '16px', color: '#F8FAFC' }} 
                        itemStyle={{ color: '#10B981', fontWeight: 'bold' }} 
                      />
                      <Radar name={model.name} dataKey="value" stroke="#10B981" fill="#10B981" fillOpacity={0.4} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )}

            {/* Benchmarks */}
            {model.model_benchmarks?.length > 0 && (
               <section className="glass-panel p-8 rounded-3xl border border-white/5">
                 <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Activity className="w-6 h-6 text-secondary" />
                  Benchmarks
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {model.model_benchmarks.map((b, i) => {
                    // Safe parsing valve so string-based benchmarks (like "Native" or "12k") don't crash into NaN
                    const isNumber = !isNaN(parseFloat(b.score)) && isFinite(b.score);
                    const displayScore = isNumber ? Math.round(Number(b.score)) : b.score;

                    return (
                      <div key={i} className="flex flex-col justify-between p-4 bg-white/5 border border-white/5 hover:border-white/10 transition-colors rounded-2xl h-[100px]">
                        <span className="text-xs font-bold text-textSecondary uppercase tracking-wider">{b.benchmark_name}</span>
                        <b className="text-3xl font-black text-white tracking-tight">{displayScore}</b>
                      </div>
                    );
                  })}
                </div>
               </section>
            )}

            {/* Hugging Face Native Live Telemetry */}
            <section className="glass-panel p-8 rounded-3xl border border-blue-500/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 group-hover:bg-blue-500/10 transition-colors" />
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span className="text-2xl">🤗</span>
                Hugging Face Telemetry
                <span className="px-2 py-0.5 ml-2 rounded text-[10px] uppercase font-black tracking-widest bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">Live</span>
              </h2>
              
              {hfData ? (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                     <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                       <div className="text-xs text-textSecondary uppercase font-bold tracking-wider mb-1">Downloads (30d)</div>
                       <div className="text-2xl font-black text-white">
                          {hfData.downloads > 1000 ? (hfData.downloads / 1000).toFixed(1) + 'k' : hfData.downloads || 0}
                       </div>
                     </div>
                     <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                       <div className="text-xs text-textSecondary uppercase font-bold tracking-wider mb-1">Community Likes</div>
                       <div className="text-2xl font-black text-white">{hfData.likes || 0}</div>
                     </div>
                     <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-center flex flex-col justify-center col-span-2">
                       <div className="text-xs text-textSecondary uppercase font-bold tracking-wider mb-2">Primary Network Pipeline</div>
                       <div className="text-xl font-bold text-blue-400 capitalize">{hfData.pipeline_tag?.replace(/-/g, ' ') || "General Weights"}</div>
                     </div>
                  </div>

                  {hfData.tags && hfData.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-white/5">
                      <div className="text-xs font-bold text-textSecondary uppercase mr-2 flex items-center">Meta Tags:</div>
                      {hfData.tags.filter(t => !t.includes(':')).slice(0, 8).map(tag => (
                        <span key={tag} className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 bg-black/20 border border-white/5 rounded-2xl">
                  <div className="text-blue-500/50 mb-3 text-4xl">📴</div>
                  <h3 className="text-white font-bold mb-1">Private or Unlisted Model</h3>
                  <p className="text-textSecondary text-sm text-center max-w-sm">No exact public repository found on the Hugging Face global network. This network telemetry only tracks open-source weights.</p>
                </div>
              )}
            </section>

            {/* Community Reviews */}
            {model.model_reviews?.length > 0 && (
               <section className="glass-panel p-8 rounded-3xl border border-white/5">
                 <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <MessageSquare className="w-6 h-6 text-emerald-400" />
                  Community Insights
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {model.model_reviews.slice(0, 2).map((r, i) => (
                    <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-3xl group hover:border-emerald-500/30 transition-colors">
                       <div className="flex justify-between items-start mb-4">
                         <b className="text-white text-lg">{r.title}</b>
                         <div className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full text-xs font-bold">
                           ⬆ {r.upvotes}
                         </div>
                       </div>
                       <p className="text-textSecondary line-clamp-3">{r.content}</p>
                    </div>
                  ))}
                </div>
               </section>
            )}

            <NewsSection modelId={model.id} modelName={model.name} />
            <UseCasesSection useCases={model.useCasesRaw || model.useCases} />
            <HowItWorks modelName={model.name} />
            <FlashcardDeck modelId={model.id} modelName={model.name} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ModelDetail;
