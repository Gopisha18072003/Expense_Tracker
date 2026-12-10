import { BellRing, PieChart, Sparkles, Wallet } from 'lucide-react';

export default function BottomNav({ activeTab, navigateToTab, smsQueue }) {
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

      <button onClick={() => navigateToTab('chat')} className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition-all duration-200 ${activeTab === 'chat' ? 'text-emerald-400 scale-105' : 'text-slate-400 hover:text-slate-200'}`}>
        <div className={`p-1 rounded-xl transition ${activeTab === 'chat' ? 'bg-emerald-500/15' : ''}`}>
          <Sparkles size={20} />
        </div>
        <span>AI Agent</span>
      </button>

      <button onClick={() => navigateToTab('sms')} className={`relative flex flex-col items-center gap-1 text-[11px] font-semibold transition-all duration-200 ${activeTab === 'sms' ? 'text-emerald-400 scale-105' : 'text-slate-400 hover:text-slate-200'}`}>
        <div className={`p-1 rounded-xl transition ${activeTab === 'sms' ? 'bg-emerald-500/15' : ''}`}>
          <BellRing size={20} />
        </div>
        <span>SMS Queue</span>
        {smsQueue.length > 0 && (
          <span className="absolute -top-1 right-2 px-1.5 py-0.2 text-[9px] font-extrabold bg-emerald-400 text-slate-950 rounded-full shadow-lg">{smsQueue.length}</span>
        )}
      </button>
    </nav>
  );
}
