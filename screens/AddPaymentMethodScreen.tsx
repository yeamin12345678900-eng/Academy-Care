
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const AddPaymentMethodScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col font-display bg-background-light dark:bg-background-dark overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center bg-background-light dark:bg-background-dark p-4 pb-2 justify-between sticky top-0 z-10 transition-colors duration-200">
        <button 
          onClick={() => navigate('/payment-methods')}
          className="text-slate-800 dark:text-white flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">Payment Info</h1>
        <div className="w-10"></div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 pb-32">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-4xl text-primary">payments</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">How Payments Work</h2>
          <p className="text-slate-500 dark:text-slate-400">Academy Care uses a manual verification system for all purchases.</p>
        </div>

        <div className="space-y-6">
          {/* Step 1 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-200">
            <div className="size-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">1</div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Choose a Summary</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Browse and select the summary you want to purchase.</p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-200">
            <div className="size-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">2</div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Manual bKash Payment</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Send the exact amount from the product page to our official bKash number using 'Send Money'.</p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-200">
            <div className="size-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">3</div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Submit Transaction ID</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Type your bKash Transaction ID (TrxID) in the checkout screen and submit.</p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-200">
            <div className="size-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">4</div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Admin Verification</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Our team will verify the TrxID. Once approved, the summary will be unlocked automatically.</p>
            </div>
          </div>
        </div>

        <div className="mt-10 p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-amber-600 dark:text-amber-500">info</span>
            <p className="font-bold text-amber-800 dark:text-amber-400">Official bKash Number</p>
          </div>
          <p className="text-2xl font-mono font-bold text-amber-900 dark:text-amber-200">01700-000000</p>
          <p className="text-sm text-amber-700/70 dark:text-amber-400/70 mt-1">Use 'Send Money' option only.</p>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-background-light dark:bg-background-dark p-4 pt-2 border-t border-slate-100 dark:border-slate-800/50 backdrop-blur-sm z-50">
        <button 
          onClick={() => {
            navigate('/home');
            showToast("Go ahead and pick a summary to start!", "info");
          }}
          className="flex h-14 w-full items-center justify-center rounded-xl bg-primary px-6 text-base font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98]"
        >
          Proceed to Explore
        </button>
      </footer>
    </div>
  );
};

export default AddPaymentMethodScreen;
