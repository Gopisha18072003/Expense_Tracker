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
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
    >
      <div className="grid grid-cols-5 items-center gap-1 rounded-[1.6rem] border border-slate-700/70 bg-[#101522]/95 p-2 shadow-[0_-6px_30px_rgba(0,0,0,0.38),0_12px_28px_rgba(0,0,0,0.3)] backdrop-blur-xl">
        {items.map(({ id, label, Icon }) => {
          const active = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => navigateToTab(id)}
              aria-current={active ? 'page' : undefined}
              aria-label={label}
              className={`group flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl px-0.5 py-2.5 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 ${active ? 'bg-emerald-400/12 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${active ? 'bg-emerald-400/15' : 'bg-transparent group-hover:bg-white/5'}`}>
                <Icon size={21} strokeWidth={active ? 2.5 : 1.9} />
              </span>
              <span className={`max-w-full truncate text-[10px] leading-none tracking-[0.01em] ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
              <span className={`h-1 w-1 rounded-full transition-opacity ${active ? 'bg-emerald-300 opacity-100' : 'opacity-0'}`} />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
