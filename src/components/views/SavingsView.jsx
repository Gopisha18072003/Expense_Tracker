import { useMemo, useState } from 'react';
import { PiggyBank, Plus, Trash2, Target } from 'lucide-react';

const getToday = () => {
  const today = new Date();
  return new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export default function SavingsView({ monthlySavingsTarget, setMonthlySavingsTarget, savingsDeposits, setSavingsDeposits, totalSavingsDeposited, currentMonthSavings }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getToday);
  const [note, setNote] = useState('');

  const progress = monthlySavingsTarget > 0 ? Math.min(100, currentMonthSavings / monthlySavingsTarget * 100) : 0;
  const sortedDeposits = useMemo(() => [...savingsDeposits].sort((a, b) => b.date.localeCompare(a.date)), [savingsDeposits]);

  const addDeposit = (event) => {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || !date) return;
    setSavingsDeposits(previous => [{ id: `saving_${Date.now()}`, amount: value, date, note: note.trim().slice(0, 80) }, ...previous]);
    setAmount('');
    setNote('');
    setDate(getToday());
  };

  const deleteDeposit = (deposit) => {
    if (!window.confirm(`Delete savings deposit of ₹${Number(deposit.amount).toLocaleString('en-IN')}?`)) return;
    setSavingsDeposits(previous => previous.filter(item => item.id !== deposit.id));
  };

  return (
    <div data-screen="savings" className="space-y-5 pb-8 animate-in fade-in duration-200">
      <div>
        <h1 className="text-lg font-bold text-white">Savings Account</h1>
        <p className="text-xs text-slate-400 mt-1">Set aside money every month and keep a record of what you actually deposit.</p>
      </div>

      <div className="p-5 rounded-3xl bg-gradient-to-br from-teal-500/15 via-[#10141f] to-[#10141f] border border-teal-500/25 space-y-3">
        <div className="flex items-center gap-2 text-teal-300"><PiggyBank size={18}/><span className="text-xs font-bold uppercase tracking-wider">Total savings balance tracked</span></div>
        <p className="text-3xl font-extrabold text-white">₹{Number(totalSavingsDeposited).toLocaleString('en-IN')}</p>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-700/70">
          <div><p className="text-[10px] text-slate-400">This month deposited</p><p className="text-base font-bold text-teal-300">₹{Number(currentMonthSavings).toLocaleString('en-IN')}</p></div>
          <div><p className="text-[10px] text-slate-400">Monthly savings target</p><p className="text-base font-bold text-white">₹{Number(monthlySavingsTarget).toLocaleString('en-IN')}</p></div>
        </div>
      </div>

      <section className="p-4 rounded-3xl bg-[#10141f] border border-slate-800 space-y-3">
        <div className="flex items-center gap-2"><Target size={16} className="text-amber-300"/><h2 className="text-xs font-bold uppercase tracking-wider text-white">Monthly savings plan</h2></div>
        <label htmlFor="monthly-savings-target" className="text-[11px] text-slate-400">Amount to set aside every month (₹)</label>
        <input id="monthly-savings-target" type="number" min="0" step="0.01" value={monthlySavingsTarget} onChange={event => setMonthlySavingsTarget(Math.max(0, Number(event.target.value) || 0))} className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-3 text-lg font-bold text-teal-300 focus:outline-none focus:border-teal-500"/>
        <div className="flex justify-between text-[10px] text-slate-400"><span>Monthly progress</span><span>₹{Number(currentMonthSavings).toLocaleString('en-IN')} / ₹{Number(monthlySavingsTarget).toLocaleString('en-IN')}</span></div>
        <div className="h-2 rounded-full bg-slate-950 overflow-hidden"><div className="h-full rounded-full bg-teal-400 transition-all" style={{width: `${progress}%`}}/></div>
        <p className="text-[10px] text-slate-500 leading-relaxed">The target is reserved from your monthly living budget. Only deposits recorded below increase your savings balance and reduce your cash balance.</p>
      </section>

      <form onSubmit={addDeposit} className="p-4 rounded-3xl bg-[#10141f] border border-slate-800 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-white">Record a savings deposit</h2>
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="saving-amount" className="text-[10px] text-slate-400 block mb-1">Amount (₹)</label><input id="saving-amount" type="number" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} required placeholder="e.g. 3000" className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white"/></div>
          <div><label htmlFor="saving-date" className="text-[10px] text-slate-400 block mb-1">Date</label><input id="saving-date" type="date" value={date} onChange={event => setDate(event.target.value)} required className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-2 py-2.5 text-sm text-white"/></div>
        </div>
        <input type="text" value={note} onChange={event => setNote(event.target.value)} maxLength={80} placeholder="Note (optional, e.g. December savings)" className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"/>
        <button type="submit" className="w-full py-3 rounded-xl bg-teal-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2"><Plus size={15}/> Add to savings</button>
      </form>

      <section className="space-y-2.5">
        <div className="flex justify-between items-center px-1"><h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Savings history</h2><span className="text-[10px] text-slate-500">{savingsDeposits.length} deposits</span></div>
        {sortedDeposits.length === 0 ? <div className="p-6 rounded-3xl bg-[#10141f] border border-dashed border-slate-800 text-center text-xs text-slate-400">No deposits recorded yet. Add your first monthly savings deposit above.</div> : sortedDeposits.map(item => (
          <div key={item.id} className="p-3 rounded-2xl bg-[#10141f] border border-slate-800 flex items-center justify-between gap-3">
            <div className="min-w-0"><p className="text-xs font-semibold text-white">{item.note || 'Savings deposit'}</p><p className="text-[10px] text-slate-500 mt-1">{item.date}</p></div>
            <div className="flex items-center gap-2"><span className="text-sm font-bold text-teal-300">+ ₹{Number(item.amount).toLocaleString('en-IN')}</span><button type="button" onClick={() => deleteDeposit(item)} aria-label="Delete savings deposit" className="p-1.5 text-slate-500 hover:text-rose-400"><Trash2 size={14}/></button></div>
          </div>
        ))}
      </section>
    </div>
  );
}
