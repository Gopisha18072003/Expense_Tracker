import { AlertTriangle, PiggyBank, Sparkles, TrendingUp } from 'lucide-react';

const money = value => `₹${(Number(value) || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function AnalyticsView({ categories, totalLivingSpent, aiAuditReport, isGeneratingAudit, generateAiSpendingAudit }) {
  const categoryEntries = Object.entries(categories || {}).map(([key, category]) => ({
    key,
    name: category.name || key,
    spent: Math.max(0, Number(category.spent) || 0),
    allocated: Math.max(0, Number(category.allocated) || 0),
    color: category.color || '#16865f',
  }));
  const chartTotal = categoryEntries.reduce((total, category) => total + category.spent, 0);
  let chartProgress = 0;
  const chartSegments = categoryEntries.map(category => {
    const share = chartTotal > 0 ? category.spent / chartTotal * 100 : 0;
    const start = chartProgress;
    chartProgress += share;
    return `${category.color} ${start}% ${chartProgress}%`;
  }).join(', ');
  const topCategory = [...categoryEntries].sort((a, b) => b.spent - a.spent)[0];

  return (
    <div data-screen="analytics" className="space-y-5 pb-8 animate-in fade-in duration-200">
      <div className="px-1">
        <p className="text-[10px] font-bold uppercase tracking-[.16em] text-emerald-700">Insights</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Spending analytics</h1>
        <p className="mt-1 text-xs text-slate-500">Understand where your money goes.</p>
      </div>

      <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#123e30] to-[#1c7654] p-5 text-white shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15"><Sparkles size={19} /></div>
            <div><h2 className="text-sm font-bold text-white">AI Financial Diagnostic</h2><p className="mt-0.5 text-[11px] text-emerald-100/80">Personalized spending review</p></div>
          </div>
          <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-50">AI powered</span>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-emerald-50/90">Review your living budget, spot unusual spending patterns, and find practical opportunities to save.</p>
        <button onClick={generateAiSpendingAudit} disabled={isGeneratingAudit} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-xs font-extrabold text-emerald-800 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60">
          <Sparkles size={15} className={isGeneratingAudit ? 'animate-spin' : ''} />
          {isGeneratingAudit ? 'Analysing your finances…' : 'Generate spending audit'}
        </button>
      </section>

      <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div><h2 className="text-sm font-bold text-slate-900">Expense distribution</h2><p className="mt-1 text-[11px] text-slate-500">Breakdown by category</p></div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">{categoryEntries.length} categories</span>
        </div>
        <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full" style={{ background: chartTotal > 0 ? `conic-gradient(${chartSegments})` : '#e8eee9' }} role="img" aria-label="Expense distribution across all categories">
            <div className="flex h-[116px] w-[116px] flex-col items-center justify-center rounded-full bg-white text-center shadow-inner">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total spent</span>
              <strong className="mt-1 max-w-[100px] truncate text-lg font-extrabold text-slate-900">{money(totalLivingSpent)}</strong>
            </div>
          </div>
          <div className="w-full min-w-0 space-y-3 sm:max-w-[220px]">
            {categoryEntries.map(category => {
              const share = chartTotal > 0 ? category.spent / chartTotal * 100 : 0;
              return <div key={category.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs"><span className="flex min-w-0 items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: category.color }} /><span className="truncate">{category.name}</span></span><strong className="shrink-0 text-slate-900">{money(category.spent)}</strong></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${share}%`, background: category.color }} /></div>
              </div>;
            })}
            {categoryEntries.length === 0 && <p className="text-center text-xs text-slate-500">No categories available yet.</p>}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-slate-500"><TrendingUp size={15}/><span className="text-[11px] font-medium">Total spending</span></div><p className="mt-2 text-lg font-extrabold text-slate-900">{money(totalLivingSpent)}</p><p className="mt-1 text-[10px] text-slate-400">Across all categories</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-emerald-700"><PiggyBank size={15}/><span className="text-[11px] font-medium">Top category</span></div><p className="mt-2 truncate text-lg font-extrabold text-slate-900">{topCategory?.name || '—'}</p><p className="mt-1 text-[10px] text-slate-400">{topCategory ? money(topCategory.spent) : 'No spending yet'}</p></div>
      </section>

      {aiAuditReport && (
        <section className="space-y-3">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800"><AlertTriangle size={15}/><span>Spending alert</span></div>
            <p className="mt-2 text-xs leading-relaxed text-amber-950">{aiAuditReport.leak_alert}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800"><PiggyBank size={15}/><span>Saving opportunity</span></div>
            <p className="mt-2 text-xs leading-relaxed text-emerald-950">{aiAuditReport.recommended_savings}</p>
          </div>
        </section>
      )}
    </div>
  );
}
