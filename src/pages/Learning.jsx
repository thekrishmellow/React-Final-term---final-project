import React, { useMemo } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassContainer from '../components/common/GlassContainer';
import { Terminal, ShieldCheck, Zap, Server, HardDrive, Cpu, ArrowRight, Cloud, Loader2 } from 'lucide-react';
import { searchModels } from '../api/models';

const Learning = () => {
  const [localModels, setLocalModels] = React.useState([]);
  const [cloudModels, setCloudModels] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchLearningData = async () => {
      try {
        const localTargets = [
          { id: "llama-3", query: "Llama 3", defaultCommand: "ollama run llama3.1", useCase: "The gold standard for general-purpose local AI. Highly capable at reasoning, writing, and general tasks." },
          { id: "qwen", query: "Qwen", defaultCommand: "ollama run qwen2.5", useCase: "Excellent for coding, multilingual tasks, deep logic, and rapid inference speeds." },
          { id: "phi", query: "Phi", defaultCommand: "ollama run phi3", useCase: "Perfect for older hardware, laptops with minimal RAM, or edge deployments." },
          { id: "mistral", query: "Mistral", defaultCommand: "ollama run mistral", useCase: "A highly efficient alternative that is largely uncensored, making it excellent for unconstrained creative writing." }
        ];

        const cloudTargets = [
          { id: "gpt-4o", query: "GPT-4o", defaultCommand: "Cloud API / SaaS", useCase: "The leading proprietary model by OpenAI. Excellent reasoning, multi-modal capabilities, and broad integrations." },
          { id: "claude-3-5", query: "Claude 3.5 Sonnet", defaultCommand: "Cloud API / SaaS", useCase: "The state-of-the-art model by Anthropic. Highly praised for coding, large document analysis, and nuanced writing." }
        ];

        // Resolve local targets dynamically from Supabase
        const resolvedLocal = await Promise.all(localTargets.map(async (t) => {
          const results = await searchModels(t.query);
          const match = results?.[0]; // Best match
          return {
            ...t,
            name: match ? match.name : t.query,
            company: match ? match.company : "Open Source",
            logo: match?.logo || match?.logo_url || `https://www.google.com/s2/favicons?domain=github.com&sz=128`,
            tags: match?.tags || ["Open Source", "Local"]
          };
        }));

        // Resolve cloud targets dynamically from Supabase
        const resolvedCloud = await Promise.all(cloudTargets.map(async (t) => {
           const results = await searchModels(t.query);
           const match = results?.[0];
           return {
             ...t,
             name: match ? match.name : t.query,
             company: match ? match.company : "Proprietary",
             logo: match?.logo || match?.logo_url || `https://www.google.com/s2/favicons?domain=openai.com&sz=128`,
           };
        }));

        setLocalModels(resolvedLocal);
        setCloudModels(resolvedCloud);
      } catch (err) {
        console.error("Failed to load learning data from Supabase:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLearningData();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      
      <main className="flex-grow pt-12">
        <div className="max-w-4xl mx-auto px-6 pb-24">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Local Models & <span className="text-gradient">Ollama</span>
            </h1>
            <p className="text-textSecondary text-xl max-w-2xl mx-auto">
              The ultimate guide to running open-weight AI models directly on your hardware for extreme privacy and zero latency.
            </p>
          </div>

          <div className="space-y-12">
            
            {/* Why Run Local Models Section */}
            <GlassContainer className="p-8 border-primary/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-primary" /> Why Run Local Models?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <h3 className="font-bold text-white mb-2">Complete Data Privacy</h3>
                  <p className="text-textSecondary text-sm">Your data never leaves your machine. No telemetry, no cloud transmission. Perfect for proprietary code.</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <h3 className="font-bold text-white mb-2">Zero API Costs</h3>
                  <p className="text-textSecondary text-sm">Run unlimited inferences without worrying about tokens, usage limits, or monthly subscription fees.</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <h3 className="font-bold text-white mb-2">Offline Availability</h3>
                  <p className="text-textSecondary text-sm">Work completely detached from the internet—ideal for secure environments or traveling.</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <h3 className="font-bold text-white mb-2">Latency Benefits</h3>
                  <p className="text-textSecondary text-sm">Remove network round-trips entirely; inference speed is purely bound by your local hardware capabilities.</p>
                </div>
              </div>
            </GlassContainer>

            {/* Getting Started Section */}
            <GlassContainer className="p-8 border-white/10">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Terminal className="w-6 h-6 text-white" /> Getting Started with Ollama
              </h2>
              <p className="text-textSecondary mb-6 leading-relaxed">
                Ollama is the easiest, most developer-friendly way to get up and running with local AI. It handles downloading, running, and interacting with large language models seamlessly via your command line.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-textSecondary">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white flex-shrink-0">1</div>
                  <p>Download the package for your OS from <a href="https://ollama.com" target="_blank" rel="noreferrer" className="text-primary hover:underline">ollama.com</a></p>
                </div>
                <div className="flex items-center gap-4 text-textSecondary">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white flex-shrink-0">2</div>
                  <p>Open your terminal and run a model</p>
                </div>
              </div>

              <div className="mt-8 bg-black/50 p-6 rounded-2xl border border-white/10 font-mono text-sm relative group">
                <div className="flex justify-between items-center mb-4 text-textSecondary">
                  <span className="flex items-center gap-2"><Terminal className="w-4 h-4"/> bash</span>
                </div>
                <div className="text-green-400">
                  <span className="text-blue-400">ollama</span> run llama3.1
                </div>
                <p className="mt-4 text-xs text-textSecondary italic">
                  * Ollama will automatically fetch the necessary model weights if you don't have them and drop you into a local chat.
                </p>
              </div>
            </GlassContainer>

            {/* Hardware Matrix Section */}
            <GlassContainer className="p-0 overflow-hidden border-white/10">
              <div className="p-8 border-b border-white/10">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <Cpu className="w-6 h-6 text-accent" /> Hardware Requirements Matrix
                </h2>
                <p className="text-textSecondary mt-2">Match the parameter size to your minimum and recommended system RAM/VRAM.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white/5 text-xs uppercase tracking-wider text-textSecondary">
                    <tr>
                      <th className="px-8 py-4 font-bold">Parameter Size</th>
                      <th className="px-8 py-4 font-bold">Minimum RAM/VRAM</th>
                      <th className="px-8 py-4 font-bold">Recommended</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {[
                      { size: "1B - 3B", min: "4GB RAM", rec: "8GB RAM" },
                      { size: "7B - 9B", min: "8GB RAM", rec: "16GB RAM" },
                      { size: "12B - 14B", min: "16GB RAM", rec: "24GB RAM" },
                      { size: "32B", min: "32GB RAM", rec: "48GB+ RAM" },
                      { size: "70B+", min: "64GB RAM", rec: "Dual/Multi GPUs" },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        <td className="px-8 py-4 font-bold text-white">{row.size}</td>
                        <td className="px-8 py-4 text-textSecondary">{row.min}</td>
                        <td className="px-8 py-4 text-primary font-medium">{row.rec}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-6 bg-accent/5 border-t border-accent/20">
                <div className="flex gap-4">
                  <HardDrive className="w-6 h-6 text-accent flex-shrink-0" />
                  <p className="text-sm text-textSecondary leading-relaxed">
                    <strong className="text-white">Hardware Note:</strong> Apple Silicon (Mac M-series) chips excel at local AI due to <em>Unified Memory</em>, allowing the GPU to access all system RAM directly. PC users should prioritize Nvidia GPUs with High VRAM (like an RTX 4090 24GB) to keep model weights out of slower system RAM.
                  </p>
                </div>
              </div>
            </GlassContainer>

            {/* Recommended Models Section */}
            <div className="pt-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Server className="w-6 h-6 text-green-400" /> Top Recommended Local Models
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[150px]">
                {isLoading ? (
                  <div className="col-span-full flex justify-center py-10">
                    <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
                  </div>
                ) : localModels.map((model, i) => (
                  <GlassContainer key={i} className="p-6 border-green-500/20 bg-green-500/5 hover:border-green-500/40 transition-colors cursor-pointer group relative">
                    {/* Emerald Glow styling */}
                    <div className="absolute inset-0 rounded-3xl transition-opacity duration-300 opacity-0 group-hover:opacity-100 shadow-[0_0_20px_rgba(34,197,94,0.1)] pointer-events-none" />
                    
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-2 border border-white/10">
                        <img src={model.logo} alt={model.name} className="w-full h-full object-contain" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{model.name}</h3>
                        <p className="text-xs text-textSecondary">{model.company}</p>
                      </div>
                    </div>
                    
                    <p className="text-sm text-textSecondary mb-6 min-h-[60px]">
                      {model.useCase}
                    </p>

                    <div className="bg-black/40 rounded-xl p-3 flex items-center justify-between border border-white/5">
                      <code className="text-xs text-green-400 font-mono">{model.defaultCommand}</code>
                      <ArrowRight className="w-4 h-4 text-textSecondary" />
                    </div>
                  </GlassContainer>
                ))}
              </div>
            </div>

            {/* Cloud Alternatives Section */}
            <div className="pt-8 mb-12">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Cloud className="w-6 h-6 text-primary" /> Proprietary Cloud Alternatives
              </h2>
              <p className="text-textSecondary leading-relaxed mb-6">
                While local models provide absolute privacy, proprietary cloud models accessed via API or SaaS platforms currently offer the bleeding edge of generalized intelligence and multi-modal capabilities.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[150px]">
                {isLoading ? (
                  <div className="col-span-full flex justify-center py-10">
                     <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  </div>
                ) : cloudModels.map((model, i) => (
                  <GlassContainer key={i} className="p-6 border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/40 transition-colors cursor-pointer group relative">
                    <div className="absolute inset-0 rounded-3xl transition-opacity duration-300 opacity-0 group-hover:opacity-100 shadow-[0_0_20px_rgba(16,185,129,0.1)] pointer-events-none" />
                    
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-2 border border-white/10">
                        <img src={model.logo} alt={model.name} className="w-full h-full object-contain" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{model.name}</h3>
                        <p className="text-xs text-textSecondary">{model.company}</p>
                      </div>
                    </div>
                    
                    <p className="text-sm text-textSecondary mb-6 min-h-[60px]">
                      {model.useCase}
                    </p>

                    <div className="bg-black/40 rounded-xl p-3 flex items-center justify-between border border-white/5">
                      <code className="text-xs text-primary font-mono">{model.defaultCommand}</code>
                      <Zap className="w-4 h-4 text-textSecondary" />
                    </div>
                  </GlassContainer>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Learning;
