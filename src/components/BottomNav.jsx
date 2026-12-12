import { PieChart, ReceiptText, Sparkles, Wallet, PiggyBank } from 'lucide-react';

const items = [
  { id: 'dashboard', label: 'Budget', Icon: Wallet },
  { id: 'analytics', label: 'Analytics', Icon: PieChart },
  { id: 'expenses', label: 'Expenses', Icon: ReceiptText },
  { id: 'savings', label: 'Savings', Icon: PiggyBank },
  { id: 'chat', label: 'AI Agent', Icon: Sparkles },
];

export default function BottomNav({ activeTab, navigateToTab }) {
  return (
    <nav aria-label="Main navigation" className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto z-40 bg-[#070a14]/95 backdrop-blur-md border-t border-slate-800 shadow-[0_-8px_24px_rgba(0,0,0,0.55)] px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 items-stretch">
      {items.map(({ id, label, Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => navigateToTab(id)}
            aria-current={active ? 'page' : undefined}
            className={`min-w-0 w-full flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[9px] leading-tight font-semibold transition-colors ${active ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Icon size={18} strokeWidth={active ? 2.4 : 2} />
            <span className="w-full text-center whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
