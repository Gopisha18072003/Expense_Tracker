import { X } from 'lucide-react';

export default function ReviewModal({ activeReviewItem, categories, setActiveReviewItem, confirmQueueItem }) {
  if (!activeReviewItem) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center p-4">
      <div className="w-full max-w-md bg-[#10141f] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl animate-in slide-in-from-bottom">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-white">{activeReviewItem.type === 'CREDIT' ? 'Confirm Inflow' : 'Confirm Expense'}</span>
          <button onClick={() => setActiveReviewItem(null)} className="text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="p-3 rounded-2xl bg-[#090c15] border border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-xs text-slate-400 block">Amount</span>
            <span className="text-[11px] text-slate-500 font-medium">{activeReviewItem.bank} ({activeReviewItem.mode})</span>
          </div>
          <span className={`text-lg font-extrabold ${activeReviewItem.type === 'CREDIT' ? 'text-emerald-400' : 'text-white'}`}>₹{activeReviewItem.amount}</span>
        </div>

        {activeReviewItem.type === 'DEBIT' && (
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(categories).map(([k, c]) => (
              <button key={k} onClick={() => setActiveReviewItem({ ...activeReviewItem, category: k })} className={`p-2.5 rounded-xl border text-xs font-semibold transition ${activeReviewItem.category === k ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#090c15] border-slate-800 text-slate-400'}`}>
                {c.name}
              </button>
            ))}
          </div>
        )}

        <button onClick={() => confirmQueueItem(activeReviewItem, activeReviewItem.category)} className="w-full py-3 rounded-2xl bg-emerald-400 text-slate-950 font-bold text-xs">
          {activeReviewItem.type === 'CREDIT' ? 'Confirm Inflow' : 'Confirm & Log Spend'}
        </button>
      </div>
    </div>
  );
}
