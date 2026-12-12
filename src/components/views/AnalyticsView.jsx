import { AlertTriangle, PiggyBank, Sparkles } from 'lucide-react';

export default function AnalyticsView({ categories, totalLivingSpent, aiAuditReport, isGeneratingAudit, generateAiSpendingAudit }) {
  const categoryEntries = Object.entries(categories || {});
  const chartTotal = categoryEntries.reduce((total, [, category]) => total + Math.max(0, Number(category.spent) || 0), 0);
  let chartProgress = 0;
  const chartSegments = categoryEntries.map(([, category]) => {
    const share = chartTotal > 0 ? Math.max(0, Number(category.spent) || 0) / chartTotal * 100 : 0;
    const start = chartProgress;
    chartProgress += share;
    return `${category.color || '#64748b'} ${start}% ${chartProgress}%`;
  }).join(', ');

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="relative p-5 rounded-3xl bg-gradient-to-br from-[#121829] via-[#0f1422] to-[#090d16] border border-emerald-500/30 overflow-hidden shadow-2xl">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">AI Financial Diagnostic</h3>
              <p className="text-[10px] text-slate-400">Powered by Gemini Intelligence</p>
            </div>
          </div>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed mb-4">Run a real-time behavioral audit across your living budget, fixed debts, and investment distribution.</p>
        <button onClick={generateAiSpendingAudit} disabled={isGeneratingAudit} className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition active:scale-[0.98]" >
          <Sparkles size={15} className={isGeneratingAudit ? 'animate-spin' : ''} />
          {isGeneratingAudit ? 'Running Financial Diagnostic...' : 'Generate AI Spending Audit'}
        </button>
      </div>

      <div className="p-5 rounded-3xl bg-[#10141f] border border-slate-800 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Category Proportions</h4>
        <div className="flex items-center justify-around py-2">
          <div
            className="relative w-28 h-28 rounded-full flex items-center justify-center"
            style={{ background: chartTotal > 0 ? `conic-gradient(${chartSegments})` : '#161c2b' }}
            role="img"
            aria-label="Expense distribution across all categories"
          >
            <div className="w-[4.5rem] h-[4.5rem] rounded-full bg-[#10141f] flex flex-col items-center justify-center text-center">
              <span className="text-xs font-extrabold text-white">₹{totalLivingSpent}</span>
              <span className="text-[8px] text-slate-400">Total Spent</span>
            </div>
          </div>
          <div className="space-y-1.5 text-[11px]">
            {Object.entries(categories).map(([k, c]) => (
              <div key={k} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                <span className="text-slate-400 w-24 truncate">{c.name}</span>
                <b className="text-white">₹{c.spent}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      {aiAuditReport && (
        <div className="space-y-3">
          <div className="p-4 rounded-3xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs"><AlertTriangle size={15} /><span>Spend Leak Detected</span></div>
            <p className="text-xs text-slate-200 leading-relaxed">{aiAuditReport.leak_alert}</p>
          </div>
          <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs"><PiggyBank size={15} /><span>Where to Save Money</span></div>
            <p className="text-xs text-slate-200 leading-relaxed">{aiAuditReport.recommended_savings}</p>
          </div>
        </div>
      )}
    </div>
  );
}
