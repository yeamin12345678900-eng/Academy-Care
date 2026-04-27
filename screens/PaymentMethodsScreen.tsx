
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const PaymentMethodsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { } = useApp();

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark font-display">
      {/* Top App Bar */}
      <header className="flex items-center justify-between p-4 pb-2 sticky top-0 bg-background-light dark:bg-background-dark z-50">
        <button
          onClick={() => navigate(-1)}
          type="button"
          className="flex w-12 h-12 items-center justify-center text-slate-800 dark:text-white rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-slate-900 dark:text-white">Payment Methods</h1>
        <div className="w-12 h-12"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pt-2 pb-28">
        <div className="flex flex-col items-center justify-center h-64 text-slate-500 text-center px-6">
           <div className="size-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
             <span className="material-symbols-outlined text-4xl opacity-50">verified_user</span>
           </div>
           <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Manual Verification</h2>
           <p className="text-sm">We don't save card details. All payments are done manually via bKash and verified by our admins via Transaction ID.</p>
        </div>
      </main>

      {/* Footer with CTA Button */}
      <footer className="p-4 pt-2 fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm z-50">
        <button 
          onClick={() => navigate('/add-payment-method')}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-primary text-base font-bold text-white transition-all hover:bg-primary/90 active:scale-[0.98] shadow-lg shadow-primary/25"
        >
          <span className="material-symbols-outlined">help</span>
          <span className="truncate">View Payment Guide</span>
        </button>
      </footer>
    </div>
  );
};

export default PaymentMethodsScreen;
