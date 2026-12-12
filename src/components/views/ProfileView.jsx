import { useMemo, useState } from 'react';
import { Camera, Download, FileSpreadsheet, FileText, CalendarDays, TrendingDown, PiggyBank, CreditCard, Wallet } from 'lucide-react';

const money = value => `₹${(Number(value) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function ProfileView({
  profile, setProfile, fileInputRef, exportToExcelCsv, printMonthlyReport,
  dailyExpenses = [], monthlyManualSpending = {}, savingsDeposits = [], creditCardPayments = [],
}) {
  const today = new Date();
  const currentMonth = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const availableMonths = useMemo(() => {
    const months = new Set([currentMonth]);
    [...dailyExpenses, ...savingsDeposits, ...creditCardPayments].forEach(item => {
      const month = String(item.date || '').slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(month)) months.add(month);
    });
    Object.keys(monthlyManualSpending).forEach(month => {
      if (/^\d{4}-\d{2}$/.test(month)) months.add(month);
    });
    return [...months].sort().reverse();
  }, [currentMonth, dailyExpenses, savingsDeposits, creditCardPayments, monthlyManualSpending]);

  const summary = useMemo(() => {
    const expenses = dailyExpenses.filter(item => String(item.date || '').startsWith(selectedMonth));
    const manualByCategory = monthlyManualSpending[selectedMonth] || {};
    const trackedByCategory = expenses.reduce((totals, item) => {
      const key = item.category || 'other';
      totals[key] = (totals[key] || 0) + (Number(item.amount) || 0);
      return totals;
    }, {});
    const keys = new Set([...Object.keys(trackedByCategory), ...Object.keys(manualByCategory)]);
    const categories = [...keys].map(key => ({
      key,
      tracked: Number(trackedByCategory[key]) || 0,
      manual: Number(manualByCategory[key]) || 0,
      total: (Number(trackedByCategory[key]) || 0) + (Number(manualByCategory[key]) || 0),
    })).sort((a, b) => b.total - a.total);
    const trackedTotal = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const manualTotal = Object.values(manualByCategory).reduce((sum, amount) => sum + (Number(amount) || 0), 0);
    const savings = savingsDeposits.filter(item => String(item.date || '').startsWith(selectedMonth)).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const repayments = creditCardPayments.filter(item => String(item.date || '').startsWith(selectedMonth)).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const cash = expenses.filter(item => item.paymentMethod !== 'CREDIT_CARD').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const card = expenses.filter(item => item.paymentMethod === 'CREDIT_CARD').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    return { expenses, categories, trackedTotal, manualTotal, total: trackedTotal + manualTotal, savings, repayments, cash, card };
  }, [selectedMonth, dailyExpenses, monthlyManualSpending, savingsDeposits, creditCardPayments]);

  const monthLabel = new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      <div className="p-5 rounded-3xl bg-[#10141f] border border-slate-800 space-y-4 text-center">
        <div className="relative w-20 h-20 mx-auto">
          {profile.photo ? (
            <img src={profile.photo} alt={profile.name} className="w-20 h-20 rounded-full object-cover border-2 border-emerald-400 shadow-xl" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#161b2a] border border-slate-800 flex items-center justify-center text-xl font-bold text-emerald-400 shadow-xl">
              {profile.name.charAt(0)}
            </div>
          )}
          <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 p-2 bg-emerald-500 text-slate-950 rounded-full shadow-lg" title="Change Photo">
            <Camera size={14} />
          </button>
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Display Name</label>
          <input type="text" value={profile.name} onChange={e => setProfile(prev => ({ ...prev, name: e.target.value }))} className="w-full max-w-xs mx-auto bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2 text-center text-sm font-bold text-white focus:outline-none focus:border-emerald-500" />
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3 px-1">
          <div>
            <div className="flex items-center gap-2 text-emerald-300"><CalendarDays size={17} /><h2 className="text-sm font-bold uppercase tracking-wider text-white">Monthly Summary</h2></div>
            <p className="text-xs text-slate-500 mt-1">Review recorded and manually adjusted spending</p>
          </div>
          <input type="month" aria-label="Select summary month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="min-w-0 w-[142px] bg-[#10141f] border border-slate-700 rounded-xl px-2 py-2 text-xs text-white" />
        </div>

        <div className="p-5 rounded-3xl bg-[#10141f] border border-emerald-500/20 space-y-2">
          <p className="text-xs text-slate-400">{monthLabel} · Total expenses</p>
          <p className="text-3xl font-extrabold text-white">{money(summary.total)}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <span className="text-slate-400">Recorded: <b className="text-slate-200">{money(summary.trackedTotal)}</b></span>
            <span className="text-amber-300">Manual adjustments: <b>{money(summary.manualTotal)}</b></span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[#10141f] border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-slate-400"><Wallet size={15}/><span className="text-xs">Cash expenses</span></div>
            <p className="text-lg font-bold text-white">{money(summary.cash)}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#10141f] border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-purple-300"><CreditCard size={15}/><span className="text-xs">Card purchases</span></div>
            <p className="text-lg font-bold text-white">{money(summary.card)}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#10141f] border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-teal-300"><PiggyBank size={15}/><span className="text-xs">Savings deposited</span></div>
            <p className="text-lg font-bold text-white">{money(summary.savings)}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#10141f] border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-amber-300"><TrendingDown size={15}/><span className="text-xs">Card repayments</span></div>
            <p className="text-lg font-bold text-white">{money(summary.repayments)}</p>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#10141f] border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white">Category breakdown</h3>
          {summary.categories.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center">No spending data found for {monthLabel}.</p>
          ) : summary.categories.map(item => (
            <div key={item.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-300 capitalize">{item.key.replace(/_/g, ' ')}</span>
                <b className="text-white">{money(item.total)}</b>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${summary.total > 0 ? Math.min(100, item.total / summary.total * 100) : 0}%` }} />
              </div>
              <p className="text-[10px] text-slate-500">Recorded {money(item.tracked)} · Manual {money(item.manual)}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => exportToExcelCsv(selectedMonth, summary)} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-3 text-xs font-bold text-emerald-300"><FileSpreadsheet size={15}/> Export CSV</button>
          <button onClick={() => printMonthlyReport(selectedMonth, summary)} className="flex items-center justify-center gap-2 rounded-xl bg-slate-800 border border-slate-700 px-3 py-3 text-xs font-bold text-slate-200"><FileText size={15}/> Download Report</button>
        </div>
      </section>
    </div>
  );
}
