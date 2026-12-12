import { useState } from 'react';
import { Plus, ReceiptText, Trash2 } from 'lucide-react';

const getToday = () => {
  const today = new Date();
  const timezoneOffset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - timezoneOffset).toISOString().slice(0, 10);
};

export default function DailyExpensesView({ categories, expenses, onAddExpense, onDeleteExpense }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(Object.keys(categories)[0] || '');
  const [date, setDate] = useState(getToday);

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!description.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || !categories[category] || !date) return;

    onAddExpense({
      id: `expense_${Date.now()}`,
      description: description.trim(),
      amount: parsedAmount,
      category,
      date,
    });
    setDescription('');
    setAmount('');
    setDate(getToday());
  };

  const sortedExpenses = [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div>
        <h1 className="text-lg font-bold text-white">Daily Expenses</h1>
        <p className="text-xs text-slate-400 mt-1">Record an expense and track it against your living budget.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-4 rounded-3xl bg-[#10141f] border border-slate-800 space-y-3">
        <div>
          <label htmlFor="expense-description" className="text-[11px] text-slate-400 block mb-1">Description</label>
          <input
            id="expense-description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="e.g. Lunch"
            required
            className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="expense-amount" className="text-[11px] text-slate-400 block mb-1">Amount (₹)</label>
            <input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0"
              required
              className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label htmlFor="expense-date" className="text-[11px] text-slate-400 block mb-1">Date</label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-2 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="expense-category" className="text-[11px] text-slate-400 block mb-1">Category</label>
          <select
            id="expense-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
            className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
          >
            {Object.entries(categories).map(([key, item]) => (
              <option key={key} value={key}>{item.name}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={!Object.keys(categories).length}
          className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-sm font-bold flex items-center justify-center gap-2 transition"
        >
          <Plus size={16} />
          Add Expense
        </button>
      </form>

      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Recent Expenses</h2>
          <span className="text-[10px] text-slate-500">{expenses.length} entries</span>
        </div>
        {sortedExpenses.length === 0 ? (
          <div className="p-6 rounded-3xl bg-[#10141f] border border-dashed border-slate-800 text-center">
            <ReceiptText size={22} className="mx-auto text-slate-600 mb-2" />
            <p className="text-xs text-slate-400">No daily expenses added yet.</p>
          </div>
        ) : (
          sortedExpenses.map((expense) => (
            <div key={expense.id} className="p-3 rounded-2xl bg-[#10141f] border border-slate-800/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{expense.description}</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  {expense.date} · {categories[expense.category]?.name || 'Uncategorized'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-bold text-rose-300">− ₹{Number(expense.amount).toLocaleString()}</span>
                <button
                  type="button"
                  onClick={() => onDeleteExpense(expense)}
                  aria-label={`Delete ${expense.description}`}
                  className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
