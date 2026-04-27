
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const TrendingScreen: React.FC = () => {
  const navigate = useNavigate();
  const { summaries, toggleWishlist, isInWishlist, user, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('This Week');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Sort summaries by sales/popularity
  const trendingSummaries = [...summaries].sort((a, b) => b.sales - a.sales);

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark font-display pb-4">
      {/* Header */}
      <div className="flex items-center justify-between p-4 sticky top-0 z-10 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm">
        <button
          onClick={() => navigate(-1)}
          className="text-slate-800 dark:text-white flex size-10 shrink-0 items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
        >
          <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Trending Summaries</h1>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => {
              if (user) {
                navigate('/messages/admin');
              } else {
                showToast('Please sign in to chat with support', 'info');
                navigate('/login');
              }
            }}
            className="text-slate-800 dark:text-white flex size-10 shrink-0 items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">chat</span>
          </button>
          <button 
            onClick={() => setIsSearching(!isSearching)}
            className={`text-slate-800 dark:text-white flex size-10 shrink-0 items-center justify-center rounded-full transition-colors ${isSearching ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <span className="material-symbols-outlined text-2xl">search</span>
          </button>
        </div>
      </div>

      {/* Search Bar (Conditional) */}
      {isSearching && (
        <div className="px-4 mb-4 animate-fade-in">
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <span className="material-symbols-outlined">search</span>
            </div>
            <input 
              autoFocus
              className="w-full bg-slate-100 dark:bg-[#1b2227] h-12 pl-12 pr-10 rounded-2xl text-slate-900 dark:text-white border-none focus:ring-2 focus:ring-primary/50 shadow-inner"
              placeholder="সার্চ করুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      {!isSearching && (
        <div className="px-4 mb-6">
          <div className="flex p-1 bg-slate-200 dark:bg-[#1b2227] rounded-xl border border-slate-200 dark:border-slate-800">
            {['This Week', 'This Month', 'All Time'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                  activeTab === tab
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4 px-4">
        {trendingSummaries
          .filter(s => 
            s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            s.author.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .map((item) => (
          <div
            key={item.id}
            onClick={() => navigate(`/details/${item.id}`)}
            className="group cursor-pointer"
          >
            <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden mb-3 bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                style={{ backgroundImage: `url("${item.thumbnail}")` }}
              ></div>
              {/* Bookmark Icon */}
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
            </div>

            <h3 className="text-slate-900 dark:text-white font-bold text-sm truncate">{item.title}</h3>
            <p className="text-slate-500 text-[10px] mb-1 font-medium truncate">{item.author}</p>
            
            {/* Sales Stat */}
            <div className="flex items-center gap-1.5 text-orange-500">
                <span className="material-symbols-outlined text-[18px] filled">local_fire_department</span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {item.sales >= 1000 ? (item.sales / 1000).toFixed(1) + 'k' : item.sales} Readers
                </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrendingScreen;
