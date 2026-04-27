
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const CheckoutScreen: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { summaries, requestBkashPayment, showToast } = useApp();
  
  const [transactionId, setTransactionId] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  
  const summary = summaries.find(s => s.id === id);

  if (!summary) return null;

  const handleConfirmPurchase = async () => {
    if (!transactionId.trim() || !senderNumber.trim()) {
      showToast('অনুগ্রহ করে পেমেন্ট ডিটেইলস পূরণ করুন', 'error');
      return;
    }
    
    if (transactionId.length < 8) {
      showToast('ভুল ট্রানজেকশন আইডি', 'error');
      return;
    }

    if (senderNumber.length < 11) {
      showToast('ভুল বিকাশ নম্বর', 'error');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      await requestBkashPayment([summary.id], summary.price, transactionId, senderNumber);
      setIsProcessing(false);
      setShowSuccessModal(true);
    } catch (error) {
      setIsProcessing(false);
      showToast('পেমেন্ট রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে!', 'error');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark font-display">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center gap-4 p-4 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">bKash Payment</h1>
      </header>

      <div className="flex-1 p-5 pb-40">
        {/* Summary Details */}
        <div className="flex gap-4 p-4 bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 mb-8">
            <div 
                className="size-20 rounded-xl bg-cover bg-center shrink-0"
                style={{ backgroundImage: `url("${summary.thumbnail}")` }}
            ></div>
            <div className="flex-1 min-w-0 flex flex-col justify-center">
                <h3 className="font-bold text-slate-900 dark:text-white truncate">{summary.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">by {summary.author}</p>
                <p className="font-bold text-primary text-lg">৳{summary.price}</p>
            </div>
        </div>

        {/* Instructions */}
        <div className="bg-white dark:bg-slate-800/30 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 mb-8">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Payment Instructions</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
              <p className="text-sm text-slate-600 dark:text-slate-400">নিচের বিকাশ নম্বরে <span className="font-bold text-slate-900 dark:text-white">Send Money</span> করুন।</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center gap-2">
              <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">bKash Personal (Send Money)</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-widest">01700-000000</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
              <p className="text-sm text-slate-600 dark:text-slate-400">টাকা পাঠানোর পর বিকাশ থেকে পাওয়া <span className="font-bold text-slate-900 dark:text-white">Transaction ID</span> ও আপনার বিকাশ নম্বরটি নিচের বক্সে দিন।</p>
            </div>
          </div>
        </div>

        {/* Form fields */}
        <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">আপনার বিকাশ নম্বর (বিকাশ থেকে টাকা পাঠিয়েছেন)</label>
              <input 
                type="tel"
                value={senderNumber}
                onChange={(e) => setSenderNumber(e.target.value)}
                placeholder="Ex: 01712345678"
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-4 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">ট্রানজেকশন আইডি (TrxID)</label>
              <input 
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Ex: AB12CD34EF"
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-4 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              />
            </div>
        </div>

        {/* Security Info */}
        <div className="mt-8 p-4 bg-slate-100 dark:bg-slate-800/40 rounded-2xl flex items-start gap-3">
            <span className="material-symbols-outlined text-green-600">verified_user</span>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Admin confirmation is required for manual payments. Access will be granted within 1-12 hours after verification.
            </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 dark:bg-[#1A1A1E]/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 max-w-lg mx-auto">
          <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-slate-500 font-bold">Payable Amount</span>
              <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono">৳{summary.price}</span>
          </div>
          <button 
            onClick={handleConfirmPurchase}
            disabled={isProcessing}
            className={`w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-primary/25 active:scale-[0.98] transition-all flex items-center justify-center gap-3 ${
              isProcessing ? 'opacity-80 cursor-wait' : ''
            }`}
          >
            {isProcessing ? (
              <>
                 <div className="size-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                 Submitting Request...
              </>
            ) : (
              <>
                Confirm & Submit
                <span className="material-symbols-outlined">send</span>
              </>
            )}
          </button>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
          <div className="relative w-full max-w-sm bg-white dark:bg-[#1C1C1E] rounded-3xl p-8 shadow-2xl animate-fade-in text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-500/10">
              <span className="material-symbols-outlined text-orange-500 text-5xl">pending_actions</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Request Submitted!</h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-8">
              আপনার পেমেন্ট রিকোয়েস্টটি এডমিনের কাছে পাঠানো হয়েছে। যাচাই করার পর <span className="font-bold text-slate-900 dark:text-white">"{summary.title}"</span> আপনার লাইব্রেরিতে যুক্ত করা হবে।
            </p>
            
            <button 
              onClick={() => navigate('/library')}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold py-4 rounded-2xl shadow-xl hover:opacity-90 active:scale-95 transition-all"
            >
              Go to My Library
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutScreen;
