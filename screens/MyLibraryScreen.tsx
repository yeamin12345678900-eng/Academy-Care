
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const MyLibraryScreen: React.FC = () => {
  const navigate = useNavigate();
  const { summaries, purchasedSummaries } = useApp();

  const mySummaries = summaries.filter(s => purchasedSummaries.includes(s.id));

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark font-display pb-24">
      {/* Header */}
      <div className="flex flex-col bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Library</h1>
        <p className="text-slate-500 text-sm font-medium">Your purchased summaries</p>
      </div>

      {/* Content */}
      <div className="p-4">
        {mySummaries.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-20 text-slate-500 dark:text-slate-400">
            <div className="size-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
               <span className="material-symbols-outlined text-5xl opacity-40">tab_unselected</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No summaries yet</h3>
            <p className="text-sm text-center max-w-xs mb-8">Purchase book summaries to start building your academic library.</p>
            <button 
              onClick={() => navigate('/home')}
              className="px-8 py-3.5 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-transform active:scale-95"
            >
              Go Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {mySummaries.map((item) => (
              <div 
                key={item.id} 
                onClick={() => navigate(`/reader/${item.id}`)}
                className="flex gap-4 p-4 bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer group active:scale-[0.98] transition-all"
              >
                <div 
                  className="size-24 rounded-xl bg-cover bg-center shrink-0 shadow-sm"
                  style={{ backgroundImage: `url("${item.thumbnail}")` }}
                ></div>
                
                <div className="flex flex-col flex-1 min-w-0 py-1">
                    <h3 className="font-bold text-slate-900 dark:text-white truncate text-base mb-1">{item.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{item.author}</p>
                    
                    <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg">
                            <span className="material-symbols-outlined text-[16px] filled">check_circle</span>
                            <span className="text-[10px] font-bold uppercase tracking-wider">Purchased</span>
                        </div>
                        
                        <div className="flex items-center text-primary font-bold text-sm gap-1 group-hover:translate-x-1 transition-transform">
                            <span>Read Now</span>
                            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                        </div>
                    </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Featured Suggestion */}
      {mySummaries.length > 0 && (
          <div className="p-4 mt-8">
              <div className="bg-primary/5 rounded-3xl p-6 border border-primary/10">
                  <h4 className="text-primary font-bold mb-2">Continue Reading</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">You have {mySummaries.length} books in your pocket. Knowledge is power!</p>
                  <div className="flex gap-2">
                       <div className="flex -space-x-3 overflow-hidden">
                           {mySummaries.slice(0, 3).map(s => (
                               <img key={s.id} src={s.thumbnail} alt="" className="inline-block size-8 rounded-full ring-2 ring-white dark:ring-slate-900 object-cover" />
                           ))}
                       </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default MyLibraryScreen;
