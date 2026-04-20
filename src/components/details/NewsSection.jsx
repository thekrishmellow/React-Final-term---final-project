import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Newspaper, Clock, ArrowRight } from 'lucide-react';
import { useNews } from '../../hooks/useNews';
import GlassContainer from '../common/GlassContainer';

const NewsSection = ({ modelId, modelName }) => {
  const { news, loading, isDemoMode } = useNews(modelName || modelId);

  return (
    <section className="py-12">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-accent/10 border border-accent/20 text-accent">
            <Newspaper className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-bold text-white">Latest News</h2>
              {isDemoMode && (
                <span className="px-2 py-0.5 rounded-md bg-yellow-400/10 text-yellow-400 border border-yellow-400/20 text-[10px] font-bold uppercase">
                  Demo Mode
                </span>
              )}
            </div>
            <p className="text-textSecondary">Real-time updates and articles</p>
          </div>
        </div>
        <button 
          onClick={() => window.open(`https://news.google.com/search?q=${encodeURIComponent(modelName + " AI")}`, '_blank')}
          className="flex items-center gap-2 text-primary hover:text-primary/80 transition-all font-medium"
        >
          View all in Google News <ExternalLink className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-3xl h-[400px] animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {news && news.length > 0 ? (
            news.map((item, index) => (
              <motion.div
                key={item.id || index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <GlassContainer className="p-0 overflow-hidden h-full flex flex-col border border-white/5 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5 transition-all duration-300">
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="block flex-grow">
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={item.thumbnail || "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=400"} 
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-xs border border-white/10">
                         <Clock className="w-3 h-3" />
                         {item.time || "Recently"}
                      </div>
                    </div>
                    <div className="p-6">
                      <span className="text-accent text-xs font-bold uppercase tracking-widest mb-3 block">{item.source || "AI News"}</span>
                      <h3 className="text-xl font-bold text-white leading-tight group-hover:text-accent transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                  </a>
                  <div className="p-6 pt-0 mt-auto">
                     <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-textSecondary flex items-center gap-2 hover:text-white transition-all">
                       Read more <ArrowRight className="w-4 h-4" />
                     </a>
                  </div>
                </GlassContainer>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-12 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
               <p className="text-textSecondary">No specific news articles available at this moment.</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default NewsSection;
