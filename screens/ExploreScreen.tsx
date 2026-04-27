
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ExploreScreen: React.FC = () => {
  const navigate = useNavigate();
  const { summaries, user, showToast, toggleWishlist, isInWishlist } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [dataLoading, setDataLoading] = useState(false);

  // Simulate data fetching
  useEffect(() => {
    setDataLoading(true);
    const timer = setTimeout(() => setDataLoading(false), 600);
    return () => clearTimeout(timer);
  }, [activeCategory, searchTerm]);

  // Filter States
  const [activeFilterDropdown, setActiveFilterDropdown] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);

  const categories = ['All', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Admission'];
  
  // Filter Options
  const priceOptions = ['Free', 'Under ৳500', '৳500 - ৳1000', '৳1000+'];
  const ratingOptions = [4.5, 4.0, 3.0];
  const formatOptions = ['PDF', 'ePub', 'Text'];

  const toggleFilterDropdown = (filterName: string) => {
    if (activeFilterDropdown === filterName) {
      setActiveFilterDropdown(null);
    } else {
      setActiveFilterDropdown(filterName);
    }
  };

  const filteredSummaries = summaries.filter(s => {
    // 1. Search
    const matchesSearch = s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.author.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Category
    const matchesCategory = activeCategory === 'All' || s.category === activeCategory;

    // 3. Price Filter
    let matchesPrice = true;
    if (selectedPrice === 'Free') matchesPrice = s.price === 0;
    else if (selectedPrice === 'Under ৳500') matchesPrice = s.price > 0 && s.price < 500;
    else if (selectedPrice === '৳500 - ৳1000') matchesPrice = s.price >= 500 && s.price <= 1000;
    else if (selectedPrice === '৳1000+') matchesPrice = s.price > 1000;

    // 4. Rating Filter
    let matchesRating = true;
    if (selectedRating !== null) matchesRating = s.rating >= selectedRating;

    return matchesSearch && matchesCategory && matchesPrice && matchesRating;
  });

  // Logic for Trending (sorted by sales)
  const trendingSummaries = [...summaries].sort((a, b) => b.sales - a.sales).slice(0, 5);

  const isFiltering = searchTerm !== '' || activeCategory !== 'All' || selectedPrice !== null || selectedRating !== null || selectedFormat !== null;

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark font-display pb-24">
      {/* Header */}
      <div className="flex items-center justify-between p-4 sticky top-0 z-10 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm">
        <button 
          onClick={() => {
            if (user) {
              navigate('/messages/admin');
            } else {
              showToast('Please sign in to chat with support', 'info');
              navigate('/login');
            }
          }}
          className="text-slate-900 dark:text-white flex items-center justify-center size-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span className="material-symbols-outlined">chat</span>
        </button>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Explore</h1>
        <button 
          onClick={() => {
            // Reset all filters
            setSearchTerm('');
            setActiveCategory('All');
            setSelectedPrice(null);
            setSelectedRating(null);
            setSelectedFormat(null);
            setActiveFilterDropdown(null);
          }}
          className="text-slate-900 dark:text-white flex items-center justify-center size-10"
        >
          <span className="material-symbols-outlined">restart_alt</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-4 mb-3">
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <span className="material-symbols-outlined">search</span>
          </div>
          <input 
            className="w-full bg-slate-200 dark:bg-[#1b2227] h-12 pl-12 pr-10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            placeholder="বইয়ের নাম বা লেখকের নাম দিয়ে খুঁজুন..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          )}
        </div>
      </div>

      {/* Search Filters Row */}
      <div className="flex gap-2 px-4 mb-2 overflow-x-auto no-scrollbar">
        {/* Categories/Genres - Now integrated as the first chips */}
        <div className="flex gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`h-9 px-4 rounded-full border text-xs font-medium whitespace-nowrap transition-colors ${
                activeCategory === cat
                  ? 'bg-primary border-primary text-white shadow-md shadow-primary/20'
                  : 'bg-slate-200 dark:bg-[#1b2227] border-transparent dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="w-[1px] h-6 bg-slate-200 dark:bg-slate-800 self-center shrink-0"></div>

        {/* Price Filter Button */}
        <button 
          onClick={() => toggleFilterDropdown('Price')}
          className={`flex items-center gap-1 h-9 px-4 rounded-full border text-xs font-medium whitespace-nowrap transition-colors ${
            selectedPrice || activeFilterDropdown === 'Price'
              ? 'bg-primary border-primary text-white'
              : 'bg-slate-200 dark:bg-[#1b2227] border-transparent dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          <span>{selectedPrice || 'Price'}</span>
          <span className="material-symbols-outlined text-[16px]">{activeFilterDropdown === 'Price' ? 'expand_less' : 'expand_more'}</span>
        </button>

        {/* Rating Filter Button */}
        <button 
          onClick={() => toggleFilterDropdown('Rating')}
          className={`flex items-center gap-1 h-9 px-4 rounded-full border text-xs font-medium whitespace-nowrap transition-colors ${
            selectedRating || activeFilterDropdown === 'Rating'
              ? 'bg-primary border-primary text-white'
              : 'bg-slate-200 dark:bg-[#1b2227] border-transparent dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          <span>{selectedRating ? `${selectedRating}+ Stars` : 'Rating'}</span>
          <span className="material-symbols-outlined text-[16px]">{activeFilterDropdown === 'Rating' ? 'expand_less' : 'expand_more'}</span>
        </button>
      </div>

      {/* Expanded Filter Options */}
      {activeFilterDropdown && (
        <div className="px-4 mb-4 animate-fade-in">
          <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-3 flex flex-wrap gap-2 border border-slate-200 dark:border-white/5">
            {activeFilterDropdown === 'Price' && priceOptions.map(option => (
              <button
                key={option}
                onClick={() => {
                  setSelectedPrice(selectedPrice === option ? null : option);
                  setActiveFilterDropdown(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedPrice === option
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                }`}
              >
                {option}
              </button>
            ))}

            {activeFilterDropdown === 'Rating' && ratingOptions.map(option => (
              <button
                key={option}
                onClick={() => {
                  setSelectedRating(selectedRating === option ? null : option);
                  setActiveFilterDropdown(null);
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedRating === option
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                }`}
              >
                <span>{option}+</span>
                <span className="material-symbols-outlined text-[14px] filled">star</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content Area */}
      {!isFiltering ? (
        <>
          {/* Curated Collections */}
          <div className="mb-8 mt-6">
            <h2 className="px-4 text-base font-bold text-slate-900 dark:text-white mb-3 tracking-tight">Curated Collections</h2>
            <div className="flex gap-4 px-4 overflow-x-auto no-scrollbar">
              <div 
                onClick={() => navigate('/trending')}
                className="min-w-[280px] h-44 rounded-3xl relative overflow-hidden group cursor-pointer shadow-lg"
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80")' }}
                >
                   <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                </div>
                <div className="absolute bottom-5 left-5">
                  <p className="text-[10px] uppercase font-black tracking-widest text-primary mb-1">Editor's Choice</p>
                  <h3 className="text-white font-bold text-xl">Bestselling Authors</h3>
                </div>
              </div>

              <div className="min-w-[280px] h-44 rounded-3xl relative overflow-hidden group cursor-pointer shadow-lg">
                 <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1512820790803-83ca734da794?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80")' }}
                >
                   <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                </div>
                <div className="absolute bottom-5 left-5">
                  <p className="text-[10px] uppercase font-black tracking-widest text-yellow-400 mb-1">New Arrivals</p>
                  <h3 className="text-white font-bold text-xl">Freshly Published</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Trending Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between px-4 mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">Trending Now</h2>
              <button 
                onClick={() => navigate('/trending')}
                className="text-primary text-xs font-black uppercase tracking-widest"
              >
                See All
              </button>
            </div>
            <div className="flex gap-4 px-4 overflow-x-auto no-scrollbar pb-2">
              {trendingSummaries.map((item, index) => (
                <div 
                  key={item.id} 
                  onClick={() => navigate(`/details/${item.id}`)}
                  className="min-w-[160px] group cursor-pointer"
                >
                  <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden mb-3 bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-white/5 shadow-md">
                      <div 
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                        style={{ backgroundImage: `url("${item.thumbnail}")` }}
                      ></div>
                      <div className="absolute top-2 left-2 size-7 rounded-full bg-black/70 backdrop-blur-md flex items-center justify-center border border-white/10">
                        <span className="text-white text-xs font-black">{index + 1}</span>
                      </div>
                      <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-primary/90 backdrop-blur-md">
                         <p className="text-[8px] font-black text-white uppercase tracking-tighter">{item.category}</p>
                      </div>
                  </div>
                  <h3 className="text-slate-900 dark:text-white font-bold text-sm truncate mb-0.5">{item.title}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-primary font-bold text-sm">৳{item.price}</span>
                    <div className="flex items-center gap-1">
                       <span className="material-symbols-outlined text-yellow-400 text-[14px] filled">star</span>
                       <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{item.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {/* Results Header */}
      <div className="px-4 mb-4 flex items-center justify-between mt-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
          {isFiltering ? `Results (${filteredSummaries.length})` : 'More for You'}
        </h2>
        {isFiltering && (
           <button 
             onClick={() => {
               setSearchTerm('');
               setActiveCategory('All');
               setSelectedPrice(null);
               setSelectedRating(null);
             }}
             className="text-slate-500 text-xs font-medium hover:text-primary transition-colors"
           >
             Clear All
           </button>
        )}
      </div>

      {/* Main Grid */}
      <div className="px-4">
        {dataLoading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="flex flex-col gap-3">
                <div className="skeleton aspect-[4/5] w-full rounded-3xl"></div>
                <div className="skeleton h-4 w-3/4"></div>
                <div className="skeleton h-3 w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6">
              {filteredSummaries.map((item) => (
              <div 
                key={item.id} 
                onClick={() => navigate(`/details/${item.id}`)}
                className="group cursor-pointer"
              >
                <div className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden mb-3 bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-white/5 shadow-md">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url("${item.thumbnail}")` }}
                  ></div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(item.id);
                    }}
                    className={`absolute top-3 right-3 size-9 backdrop-blur-md rounded-full flex items-center justify-center transition-all hover:scale-110 shadow-lg ${
                      isInWishlist(item.id) 
                        ? 'bg-red-500 text-white shadow-red-500/20' 
                        : 'bg-black/30 text-white hover:bg-black/50'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[20px] ${isInWishlist(item.id) ? 'filled' : ''}`}>favorite</span>
                  </button>
                  <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-black/80 backdrop-blur-md rounded-xl px-2 py-1 shadow-sm border border-black/5 dark:border-white/10">
                    <p className="text-[10px] font-black text-slate-800 dark:text-white tracking-tighter">{item.pages} Pages</p>
                  </div>
                  <div className="absolute top-3 left-3 px-2 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10">
                     <p className="text-[9px] font-black text-white uppercase tracking-wider">{item.category}</p>
                  </div>
                </div>
                
                <h3 className="text-slate-900 dark:text-white font-bold text-sm truncate mb-0.5">{item.title}</h3>
                <p className="text-slate-500 text-[11px] truncate mb-1">{item.author}</p>
                <div className="flex items-center justify-between">
                  <p className="text-primary font-black text-sm">৳{item.price}</p>
                  <div className="flex items-center gap-1">
                     <span className="material-symbols-outlined text-yellow-400 text-[14px] filled">star</span>
                     <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{item.rating}</span>
                  </div>
                </div>
              </div>
          ))}
            </div>
            
            {filteredSummaries.length === 0 && (
               <div className="text-center py-20 animate-fade-in">
                 <div className="size-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-700">search_off</span>
                 </div>
                 <p className="text-slate-900 dark:text-white font-bold text-lg mb-2">No results found</p>
                 <p className="text-slate-500 dark:text-slate-400 text-sm max-w-[240px] mx-auto">
                   Try adjusting your filters or searching for something else.
                 </p>
               </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ExploreScreen;
