import { Send, Sparkles, Check, X, ShieldCheck } from 'lucide-react';

export default function ChatView({
  messages, chatInput, setChatInput, isThinking, handleSendChat,
  pendingAction, onConfirmAction, onCancelAction,
}) {
  return (
    <div data-screen="assistant" className="flex flex-col h-[74vh] animate-in fade-in duration-200">
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-2">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-3.5 rounded-3xl max-w-[85%] text-xs leading-relaxed whitespace-pre-wrap ${m.sender === 'user' ? 'bg-emerald-500 text-slate-950 font-medium rounded-br-xs' : 'bg-[#10141f] border border-slate-800 text-slate-200 rounded-bl-xs'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start">
            <div className="p-3 rounded-2xl bg-[#10141f] border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
              <Sparkles size={14} className="animate-spin text-emerald-400" /> Reviewing your app data...
            </div>
          </div>
        )}
        {pendingAction && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
              <ShieldCheck size={15} /> Confirm app change
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{pendingAction.preview}</p>
            {pendingAction.action?.type === 'SET_SALARY_BUDGET' && pendingAction.allocations && (
              <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 space-y-2">
                <div className="flex justify-between text-[10px] uppercase tracking-wider text-slate-500 font-bold"><span>Recommended monthly allocation</span><span>INR</span></div>
                {Object.entries(pendingAction.allocations).map(([key, amount]) => (
                  <div key={key} className="flex justify-between gap-3 text-xs text-slate-200">
                    <span className="capitalize">{key === 'commute' ? 'Transit & Fuel' : key === 'utilities' ? 'Bills & Utilities' : key === 'discretionary' ? 'Discretionary / Misc' : key === 'groceries' ? 'Groceries & Essentials' : 'Dining & Delivery'}</span>
                    <span className="font-semibold tabular-nums">₹{Number(amount).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-slate-500">Nothing changes until you confirm.</p>
            <div className="flex gap-2">
              <button type="button" onClick={onConfirmAction} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-400 text-slate-950 text-xs font-bold">
                <Check size={14} /> Confirm
              </button>
              <button type="button" onClick={onCancelAction} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold">
                <X size={14} /> Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 flex gap-2">
        <input
          type="text"
          placeholder="e.g. Set my dining budget to 5000..."
          value={chatInput}
          disabled={isThinking || Boolean(pendingAction)}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
          className="flex-1 bg-[#10141f] border border-slate-800 rounded-2xl px-3.5 text-xs text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
        />
        <button
          type="button"
          onClick={handleSendChat}
          disabled={isThinking || Boolean(pendingAction) || !chatInput.trim()}
          className="p-3 rounded-2xl bg-emerald-400 text-slate-950 font-bold active:scale-95 transition disabled:opacity-50"
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
