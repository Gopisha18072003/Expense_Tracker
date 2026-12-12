import { PieChart, ReceiptText, Sparkles, Wallet, PiggyBank } from 'lucide-react';

export default function BottomNav({ activeTab, navigateToTab }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 bg-[#070a14] border-t border-emerald-500/30 shadow-[0_-12px_30px_rgba(0,0,0,0.9)] px-6 py-3 pb-6 flex justify-between items-center">
      <button onClick={() => navigateToTab('dashboard')} className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition-all duration-200 ${activeTab === 'dashboard' ? 'text-emerald-400 scale-105' : 'text-slate-400 hover:text-slate-200'}`}>
        <div className={`p-1 rounded-xl transition ${activeTab === 'dashboard' ? 'bg-emerald-500/15' : ''}`}>
          <Wallet size={20} />
        </div>
        <span>Budget</span>
      </button>

      <button onClick={() => navigateToTab('analytics')} className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition-all duration-200 ${activeTab === 'analytics' ? 'text-emerald-400 scale-105' : 'text-slate-400 hover:text-slate-200'}`}>
        <div className={`p-1 rounded-xl transition ${activeTab === 'analytics' ? 'bg-emerald-500/15' : ''}`}>
          <PieChart size={20} />
        </div>
        <span>Analytics</span>
      </button>

      <button onClick={() => navigateToTab('expenses')} className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition-all duration-200 ${activeTab === 'expenses' ? 'text-emerald-400 scale-105' : 'text-slate-400 hover:text-slate-200'}`}>
        <div className={`p-1 rounded-xl transition ${activeTab === 'expenses' ? 'bg-emerald-500/15' : ''}`}>
          <ReceiptText size={20} />
        </div>
        <span>Expenses</span>
      </button>

      <button onClick={() => navigateToTab('savings')} className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-all duration-200 ${activeTab === 'savings' ? 'text-emerald-400 scale-105' : 'text-slate-400 hover:text-slate-200'}`}>
        <div className={`p-1 rounded-xl transition ${activeTab === 'savings' ? 'bg-emerald-500/15' : ''}`}>
          <PiggyBank size={20} />
        </div>
        <span>Savings</span>
      </button>

      <button onClick={() => navigateToTab('chat')} className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition-all duration-200 ${activeTab === 'chat' ? 'text-emerald-400 scale-105' : 'text-slate-400 hover:text-slate-200'}`}>
        <div className={`p-1 rounded-xl transition ${activeTab === 'chat' ? 'bg-emerald-500/15' : ''}`}>
          <Sparkles size={20} />
        </div>
        <span>AI Agent</span>
      </button>

    </nav>
  );
}
