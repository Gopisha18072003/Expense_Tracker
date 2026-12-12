import { CreditCard, PiggyBank, Plus, TrendingUp, Trash2, Edit3, Smartphone } from 'lucide-react';

export default function DashboardView({
  categories,
  setCategories,
  updateCategorySpent,
  investments,
  setInvestments,
  setEditingInvestment,
  paymentFilter,
  setPaymentFilter,
  handleAddInvestment,
  handleRemoveInvestment,
  totalInvestments,
  totalFlexibleBudget,
  remainingCashInPocket,
  fixedObligations,
  setFixedObligations,
  updateStartingBalanceFromPool,
  updateStartingBalanceFromLiquid,
  totalCcSpentAllBanks,
  ccSpendsByBank,
  creditCardOutstanding = 0,
  monthlySavingsTarget = 0,
  totalSavingsDeposited = 0,
  filteredTransactions,
}) {
  return (
    <div data-screen="dashboard" className="space-y-6 pb-8 animate-in fade-in duration-200">
      <div className="dashboard-overview-header flex flex-col items-start gap-3 px-1 pb-1 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-emerald-700">Overview</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Your money, clearly.</h1><p className="mt-1 text-xs text-slate-500">A quick view of your monthly finances</p></div>
        <span className="dashboard-period-pill rounded-full bg-[#e8f5ee] border border-[#d4e9da] px-3 py-1.5 text-[10px] font-bold text-[#397456]">INR · Monthly</span>
      </div>
      <div className="dashboard-balance-card p-5 sm:p-6 rounded-3xl bg-[#e8f5ee] border border-[#d4e9da] space-y-5 relative overflow-hidden">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-300">Total Liquid Unspent</span>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">+1.2%</div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="shrink-0 text-white font-extrabold tracking-tight" style={{ fontSize: "1.8rem", lineHeight: 1 }}>₹</span>
          <input
            type="number"
            aria-label="Total Liquid Unspent"
            value={remainingCashInPocket}
            onChange={(e) => updateStartingBalanceFromLiquid(parseFloat(e.target.value) || 0)}
            className="w-full min-w-0 bg-transparent !text-[1.8rem] leading-none font-extrabold text-white tracking-tight focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded"
            style={{ fontSize: "1.8rem", lineHeight: 1 }}
          />
        </div>
        <p className="text-xs leading-relaxed text-slate-200">Cash available after cash expenses, savings deposits and card repayments. Unpaid credit-card purchases are shown separately as Card Due.</p>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800/60">
          <div>
            <span className="text-xs text-slate-400 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Fixed Debts / Rent</span>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-sm font-bold text-white">₹</span>
              <input
                type="number"
                min="0"
                aria-label="Fixed Debts / Rent"
                value={fixedObligations}
                onChange={(e) => setFixedObligations(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full min-w-0 bg-transparent text-sm font-bold text-white focus:outline-none focus:ring-1 focus:ring-rose-500 rounded"
              />
            </div>
          </div>
          <div>
            <span className="text-xs text-slate-400 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Daily Living Pool</span>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-sm font-bold text-white">₹</span>
              <input
                type="number"
                min="0"
                aria-label="Daily Living Pool"
                value={totalFlexibleBudget}
                onChange={(e) => updateStartingBalanceFromPool(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full min-w-0 bg-transparent text-sm font-bold text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#10141f] border border-purple-500/20 space-y-2">
          <div className="flex items-center gap-1.5 text-purple-300"><CreditCard size={14}/><span className="text-xs font-bold uppercase tracking-wide">Card Due</span></div>
          <p className="text-xl sm:text-2xl font-extrabold text-white mt-2 leading-tight">₹{Number(creditCardOutstanding).toLocaleString('en-IN')}</p>
          <p className="text-[11px] leading-relaxed text-slate-400 mt-1">Unpaid card purchases</p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-[#10141f] border border-teal-500/20 space-y-2">
          <div className="flex items-center gap-1.5 text-teal-300"><PiggyBank size={14}/><span className="text-xs font-bold uppercase tracking-wide">Savings</span></div>
          <p className="text-xl sm:text-2xl font-extrabold text-white mt-2 leading-tight">₹{Number(totalSavingsDeposited).toLocaleString('en-IN')}</p>
          <p className="text-[11px] leading-relaxed text-slate-400 mt-1">Target ₹{Number(monthlySavingsTarget).toLocaleString('en-IN')} / month</p>
        </div>
      </div>
      {Object.keys(ccSpendsByBank).length > 0 && (
        <div className="p-5 rounded-3xl bg-[#10141f] border border-slate-800 space-y-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-purple-500/15 text-purple-400"><CreditCard size={16} /></div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Credit Card Utilization</h3>
            </div>
            <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">Total: ₹{totalCcSpentAllBanks.toLocaleString()}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ccSpendsByBank).map(([bankName, spentAmount]) => (
              <div key={bankName} className="p-2.5 rounded-2xl bg-[#090c15] border border-slate-800/80 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-medium truncate">{bankName}</span>
                <span className="text-xs font-extrabold text-purple-300 mt-1">₹{spentAmount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-5 rounded-3xl bg-[#10141f] border border-slate-800 space-y-5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <PiggyBank size={18} className="text-teal-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Investments & Wealth</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-full">₹{totalInvestments.toLocaleString()}/mo</span>
            <button onClick={handleAddInvestment} className="p-1 rounded-lg bg-teal-500/20 text-teal-300 hover:bg-teal-500 hover:text-slate-950 transition" title="Add Investment Plan"><Plus size={14} /></button>
          </div>
        </div>

        <div className="space-y-2.5">
          {investments.length === 0 ? (
            <div className="p-3 rounded-2xl border border-dashed border-slate-700 bg-[#090c15] text-[11px] text-slate-500 text-center">
              No investment plans added yet.
            </div>
          ) : (
            investments.map((inv) => (
              <div key={inv.id} className="p-4 rounded-2xl bg-[#090c15] border border-slate-800/80 hover:border-slate-700 flex justify-between items-center gap-3 transition">
                <div onClick={() => setEditingInvestment(inv)} className="flex-1 min-w-0 cursor-pointer pr-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <TrendingUp size={14} className="text-emerald-400 shrink-0" />
                    <h4 className="text-sm font-bold text-white flex items-center gap-2 min-w-0 max-w-full">
                      <span className="truncate">{inv.name}</span>
                      <Edit3 size={11} className="text-slate-500 hover:text-emerald-400 shrink-0" />
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 truncate">{inv.desc}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-500">₹</span>
                    <input type="number" min="0" step="0.01" value={inv.target} onChange={(e) => {
                      const val = Math.max(0, parseFloat(e.target.value) || 0);
                      setInvestments(prev => prev.map(item => item.id === inv.id ? { ...item, target: val } : item));
                    }} className="w-20 bg-[#121622] border border-slate-800 rounded-lg px-2.5 py-2 text-sm text-center font-bold text-emerald-400 focus:outline-none" />
                  </div>
                  <button onClick={() => handleRemoveInvestment(inv.id, inv.name)} className="p-1.5 text-slate-600 hover:text-rose-400 transition" title="Delete Investment"><Trash2 size={14} /></button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Living Budget Limits</h3>
          <span className="text-[10px] text-slate-500">Edit values directly</span>
        </div>

        {Object.entries(categories).map(([key, cat]) => {
          const remaining = (cat.allocated || 0) - (cat.spent || 0);
          const pct = cat.allocated > 0 ? Math.min(100, Math.round((cat.spent / cat.allocated) * 100)) : 0;

          return (
            <div key={key} className={`p-4 rounded-3xl bg-[#10141f] border ${cat.border} space-y-3 transition duration-200`}>
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-sm font-bold text-white">{cat.name}</span>
                <span className="text-xs text-slate-400">Remaining: <b className={remaining < 0 ? 'text-rose-400 font-bold' : 'text-slate-200'}>₹{remaining}</b></span>
              </div>

              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${remaining < 0 ? 'bg-rose-500' : 'bg-emerald-400'}`} style={{ width: `${pct}%` }} />
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-slate-400 block mb-2">Allocated (₹)</label>
                  <input type="number" min="0" step="0.01" value={cat.allocated} onChange={(e) => {
                    const val = Math.max(0, parseFloat(e.target.value) || 0);
                    setCategories(prev => ({ ...prev, [key]: { ...prev[key], allocated: val } }));
                  }} className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-400 focus:outline-none focus:border-emerald-500" />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-slate-400 block mb-2">Spent Used (₹)</label>
                  <input type="number" min="0" step="0.01" value={cat.spent} onChange={(e) => {
                    const val = Math.max(0, parseFloat(e.target.value) || 0);
                    updateCategorySpent(key, val);
                  }} className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-400 focus:outline-none focus:border-rose-500" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTransactions.length > 0 && (
        <div className="space-y-4 pt-3">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xs font-bold text-slate-400">Payment Breakdown</h3>
            <div className="flex bg-[#090c15] p-0.5 rounded-xl border border-slate-800 text-[10px]">
              <button onClick={() => setPaymentFilter('ALL')} className={`px-2 py-0.5 rounded-lg font-bold transition ${paymentFilter === 'ALL' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}>All</button>
              <button onClick={() => setPaymentFilter('UPI')} className={`px-2 py-0.5 rounded-lg font-bold transition ${paymentFilter === 'UPI' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}>UPI</button>
              <button onClick={() => setPaymentFilter('CC')} className={`px-2 py-0.5 rounded-lg font-bold transition ${paymentFilter === 'CC' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}>Card</button>
            </div>
          </div>

          {filteredTransactions.slice(0, 5).map((tx) => (
            <div key={tx.id} className="p-3 rounded-2xl bg-[#10141f] border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${tx.mode === 'CREDIT_CARD' ? 'bg-purple-500/15 text-purple-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                  {tx.mode === 'CREDIT_CARD' ? <CreditCard size={15} /> : <Smartphone size={15} />}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-white">{tx.desc}</p>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-[#161c2b] text-slate-400 font-medium">{tx.bank}</span>
                  </div>
                  <p className="text-xs text-slate-400">{tx.date} • {tx.mode === 'CREDIT_CARD' ? 'Credit Card' : 'UPI'}</p>
                </div>
              </div>
              <span className={`text-sm font-bold ${tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-slate-200'}`}>{tx.type === 'CREDIT' ? '+' : '-'} ₹{tx.amount}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
