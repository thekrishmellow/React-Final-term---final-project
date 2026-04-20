import React, { useState, useMemo } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/dashboard/Hero';
import CategoryFilters from '../components/dashboard/CategoryFilters';
import ModelCard from '../components/dashboard/ModelCard';
import { getModels } from '../api/models';
import { Search, Filter, Sparkles, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';


const Home = () => {
  const [activeCategory, setActiveCategory] = useState('All Models');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Name'); // Name, Company
  const [modelsData, setModelsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    getModels()
      .then(data => {
        setModelsData(data || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Error fetching live models:", err);
        setIsLoading(false);
      });
  }, []);

  // Dynamically extract unique categories and tags with counts
  const categories = useMemo(() => {
    const counts = { 'All Models': modelsData.length };
    const allCategories = modelsData.map(m => m.category || '');
    const allTags = modelsData.flatMap(m => m.tags || []);
    
    // Count specific tags
    [...allCategories, ...allTags].forEach(tag => {
      if (tag) {
        counts[tag] = (counts[tag] || 0) + 1;
      }
    });

    // Special count for Open Source (including isOpenSource: true and company names)
    const openSourceModels = modelsData.filter(m => 
      m.isOpenSource || 
      m.category === 'Open Source' || 
      (m.tags && m.tags.includes('Open Source')) || 
      m.company?.toLowerCase().includes('open source')
    );
    counts['Open Source'] = openSourceModels.length;

    const uniqueTags = [...new Set([...allCategories, ...allTags])].filter(Boolean).filter(t => t !== 'All Models' && t !== 'Open Source').sort();
    
    // Explicitly place Open Source after All Models
    const reorderedTags = ['Open Source', ...uniqueTags];

    return ['All Models', ...reorderedTags].map(name => ({
      name,
      count: counts[name]
    }));
  }, [modelsData]);

  const filteredModels = useMemo(() => {
    let result = modelsData.filter(model => {
      const matchesCategory = activeCategory === 'All Models' || 
                             model.category === activeCategory || 
                             (model.tags && model.tags.includes(activeCategory)) ||
                             (activeCategory === 'Open Source' && (model.isOpenSource || model.company?.toLowerCase().includes('open source')));
      
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = (model.name && model.name.toLowerCase().includes(searchLower)) || 
                           (model.short_description && model.short_description.toLowerCase().includes(searchLower)) ||
                           (model.description && model.description.toLowerCase().includes(searchLower)) ||
                           (model.company && model.company.toLowerCase().includes(searchLower)) ||
                           (model.category && model.category.toLowerCase().includes(searchLower)) ||
                           (model.tags && model.tags.some(t => t.toLowerCase().includes(searchLower)));
                           
      return matchesCategory && matchesSearch;
    });

    // Apply Sorting
    return [...result].sort((a, b) => {
      if (sortBy === 'Name') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'Company') return (a.company || '').localeCompare(b.company || '');
      return 0;
    });
  }, [modelsData, activeCategory, searchQuery, sortBy]);

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query && activeCategory !== 'All Models') {
      setActiveCategory('All Models');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      
      <main className="flex-grow">
        <Hero />

        <section id="discover" className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Discovery Hub</h2>
              <p className="text-textSecondary">Browse the directory of intelligence</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-surface border border-white/5 rounded-2xl text-textSecondary text-sm">
                <span>Sort by:</span>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-white focus:outline-none cursor-pointer font-medium appearance-none pr-1"
                  aria-label="Sort models by"
                >
                  <option value="Name" className="bg-[#111] text-white">Name</option>
                  <option value="Company" className="bg-[#111] text-white">Company</option>
                </select>
              </div>

              <div className="relative group flex-grow md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-textSecondary group-focus-within:text-primary transition-colors" />
                <input 
                  type="text"
                  placeholder="Search models..."
                  value={searchQuery}
                  onChange={handleSearch}
                  aria-label="Search AI models"
                  className="w-full bg-surface border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-white placeholder:text-textSecondary focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <p className="text-textSecondary text-sm">
              Showing <span className="text-white font-semibold">{filteredModels.length}</span> models
            </p>
          </div>

          <CategoryFilters 
            activeCategory={activeCategory} 
            onCategoryChange={setActiveCategory} 
            categories={categories}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12 min-h-[400px]">
            {isLoading ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <p className="text-textSecondary text-lg font-medium tracking-wide">Syncing Intelligence Database...</p>
              </div>
            ) : filteredModels.map((model) => (
              <ModelCard key={model.uuid || model.id} model={model} />
            ))}
            
            {!isLoading && filteredModels.length === 0 && (
              <div className="col-span-full py-20 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="w-20 h-20 rounded-full bg-surface/50 flex items-center justify-center mx-auto mb-6 border border-white/5">
                  <Search className="w-10 h-10 text-textSecondary" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">No local matches for "{searchQuery}"</h3>
                <p className="text-textSecondary mb-8 max-w-md mx-auto">We couldn't find this in our directory. Would you like our AI to track down this model for you?</p>
                <Link to={`/model/${encodeURIComponent(searchQuery.toLowerCase().replace(/\s+/g, '-'))}?search=${encodeURIComponent(searchQuery)}`}>
                  <Button className="flex items-center gap-2 mx-auto">
                    <Sparkles className="w-5 h-5" /> Search with Gemini AI
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
