import { useState } from 'react';
import { Plus, ReceiptText, Trash2, Pencil, Search, X } from 'lucide-react';

const getToday = () => {
  const today = new Date();
  const timezoneOffset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - timezoneOffset).toISOString().slice(0, 10);
};

export default function DailyExpensesView({ categories, expenses, onAddExpense, onUpdateExpense, onDeleteExpense, creditCardOutstanding = 0, ccOutstandingByCard = {}, creditCardPayments = [], onAddCreditCardPayment }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(Object.keys(categories)[0] || '');
  const [date, setDate] = useState(getToday);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [cardName, setCardName] = useState('');
  const [newCardName, setNewCardName] = useState('');
  const [paymentAmounts, setPaymentAmounts] = useState({});
  const [paymentDate, setPaymentDate] = useState(getToday);
  const [editingExpense, setEditingExpense] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPayment, setFilterPayment] = useState('ALL');
  const [filterMonth, setFilterMonth] = useState('ALL');

  const resetExpenseForm = () => {
    setDescription('');
    setAmount('');
    setDate(getToday());
    setPaymentMethod('CASH');
    setCardName('');
    setNewCardName('');
    setEditingExpense(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    const selectedCard = cardName === '__new__' || !cardName ? newCardName.trim() : cardName;
    if (!description.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || !categories[category] || !date) return;
    if (paymentMethod === 'CREDIT_CARD' && !selectedCard) return;

    const expense = {
      id: editingExpense?.id || `expense_${Date.now()}`,
      description: description.trim(),
      amount: parsedAmount,
      category,
      date,
      paymentMethod,
      cardName: paymentMethod === 'CREDIT_CARD' ? selectedCard : '',
    };
    if (editingExpense) onUpdateExpense?.(expense);
    else onAddExpense(expense);
    resetExpenseForm();
  };

  const startEditing = (expense) => {
    setEditingExpense(expense);
    setDescription(expense.description || '');
    setAmount(String(expense.amount ?? ''));
    setCategory(expense.category || Object.keys(categories)[0] || '');
    setDate(expense.date || getToday());
    setPaymentMethod(expense.paymentMethod === 'CREDIT_CARD' ? 'CREDIT_CARD' : 'CASH');
    setCardName(expense.paymentMethod === 'CREDIT_CARD' ? (expense.cardName || '') : '');
    setNewCardName('');
  };

  const availableMonths = [...new Set(expenses.map(item => String(item.date || '').slice(0, 7)).filter(Boolean))].sort().reverse();
  const sortedExpenses = [...expenses]
    .filter(item => filterCategory === 'ALL' || item.category === filterCategory)
    .filter(item => filterPayment === 'ALL' || (filterPayment === 'CARD' ? item.paymentMethod === 'CREDIT_CARD' : item.paymentMethod !== 'CREDIT_CARD'))
    .filter(item => filterMonth === 'ALL' || String(item.date || '').startsWith(filterMonth))
    .filter(item => !searchTerm.trim() || String(item.description || '').toLowerCase().includes(searchTerm.trim().toLowerCase()) || String(item.cardName || '').toLowerCase().includes(searchTerm.trim().toLowerCase()))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.id || '').localeCompare(String(a.id || '')));
  const cardNames = [...new Set([...Object.keys(ccOutstandingByCard), ...expenses.filter(item => item.paymentMethod === 'CREDIT_CARD').map(item => item.cardName).filter(Boolean)])].sort();
  const outstandingCards = cardNames.filter(name => Number(ccOutstandingByCard[name]) > 0);
  const submitCardPayment = (card) => {
    const amount = Number(paymentAmounts[card]);
    if (!Number.isFinite(amount) || amount <= 0) return;
    onAddCreditCardPayment?.({ cardName: card, amount, date: paymentDate });
    setPaymentAmounts(prev => ({ ...prev, [card]: '' }));
  };

  return (
    <div data-screen="expenses" className="space-y-5 pb-8 animate-in fade-in duration-200">
      <div>
        <h1 className="text-lg font-bold text-white">Transaction Management</h1>
        <p className="text-xs text-slate-400 mt-1">Add, edit, search, filter, and manage your expenses.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-4 rounded-3xl bg-[#10141f] border border-slate-800 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">{editingExpense ? 'Edit transaction' : 'Add transaction'}</h2>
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
          <label htmlFor="expense-payment-method" className="text-[11px] text-slate-400 block mb-1">Paid using</label>
          <select id="expense-payment-method" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
            <option value="CASH">Cash / UPI / Debit Card</option>
            <option value="CREDIT_CARD">Credit Card</option>
          </select>
        </div>
        {paymentMethod === 'CREDIT_CARD' && (
          <div>
            <label htmlFor="expense-card-name" className="text-[11px] text-slate-400 block mb-1">Credit card</label>
            {cardNames.length > 0 && <select id="expense-card-name" value={cardName} onChange={(event) => setCardName(event.target.value)} className="w-full mb-2 bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white"><option value="">Select saved card</option>{cardNames.map(name => <option key={name} value={name}>{name}</option>)}<option value="__new__">+ Add a new card</option></select>}
            {(cardNames.length === 0 || cardName === '__new__' || !cardName) && <input id="expense-card-name-new" type="text" value={newCardName} onChange={(event) => { setNewCardName(event.target.value); setCardName('__new__'); }} placeholder="Enter card name, e.g. HDFC Regalia" required className="w-full bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500" />}
          </div>
        )}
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
          {editingExpense ? 'Save Changes' : 'Add Expense'}
        </button>
        {editingExpense && <button type="button" onClick={resetExpenseForm} className="w-full py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-semibold">Cancel editing</button>}
      </form>

      <section className="p-4 rounded-3xl bg-[#10141f] border border-purple-500/20 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div><h2 className="text-xs font-bold uppercase tracking-wider text-purple-300">Credit Card Outstanding</h2><p className="text-[10px] text-slate-500 mt-1">Purchases are counted as expenses when recorded.</p></div>
          <span className="text-lg font-extrabold text-purple-300">₹{Number(creditCardOutstanding).toLocaleString('en-IN')}</span>
        </div>
        {outstandingCards.length > 0 ? <div className="space-y-3">
          {outstandingCards.map(name => (
            <div key={name} className="p-3 rounded-2xl bg-[#090c15] border border-slate-800 space-y-2">
              <div className="flex justify-between items-center gap-2"><span className="text-xs font-semibold text-white">{name}</span><b className="text-sm text-purple-300">₹{Number(ccOutstandingByCard[name]).toLocaleString('en-IN')}</b></div>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <input type="number" min="0.01" step="0.01" max={ccOutstandingByCard[name]} value={paymentAmounts[name] || ''} onChange={event => setPaymentAmounts(prev => ({...prev,[name]:event.target.value}))} placeholder="Payment amount ₹" aria-label={`Payment amount for ${name}`} className="min-w-0 bg-[#10141f] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"/>
                <button type="button" onClick={() => submitCardPayment(name)} className="px-3 rounded-xl bg-purple-500/20 text-purple-200 text-xs font-bold">Record payment</button>
              </div>
              <input type="date" value={paymentDate} onChange={event => setPaymentDate(event.target.value)} aria-label={`Payment date for ${name}`} className="w-full bg-[#10141f] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"/>
            </div>
          ))}
        </div> : <p className="text-[11px] text-slate-500">No unpaid credit-card purchases. New credit-card expenses will appear here automatically; you do not need to enter them again.</p>}
        {creditCardPayments.length > 0 && <div className="pt-2 border-t border-slate-800"><p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">Recent repayments</p>{creditCardPayments.slice(0,4).map(item => <div key={item.id} className="flex justify-between text-[11px] text-slate-400 py-1"><span>{item.date} · {item.cardName}</span><span className="text-emerald-300">− ₹{Number(item.amount).toLocaleString('en-IN')}</span></div>)}</div>}
      </section>

      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Transactions</h2>
          <span className="text-[10px] text-slate-500">{expenses.length} entries</span>
        </div>
        <div className="p-3 rounded-2xl bg-[#10141f] border border-slate-800 space-y-2.5">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
            <input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Search description or card..." aria-label="Search transactions" className="w-full bg-[#090c15] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-600"/>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select aria-label="Filter by category" value={filterCategory} onChange={event => setFilterCategory(event.target.value)} className="min-w-0 bg-[#090c15] border border-slate-800 rounded-lg px-2 py-2 text-[10px] text-white">
              <option value="ALL">All categories</option>
              {Object.entries(categories).map(([key, item]) => <option key={key} value={key}>{item.name}</option>)}
            </select>
            <select aria-label="Filter by payment method" value={filterPayment} onChange={event => setFilterPayment(event.target.value)} className="min-w-0 bg-[#090c15] border border-slate-800 rounded-lg px-2 py-2 text-[10px] text-white">
              <option value="ALL">All payments</option><option value="CASH">Cash / UPI</option><option value="CARD">Credit card</option>
            </select>
            <select aria-label="Filter by month" value={filterMonth} onChange={event => setFilterMonth(event.target.value)} className="min-w-0 bg-[#090c15] border border-slate-800 rounded-lg px-2 py-2 text-[10px] text-white">
              <option value="ALL">All months</option>
              {availableMonths.map(month => <option key={month} value={month}>{new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', {month:'short',year:'numeric'})}</option>)}
            </select>
          </div>
          {(searchTerm || filterCategory !== 'ALL' || filterPayment !== 'ALL' || filterMonth !== 'ALL') && <button type="button" onClick={() => {setSearchTerm('');setFilterCategory('ALL');setFilterPayment('ALL');setFilterMonth('ALL');}} className="text-[10px] text-emerald-300 flex items-center gap-1"><X size={12}/> Clear filters</button>}
          <p className="text-[10px] text-slate-500">Showing {sortedExpenses.length} of {expenses.length} transactions</p>
        </div>
        {sortedExpenses.length === 0 ? (
          <div className="p-6 rounded-3xl bg-[#10141f] border border-dashed border-slate-800 text-center">
            <ReceiptText size={22} className="mx-auto text-slate-600 mb-2" />
            <p className="text-xs text-slate-400">No matching transactions found.</p>
          </div>
        ) : (
          sortedExpenses.map((expense) => (
            <div key={expense.id} className="p-3 rounded-2xl bg-[#10141f] border border-slate-800/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{expense.description}</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  {expense.date} · {categories[expense.category]?.name || 'Uncategorized'} · {expense.paymentMethod === 'CREDIT_CARD' ? `Credit card: ${expense.cardName || 'Other card'}` : 'Cash / UPI'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-bold text-rose-300">− ₹{Number(expense.amount).toLocaleString('en-IN')}</span>
                <button type="button" onClick={() => startEditing(expense)} aria-label={`Edit ${expense.description}`} className="p-1.5 text-slate-500 hover:text-emerald-300 transition"><Pencil size={15}/></button>
                <button
                  type="button"
                  onClick={() => { if (window.confirm('Delete "' + expense.description + '" (₹' + Number(expense.amount).toLocaleString('en-IN') + ')?')) onDeleteExpense(expense); }}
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
