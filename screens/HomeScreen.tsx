
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, summaries, toggleWishlist, isInWishlist, showToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = [
    { name: 'All', icon: 'apps' },
    { name: 'Class 8', icon: 'menu_book' },
    { name: 'Class 9', icon: 'auto_stories' },
    { name: 'Class 10', icon: 'school' },
    { name: 'Class 11', icon: 'description' },
    { name: 'Class 12', icon: 'history_edu' },
  ];

  // Filter Logic
  const filteredSummaries = summaries.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.author.toLowerCase().includes(searchTerm.toLowerCase());
    let matchesCategory = true;
    if (activeCategory !== 'All') matchesCategory = s.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const featured = summaries.filter(s => s.rating >= 4.7).slice(0, 5);

  return (
    <div className="flex flex-col pb-24">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-4 py-3 flex items-center justify-between border-b border-transparent dark:border-slate-800/50 transition-all">
        <div className="flex items-center gap-3">
          <div 
            className="size-10 rounded-full bg-cover bg-center ring-2 ring-white dark:ring-slate-700 cursor-pointer"
            style={{ backgroundImage: `url("${user?.avatar || 'https://via.placeholder.com/150'}")` }}
            onClick={() => navigate('/login')}
          ></div>
          <div>
            <h2 className="text-slate-900 dark:text-white text-xs font-medium opacity-70">Welcome back</h2>
            {user ? (
              <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-none">{user.name}</h1>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className="text-primary text-lg font-bold leading-none hover:underline"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate('/messages/admin')}
            className="size-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <span className="material-symbols-outlined">chat</span>
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-4 py-2 mt-2">
        <div className="relative flex items-center">
          <div className="absolute left-4 text-slate-400">
            <span className="material-symbols-outlined">search</span>
          </div>
          <input 
            className="w-full bg-white dark:bg-slate-800 h-12 pl-12 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white placeholder:text-slate-400 shadow-sm transition-all"
            placeholder="Search for book summaries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-4 text-slate-400 hover:text-slate-600"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          )}
        </div>
      </div>

      {/* Categories Chips */}
      <div className="flex gap-3 px-4 py-4 overflow-x-auto no-scrollbar">
        {categories.map((cat, index) => (
          <button 
            key={index}
            onClick={() => setActiveCategory(cat.name)}
            className={`flex items-center gap-2 h-10 px-4 rounded-xl whitespace-nowrap transition-all duration-300 ${
              activeCategory === cat.name 
                ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105' 
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{cat.icon}</span>
            <span className="text-sm font-semibold">{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Featured Section (Only show if no search/filter active) */}
      {!searchTerm && activeCategory === 'All' && (
        <div className="mt-2 animate-fade-in">
          <div className="flex items-center justify-between px-4 mb-3">
            <h2 className="text-slate-900 dark:text-white text-xl font-bold">Featured</h2>
            <button className="text-primary text-sm font-semibold">See All</button>
          </div>
          <div className="flex gap-4 px-4 overflow-x-auto no-scrollbar pb-4">
            {featured.map((item) => (
              <div 
                key={item.id} 
                onClick={() => navigate(`/details/${item.id}`)}
                className="min-w-[300px] flex-shrink-0 group cursor-pointer"
              >
                <div 
                  className="w-full aspect-[16/9] rounded-2xl bg-cover bg-center shadow-md mb-3 transition-transform group-hover:scale-[1.02] relative overflow-hidden"
                  style={{ backgroundImage: `url("${item.thumbnail}")` }}
                >
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                  <div className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-md rounded-lg px-2 py-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-yellow-400 text-[16px] filled">star</span>
                      <span className="text-white text-xs font-bold">{item.rating}</span>
                  </div>
                </div>
                <h3 className="text-slate-900 dark:text-white font-bold text-lg">{item.title}</h3>
                <p className="text-slate-500 text-sm">{item.author}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid Section */}
      <div className="mt-4 px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-slate-900 dark:text-white text-xl font-bold">
            {searchTerm ? 'Search Results' : 'Explore Summaries'}
          </h2>
        </div>
        
        {filteredSummaries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500">
            <span className="material-symbols-outlined text-4xl mb-2">search_off</span>
            <p>No summaries found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filteredSummaries.map((item) => (
              <div key={item.id} onClick={() => navigate(`/details/${item.id}`)} className="cursor-pointer group">
                <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden mb-3 shadow-sm bg-slate-100 dark:bg-slate-800">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url("${item.thumbnail}")` }}
                  ></div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(item.id);
                    }}
                    className={`absolute top-2 right-2 size-8 backdrop-blur-md rounded-full flex items-center justify-center transition-all hover:scale-110 ${
                      isInWishlist(item.id) 
                        ? 'bg-red-500 text-white shadow-red-500/50' 
                        : 'bg-black/20 text-white hover:bg-black/40'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[18px] ${isInWishlist(item.id) ? 'filled' : ''}`}>favorite</span>
                  </button>
                  <div className="absolute bottom-2 left-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-md px-1.5 py-0.5">
                    <p className="text-[10px] font-bold text-slate-800 dark:text-white">{item.pages} Pages</p>
                  </div>
                </div>
                <h3 className="text-slate-900 dark:text-white font-bold text-sm truncate">{item.title}</h3>
                <p className="text-slate-500 text-[11px] truncate">{item.author}</p>
                
                {/* Rating Row */}
                <div className="flex items-center gap-1 mt-0.5">
                   <span className="material-symbols-outlined text-yellow-400 text-[14px] filled">star</span>
                   <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{item.rating}</span>
                   <span className="text-xs text-slate-400 ml-1">({item.sales})</span>
                </div>

                <div className="flex justify-between items-center mt-1">
                  <span className="text-primary font-bold text-sm">৳{item.price}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomeScreen;
